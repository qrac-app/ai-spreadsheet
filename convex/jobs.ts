import { mutation, query, action } from "./_generated/server";
import { v } from "convex/values";
import { api, components } from "./_generated/api";
import { aiAgent } from "./agent";
import { createThread } from "@convex-dev/agent";

// Query to get all jobs
export const getAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("jobs").collect();
  },
});

// Query to get queued jobs
export const getQueued = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("jobs")
      .withIndex("by_status", (q) => q.eq("status", "queued"))
      .collect();
  },
});

// Mutation to create a job
export const create = mutation({
  args: {
    spreadsheetId: v.id("spreadsheets"),
    row: v.number(),
    col: v.number(),
    entityName: v.string(),
    property: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    // Verify the user owns this spreadsheet
    const spreadsheet = await ctx.db.get(args.spreadsheetId);
    if (!spreadsheet) {
      throw new Error("Spreadsheet not found");
    }
    if (spreadsheet.userId !== identity.subject) {
      throw new Error(
        "Unauthorized: You don't have access to this spreadsheet"
      );
    }

    return await ctx.db.insert("jobs", {
      spreadsheetId: args.spreadsheetId,
      row: args.row,
      col: args.col,
      entityName: args.entityName,
      property: args.property,
      status: "queued",
    });
  },
});

// Mutation to update job status
export const updateStatus = mutation({
  args: {
    jobId: v.id("jobs"),
    status: v.union(
      v.literal("queued"),
      v.literal("processing"),
      v.literal("completed"),
      v.literal("failed")
    ),
    error: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.jobId, {
      status: args.status,
      error: args.error,
    });
  },
});

// Action to process a single job with AI
export const processJob = action({
  args: { jobId: v.id("jobs") },
  handler: async (ctx, args) => {
    // Get job details
    const job = await ctx.runQuery(api.jobs.get, { jobId: args.jobId });
    if (!job || job.status !== "queued") {
      return;
    }

    // Update job to processing
    await ctx.runMutation(api.jobs.updateStatus, {
      jobId: args.jobId,
      status: "processing",
    });

    // Update cell status to processing
    await ctx.runMutation(api.cells.updateStatus, {
      spreadsheetId: job.spreadsheetId,
      row: job.row,
      col: job.col,
      status: "processing",
    });

    try {
      // Use AI to fetch data
      const queryText = `What is the ${job.property} of ${job.entityName}? Provide only the answer, no explanations.`;

      // Create a thread for this request
      const threadId = await createThread(ctx, components.agent);

      // Store threadId in job for follow-up conversations
      await ctx.runMutation(api.jobs.setThreadId, {
        jobId: args.jobId,
        threadId,
      });

      const result = await aiAgent.generateText(
        ctx,
        { threadId },
        {
          prompt: queryText,
        }
      );

      const text = result.text.trim();

      // Check if we got a valid response
      if (!text) {
        throw new Error("AI returned an empty response");
      }

      // Update cell with result
      await ctx.runMutation(api.cells.set, {
        spreadsheetId: job.spreadsheetId,
        row: job.row,
        col: job.col,
        value: text,
      });

      // Mark job as completed
      await ctx.runMutation(api.jobs.updateStatus, {
        jobId: args.jobId,
        status: "completed",
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";

      // Update cell status to error
      await ctx.runMutation(api.cells.updateStatus, {
        spreadsheetId: job.spreadsheetId,
        row: job.row,
        col: job.col,
        status: "error",
        error: errorMessage,
      });

      // Mark job as failed
      await ctx.runMutation(api.jobs.updateStatus, {
        jobId: args.jobId,
        status: "failed",
        error: errorMessage,
      });
    }
  },
});

// Query to get a job by ID
export const get = query({
  args: { jobId: v.id("jobs") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.jobId);
  },
});

// Query to get a job by spreadsheet, row, and col
export const getByCell = query({
  args: {
    spreadsheetId: v.id("spreadsheets"),
    row: v.number(),
    col: v.number(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    // Verify the user owns this spreadsheet
    const spreadsheet = await ctx.db.get(args.spreadsheetId);
    if (!spreadsheet) {
      throw new Error("Spreadsheet not found");
    }
    if (spreadsheet.userId !== identity.subject) {
      throw new Error(
        "Unauthorized: You don't have access to this spreadsheet"
      );
    }

    return await ctx.db
      .query("jobs")
      .withIndex("by_spreadsheetId", (q) =>
        q.eq("spreadsheetId", args.spreadsheetId)
      )
      .filter((q) =>
        q.and(q.eq(q.field("row"), args.row), q.eq(q.field("col"), args.col))
      )
      .first();
  },
});

// Mutation to set threadId on a job
export const setThreadId = mutation({
  args: {
    jobId: v.id("jobs"),
    threadId: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.jobId, {
      threadId: args.threadId,
    });
  },
});

// Action to clarify/refine a cell's AI response
export const clarifyCell = action({
  args: {
    spreadsheetId: v.id("spreadsheets"),
    row: v.number(),
    col: v.number(),
    clarification: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    // Verify the user owns this spreadsheet (getByCell already does this, but we verify explicitly)
    const spreadsheet = await ctx.runQuery(api.spreadsheetState.get, {
      id: args.spreadsheetId,
    });
    if (!spreadsheet) {
      throw new Error("Spreadsheet not found");
    }

    // Get the job for this cell
    const job = await ctx.runQuery(api.jobs.getByCell, {
      spreadsheetId: args.spreadsheetId,
      row: args.row,
      col: args.col,
    });

    if (!job) {
      throw new Error("No job found for this cell");
    }

    // Update cell status to processing
    await ctx.runMutation(api.cells.updateStatus, {
      spreadsheetId: args.spreadsheetId,
      row: args.row,
      col: args.col,
      status: "processing",
    });

    try {
      let threadId = job.threadId;

      // If no thread exists, create a new one and provide context
      if (!threadId) {
        threadId = await createThread(ctx, components.agent);

        // Store threadId for future clarifications
        await ctx.runMutation(api.jobs.setThreadId, {
          jobId: job._id,
          threadId,
        });

        // First, establish context with the original question
        const originalQuery = `What is the ${job.property} of ${job.entityName}? Provide only the answer, no explanations.`;
        await aiAgent.generateText(
          ctx,
          { threadId },
          {
            prompt: originalQuery,
          }
        );
      }

      // Continue the conversation with clarification
      const result = await aiAgent.generateText(
        ctx,
        { threadId },
        {
          prompt: args.clarification,
        }
      );

      const text = result.text.trim();

      // Check if we got a valid response
      if (!text) {
        throw new Error("AI returned an empty response");
      }

      // Update cell with new result
      await ctx.runMutation(api.cells.set, {
        spreadsheetId: args.spreadsheetId,
        row: args.row,
        col: args.col,
        value: text,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";

      // Update cell status to error
      await ctx.runMutation(api.cells.updateStatus, {
        spreadsheetId: args.spreadsheetId,
        row: args.row,
        col: args.col,
        status: "error",
        error: errorMessage,
      });

      throw error;
    }
  },
});
