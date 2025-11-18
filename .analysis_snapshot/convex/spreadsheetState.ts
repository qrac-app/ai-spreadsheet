import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Query to list all spreadsheets
export const list = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }
    
    const spreadsheets = await ctx.db
      .query("spreadsheets")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .order("desc")
      .collect();
    return spreadsheets;
  },
});

// Query to get a specific spreadsheet by ID
export const get = query({
  args: { id: v.id("spreadsheets") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }
    
    const spreadsheet = await ctx.db.get(args.id);
    if (!spreadsheet) {
      return null;
    }
    
    // Verify the user owns this spreadsheet
    if (spreadsheet.userId !== identity.subject) {
      throw new Error("Unauthorized: You don't have access to this spreadsheet");
    }
    
    return spreadsheet;
  },
});

// Mutation to create a new spreadsheet
export const create = mutation({
  args: {
    name: v.string(),
    headers: v.optional(v.array(v.string())),
    rows: v.optional(
      v.array(
        v.object({
          rowIndex: v.number(),
          entityName: v.string(),
        })
      )
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }
    
    const defaultHeaders = args.headers || ["", "", "", ""];
    const defaultRows = args.rows || [
      { rowIndex: 0, entityName: "" },
      { rowIndex: 1, entityName: "" },
      { rowIndex: 2, entityName: "" },
      { rowIndex: 3, entityName: "" },
    ];
    
    return await ctx.db.insert("spreadsheets", {
      name: args.name,
      headers: defaultHeaders,
      rows: defaultRows,
      userId: identity.subject,
    });
  },
});

// Mutation to update spreadsheet state
export const update = mutation({
  args: {
    id: v.id("spreadsheets"),
    name: v.optional(v.string()),
    headers: v.optional(v.array(v.string())),
    columnPrompts: v.optional(v.array(v.union(v.string(), v.null()))),
    columnTools: v.optional(v.array(v.union(v.array(v.string()), v.null()))),
    rows: v.optional(
      v.array(
        v.object({
          rowIndex: v.number(),
          entityName: v.string(),
        })
      )
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }
    
    // Verify the user owns this spreadsheet
    const spreadsheet = await ctx.db.get(args.id);
    if (!spreadsheet) {
      throw new Error("Spreadsheet not found");
    }
    if (spreadsheet.userId !== identity.subject) {
      throw new Error("Unauthorized: You don't have access to this spreadsheet");
    }
    
    const updates: any = {};
    if (args.name !== undefined) updates.name = args.name;
    if (args.headers !== undefined) updates.headers = args.headers;
    if (args.columnPrompts !== undefined) updates.columnPrompts = args.columnPrompts;
    if (args.columnTools !== undefined) updates.columnTools = args.columnTools;
    if (args.rows !== undefined) updates.rows = args.rows;

    await ctx.db.patch(args.id, updates);
    return args.id;
  },
});

// Mutation to delete a spreadsheet
export const remove = mutation({
  args: { id: v.id("spreadsheets") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }
    
    // Verify the user owns this spreadsheet
    const spreadsheet = await ctx.db.get(args.id);
    if (!spreadsheet) {
      throw new Error("Spreadsheet not found");
    }
    if (spreadsheet.userId !== identity.subject) {
      throw new Error("Unauthorized: You don't have access to this spreadsheet");
    }
    
    await ctx.db.delete(args.id);
  },
});

