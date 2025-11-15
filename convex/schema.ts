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
    error: v.optional(v.string()),
    threadId: v.optional(v.string()),
  })
    .index("by_status", ["status"])
    .index("by_row_col", ["row", "col"])
    .index("by_spreadsheetId", ["spreadsheetId"]),

  spreadsheets: defineTable({
    name: v.string(),
    headers: v.array(v.string()),
    columnDependencies: v.optional(v.array(v.array(v.number()))), // Array where each index corresponds to a column, containing array of column indices it depends on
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
    enabledMcpIds: v.optional(v.array(v.id("mcpConnections"))),
  })
    .index("by_user_spreadsheet", ["userId", "spreadsheetId"])
    .index("by_threadId", ["threadId"]),

  mcpConnections: defineTable({
    userId: v.string(),
    name: v.string(),
    serverUrl: v.string(),
    transport: v.union(v.literal("stdio"), v.literal("sse"), v.literal("websocket")),
    command: v.optional(v.string()), // For stdio transport
    args: v.optional(v.array(v.string())), // For stdio transport
    headers: v.optional(v.record(v.string(), v.string())), // For SSE/WebSocket auth
    enabled: v.boolean(),
    description: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_enabled", ["userId", "enabled"]),
});
