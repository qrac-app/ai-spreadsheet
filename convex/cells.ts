import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Mutation to reorder columns by updating cell column indices
export const reorderColumns = mutation({
  args: {
    spreadsheetId: v.id("spreadsheets"),
    oldIndices: v.array(v.number()),
    newIndices: v.array(v.number()),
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

    // Get all cells for this spreadsheet
    const allCells = await ctx.db
      .query("cells")
      .withIndex("by_spreadsheetId", (q) =>
        q.eq("spreadsheetId", args.spreadsheetId)
      )
      .collect();

    // Get all jobs for this spreadsheet
    const allJobs = await ctx.db
      .query("jobs")
      .withIndex("by_spreadsheetId", (q) =>
        q.eq("spreadsheetId", args.spreadsheetId)
      )
      .collect();

    // Create a mapping of old column index to new column index
    const columnMapping: Record<number, number> = {};
    for (let i = 0; i < args.oldIndices.length; i++) {
      columnMapping[args.oldIndices[i]] = args.newIndices[i];
    }

    // Update all cells with their new column indices
    for (const cell of allCells) {
      const newColIndex = columnMapping[cell.col];
      if (newColIndex !== undefined && newColIndex !== cell.col) {
        await ctx.db.patch(cell._id, {
          col: newColIndex,
        });
      }
    }

    // Update all jobs with their new column indices
    for (const job of allJobs) {
      const newColIndex = columnMapping[job.col];
      if (newColIndex !== undefined && newColIndex !== job.col) {
        await ctx.db.patch(job._id, {
          col: newColIndex,
        });
      }
    }
  },
});

// Query to get all cells for a spreadsheet
export const getAll = query({
  args: { spreadsheetId: v.id("spreadsheets") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    // Verify the user owns this spreadsheet
    const spreadsheet = await ctx.db.get(args.spreadsheetId);
    if (!spreadsheet) {
      // Spreadsheet doesn't exist, return empty array (graceful handling during deletion/redirect)
      return [];
    }
    if (spreadsheet.userId !== identity.subject) {
      throw new Error(
        "Unauthorized: You don't have access to this spreadsheet"
      );
    }

    return await ctx.db
      .query("cells")
      .withIndex("by_spreadsheetId", (q) =>
        q.eq("spreadsheetId", args.spreadsheetId)
      )
      .collect();
  },
});

// Query to get a specific cell
export const get = query({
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

    const cell = await ctx.db
      .query("cells")
      .withIndex("by_spreadsheetId", (q) =>
        q.eq("spreadsheetId", args.spreadsheetId)
      )
      .filter((q) =>
        q.and(q.eq(q.field("row"), args.row), q.eq(q.field("col"), args.col))
      )
      .first();
    return cell;
  },
});

// Mutation to set a cell value
export const set = mutation({
  args: {
    spreadsheetId: v.id("spreadsheets"),
    row: v.number(),
    col: v.number(),
    value: v.string(),
    sources: v.optional(v.array(v.string())),
    justification: v.optional(v.string()),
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

    const existing = await ctx.db
      .query("cells")
      .withIndex("by_spreadsheetId", (q) =>
        q.eq("spreadsheetId", args.spreadsheetId)
      )
      .filter((q) =>
        q.and(q.eq(q.field("row"), args.row), q.eq(q.field("col"), args.col))
      )
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        value: args.value,
        status: "completed",
        sources: args.sources,
        justification: args.justification,
      });
      return existing._id;
    } else {
      return await ctx.db.insert("cells", {
        spreadsheetId: args.spreadsheetId,
        row: args.row,
        col: args.col,
        value: args.value,
        status: "completed",
        sources: args.sources,
        justification: args.justification,
      });
    }
  },
});

// Mutation to update cell status
export const updateStatus = mutation({
  args: {
    spreadsheetId: v.id("spreadsheets"),
    row: v.number(),
    col: v.number(),
    status: v.union(
      v.literal("pending"),
      v.literal("processing"),
      v.literal("completed"),
      v.literal("error")
    ),
    error: v.optional(v.string()),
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

    const existing = await ctx.db
      .query("cells")
      .withIndex("by_spreadsheetId", (q) =>
        q.eq("spreadsheetId", args.spreadsheetId)
      )
      .filter((q) =>
        q.and(q.eq(q.field("row"), args.row), q.eq(q.field("col"), args.col))
      )
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        status: args.status,
        error: args.error,
      });
    } else {
      await ctx.db.insert("cells", {
        spreadsheetId: args.spreadsheetId,
        row: args.row,
        col: args.col,
        value: "",
        status: args.status,
        error: args.error,
      });
    }
  },
});

// Mutation to clear all cells in a column
export const clearColumn = mutation({
  args: {
    spreadsheetId: v.id("spreadsheets"),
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

    // Get all cells in this column
    const columnCells = await ctx.db
      .query("cells")
      .withIndex("by_spreadsheetId", (q) =>
        q.eq("spreadsheetId", args.spreadsheetId)
      )
      .filter((q) => q.eq(q.field("col"), args.col))
      .collect();

    // Clear all cell values in the column
    for (const cell of columnCells) {
      await ctx.db.patch(cell._id, {
        value: "",
        status: "completed",
      });
    }
  },
});
