import {
  mutation,
  query,
  action,
} from "./_generated/server";
import { v } from "convex/values";
import { api, internal } from "./_generated/api";
import type { ActionCtx, MutationCtx, QueryCtx } from "./_generated/server";

type AuthenticatedCtx = ActionCtx | MutationCtx | QueryCtx;

async function requireUser(ctx: AuthenticatedCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error("Not authenticated");
  }
  return identity.subject;
}

// List all MCP connections for the current user
export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUser(ctx);
    const connections = await ctx.db
      .query("mcpConnections")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();
    return connections;
  },
});

// Get a single MCP connection
export const get = query({
  args: { id: v.id("mcpConnections") },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    const connection = await ctx.db.get(args.id);
    if (!connection) {
      throw new Error("MCP connection not found");
    }
    if (connection.userId !== userId) {
      throw new Error("Unauthorized");
    }
    return connection;
  },
});

// Create a new MCP connection
export const create = mutation({
  args: {
    name: v.string(),
    serverUrl: v.string(),
    transport: v.union(v.literal("stdio"), v.literal("sse"), v.literal("websocket")),
    command: v.optional(v.string()),
    args: v.optional(v.array(v.string())),
    headers: v.optional(v.record(v.string(), v.string())),
    description: v.optional(v.string()),
    enabled: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    const now = Date.now();
    
    const connectionId = await ctx.db.insert("mcpConnections", {
      userId,
      name: args.name,
      serverUrl: args.serverUrl,
      transport: args.transport,
      command: args.command,
      args: args.args,
      headers: args.headers,
      description: args.description,
      enabled: args.enabled ?? true,
      createdAt: now,
      updatedAt: now,
    });

    return connectionId;
  },
});

// Update an existing MCP connection
export const update = mutation({
  args: {
    id: v.id("mcpConnections"),
    name: v.optional(v.string()),
    serverUrl: v.optional(v.string()),
    transport: v.optional(v.union(v.literal("stdio"), v.literal("sse"), v.literal("websocket"))),
    command: v.optional(v.string()),
    args: v.optional(v.array(v.string())),
    headers: v.optional(v.record(v.string(), v.string())),
    description: v.optional(v.string()),
    enabled: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    const connection = await ctx.db.get(args.id);
    
    if (!connection) {
      throw new Error("MCP connection not found");
    }
    if (connection.userId !== userId) {
      throw new Error("Unauthorized");
    }

    const updates: Partial<typeof connection> = {
      updatedAt: Date.now(),
    };

    if (args.name !== undefined) updates.name = args.name;
    if (args.serverUrl !== undefined) updates.serverUrl = args.serverUrl;
    if (args.transport !== undefined) updates.transport = args.transport;
    if (args.command !== undefined) updates.command = args.command;
    if (args.args !== undefined) updates.args = args.args;
    if (args.headers !== undefined) updates.headers = args.headers;
    if (args.description !== undefined) updates.description = args.description;
    if (args.enabled !== undefined) updates.enabled = args.enabled;

    await ctx.db.patch(args.id, updates);
    return args.id;
  },
});

// Delete an MCP connection
export const remove = mutation({
  args: { id: v.id("mcpConnections") },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    const connection = await ctx.db.get(args.id);
    
    if (!connection) {
      throw new Error("MCP connection not found");
    }
    if (connection.userId !== userId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.delete(args.id);
    return { success: true };
  },
});

// Toggle enabled status of an MCP connection
export const toggleEnabled = mutation({
  args: { id: v.id("mcpConnections") },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    const connection = await ctx.db.get(args.id);
    
    if (!connection) {
      throw new Error("MCP connection not found");
    }
    if (connection.userId !== userId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.patch(args.id, {
      enabled: !connection.enabled,
      updatedAt: Date.now(),
    });

    return { enabled: !connection.enabled };
  },
});

// Test an MCP connection (action to test connectivity)
export const testConnection = action({
  args: { id: v.id("mcpConnections") },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    const connection = await ctx.runQuery(api.mcp.get, { id: args.id });
    
    if (!connection) {
      throw new Error("MCP connection not found");
    }
    if (connection.userId !== userId) {
      throw new Error("Unauthorized");
    }

    // Basic validation - in a real implementation, you'd actually try to connect
    // For now, we'll just validate the URL format
    try {
      if (connection.transport === "sse" || connection.transport === "websocket") {
        new URL(connection.serverUrl);
      }
      return { success: true, message: "Connection configuration is valid" };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Invalid URL",
      };
    }
  },
});

// getMcpStatus moved to mcpStatus.ts (Node.js runtime)

// Bulk update MCP connections from JSON (Cursor-style format)
export const updateFromJson = mutation({
  args: {
    json: v.string(), // JSON string in Cursor mcp.json format
  },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    
    try {
      const config = JSON.parse(args.json);
      if (!config.mcpServers || typeof config.mcpServers !== "object") {
        throw new Error("Invalid JSON format: expected mcpServers object");
      }
      
      const existingConnections = await ctx.db
        .query("mcpConnections")
        .withIndex("by_userId", (q) => q.eq("userId", userId))
        .collect();
      
      const now = Date.now();
      const serverNames = Object.keys(config.mcpServers);
      const updatedIds: string[] = [];
      
      // Update or create connections
      for (const serverName of serverNames) {
        const serverConfig: any = config.mcpServers[serverName];
        
        const existing = existingConnections.find((c) => c.name === serverName);

        let connectionData: any;

        if (serverConfig.command) {
          connectionData = {
            userId,
            name: serverName,
            serverUrl: "",
            transport: "stdio" as const,
            command: serverConfig.command,
            args: serverConfig.args || [],
            headers: serverConfig.headers,
            enabled: serverConfig.enabled !== false,
            description: serverConfig.description,
            updatedAt: now,
          };
        } else if (serverConfig.serverUrl || serverConfig.url) {
          const url: string = serverConfig.serverUrl || serverConfig.url;
          let transport: "sse" | "websocket" = "sse";
          if (serverConfig.transport === "websocket") {
            transport = "websocket";
          } else if (serverConfig.transport === "sse") {
            transport = "sse";
          } else if (typeof url === "string" && url.startsWith("ws")) {
            transport = "websocket";
          }

          connectionData = {
            userId,
            name: serverName,
            serverUrl: url,
            transport,
            headers: serverConfig.headers,
            enabled: serverConfig.enabled !== false,
            description: serverConfig.description,
            updatedAt: now,
          };
        } else {
          throw new Error(
            `Server "${serverName}" must include either "command" or "url"/"serverUrl"`
          );
        }
        
        if (existing) {
          await ctx.db.patch(existing._id, connectionData);
          updatedIds.push(existing._id);
        } else {
          const newId = await ctx.db.insert("mcpConnections", {
            ...connectionData,
            createdAt: now,
          });
          updatedIds.push(newId);
        }
      }
      
      // Delete connections not in JSON
      for (const conn of existingConnections) {
        if (!serverNames.includes(conn.name)) {
          await ctx.db.delete(conn._id);
        }
      }
      
      return { success: true, updated: updatedIds.length };
    } catch (error) {
      throw new Error(
        `Failed to update MCP configuration: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  },
});

