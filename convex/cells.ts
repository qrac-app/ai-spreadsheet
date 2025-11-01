import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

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
      });
      return existing._id;
    } else {
      return await ctx.db.insert("cells", {
        spreadsheetId: args.spreadsheetId,
        row: args.row,
        col: args.col,
        value: args.value,
        status: "completed",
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
