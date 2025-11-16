import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  cells: defineTable({
    spreadsheetId: v.id("spreadsheets"),
    row: v.number(),
    col: v.number(),
    value: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("processing"),
      v.literal("completed"),
      v.literal("error")
    ),
    error: v.optional(v.string()),
    justification: v.optional(v.string()),
    sources: v.optional(v.array(v.string())),
  })
    .index("by_row_col", ["row", "col"])
    .index("by_spreadsheetId", ["spreadsheetId"]),

  jobs: defineTable({
    spreadsheetId: v.id("spreadsheets"),
    row: v.number(),
    col: v.number(),
    status: v.union(
      v.literal("queued"),
      v.literal("processing"),
      v.literal("completed"),
      v.literal("failed")
    ),
    entityName: v.string(),
    property: v.string(),
    customPrompt: v.optional(v.string()),
    error: v.optional(v.string()),
    threadId: v.optional(v.string()),
  })
    .index("by_status", ["status"])
    .index("by_row_col", ["row", "col"])
    .index("by_spreadsheetId", ["spreadsheetId"]),

  spreadsheets: defineTable({
    name: v.string(),
    headers: v.array(v.string()),
    columnPrompts: v.optional(v.array(v.union(v.string(), v.null()))),
    columnTools: v.optional(v.array(v.union(v.array(v.string()), v.null()))),
    rows: v.array(
      v.object({
        rowIndex: v.number(),
        entityName: v.string(),
      })
    ),
    userId: v.string(),
  })
    .index("by_name", ["name"])
    .index("by_userId", ["userId"]),

  chatThreads: defineTable({
    spreadsheetId: v.id("spreadsheets"),
    threadId: v.string(),
    userId: v.string(),
  })
    .index("by_user_spreadsheet", ["userId", "spreadsheetId"])
    .index("by_threadId", ["threadId"]),
});
