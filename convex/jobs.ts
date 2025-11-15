import { mutation, query, action } from "./_generated/server";
import { v } from "convex/values";
import { api, components } from "./_generated/api";
import { aiAgent } from "./agent";
import { createThread, listMessages } from "@convex-dev/agent";
import { z } from "zod";
import { Output } from "ai";

// Helper function to remove citation markers from text
function removeCitations(text: string): string {
  // Remove citation patterns like [cite:turn0search6:turn0search4:turn0search5]
  // This regex matches [cite:...] patterns
  return text.replace(/\[cite:[^\]]+\]/g, '').trim();
}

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
    customPrompt: v.optional(v.string()),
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
      customPrompt: args.customPrompt,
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
      // Use AI to fetch data with structured output
      // Use custom prompt if available, otherwise fall back to default template
      const queryText = job.customPrompt 
        ? job.customPrompt.replace(/\{entityName\}/g, job.entityName).replace(/\{property\}/g, job.property)
        : `What is the ${job.property} of ${job.entityName}?`;

      // Create a thread for this request
      const threadId = await createThread(ctx, components.agent);

      // Store threadId in job for follow-up conversations
      await ctx.runMutation(api.jobs.setThreadId, {
        jobId: args.jobId,
        threadId,
      });

      // Define schema for structured output
      const responseSchema = z.object({
        answer: z.string().describe("The direct answer to the question"),
        justification: z.string().describe("A brief explanation of how you found this answer or why this is the correct answer"),
        sources: z.array(z.string()).optional().describe("URLs of sources used to find this information"),
      });

      const result = await aiAgent.generateText(
        ctx,
        { threadId },
        {
          prompt: queryText,
          experimental_output: Output.object({
            schema: responseSchema,
          }),
        }
      );

      const answer = removeCitations(result.experimental_output.answer.trim());
      const justification = removeCitations(result.experimental_output.justification.trim());

      // Check if we got a valid response
      if (!answer) {
        throw new Error("AI returned an empty response");
      }

      // Extract sources from multiple places:
      // 1. From the structured output (if AI included them in responseSchema)
      // 2. From thread messages (web search tool stores sources in metadata)
      const sources: string[] = [];
      
      // First, check if sources were included in the structured output
      if (result.experimental_output.sources && Array.isArray(result.experimental_output.sources)) {
        for (const source of result.experimental_output.sources) {
          if (typeof source === 'string' && !sources.includes(source)) {
            sources.push(source);
          }
        }
      }
      
      // Second, extract from thread messages (web search tool provides sources here)
      try {
        const messages = await listMessages(ctx, components.agent, {
          threadId,
          paginationOpts: { numItems: 100, cursor: null },
          excludeToolMessages: false,
          statuses: ["success"],
        });
        
        // Extract sources from messages that have sources metadata
        for (const message of messages.page) {
          if (message.sources) {
            for (const source of message.sources) {
              if (source.sourceType === "url" && source.url) {
                // Avoid duplicates
                if (!sources.includes(source.url)) {
                  sources.push(source.url);
                }
              }
            }
          }
        }
      } catch (error) {
        // If we can't extract sources, continue without them
        console.error("Error extracting sources:", error);
      }

      // Update cell with result, sources, and justification
      await ctx.runMutation(api.cells.set, {
        spreadsheetId: job.spreadsheetId,
        row: job.row,
        col: job.col,
        value: answer,
        sources: sources.length > 0 ? sources : undefined,
        justification: justification || undefined,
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

      // If no thread exists, create a new one
      if (!threadId) {
        threadId = await createThread(ctx, components.agent);

        // Store threadId for future clarifications
        await ctx.runMutation(api.jobs.setThreadId, {
          jobId: job._id,
          threadId,
        });
      }

      // Define schema for structured output
      const responseSchema = z.object({
        answer: z.string().describe("The direct answer to the question"),
        justification: z.string().describe("A brief explanation of how you found this answer or why this is the correct answer"),
        sources: z.array(z.string()).optional().describe("URLs of sources used to find this information"),
      });

      // Continue the conversation with clarification
      const result = await aiAgent.generateText(
        ctx,
        { threadId },
        {
          prompt: args.clarification,
          experimental_output: Output.object({
            schema: responseSchema,
          }),
        }
      );

      const answer = removeCitations(result.experimental_output.answer.trim());
      const justification = removeCitations(result.experimental_output.justification.trim());

      // Check if we got a valid response
      if (!answer) {
        throw new Error("AI returned an empty response");
      }

      // Extract sources from multiple places:
      // 1. From the structured output (if AI included them in responseSchema)
      // 2. From thread messages (web search tool stores sources in metadata)
      const sources: string[] = [];
      
      // First, check if sources were included in the structured output
      if (result.experimental_output.sources && Array.isArray(result.experimental_output.sources)) {
        for (const source of result.experimental_output.sources) {
          if (typeof source === 'string' && !sources.includes(source)) {
            sources.push(source);
          }
        }
      }
      
      // Second, extract from thread messages (web search tool provides sources here)
      try {
        const messages = await listMessages(ctx, components.agent, {
          threadId,
          paginationOpts: { numItems: 100, cursor: null },
          excludeToolMessages: false,
          statuses: ["success"],
        });
        
        // Extract sources from messages that have sources metadata
        for (const message of messages.page) {
          if (message.sources) {
            for (const source of message.sources) {
              if (source.sourceType === "url" && source.url) {
                // Avoid duplicates
                if (!sources.includes(source.url)) {
                  sources.push(source.url);
                }
              }
            }
          }
        }
      } catch (error) {
        // If we can't extract sources, continue without them
        console.error("Error extracting sources:", error);
      }

      // Update cell with new result, sources, and justification
      await ctx.runMutation(api.cells.set, {
        spreadsheetId: args.spreadsheetId,
        row: args.row,
        col: args.col,
        value: answer,
        sources: sources.length > 0 ? sources : undefined,
        justification: justification || undefined,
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
