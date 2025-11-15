"use node";

import { action } from "./_generated/server";
import { api } from "./_generated/api";

// Get MCP status with tool counts (action to check if MCPs are working)
export const getMcpStatus = action({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }
    
    const connections = await ctx.runQuery(api.mcp.list, {});
    
    const statuses: Record<string, { toolCount: number; error?: string; enabled: boolean }> = {};
    
    for (const conn of connections) {
      if (!conn.enabled) {
        statuses[conn._id] = { toolCount: 0, enabled: false };
        continue;
      }
      
      try {
        // Try to get tools from the MCP server
        const { getMcpServerTools } = await import("./mcpTools");
        const tools = await getMcpServerTools(ctx, conn);
        statuses[conn._id] = { toolCount: tools.length, enabled: true };
      } catch (error) {
        statuses[conn._id] = {
          toolCount: 0,
          enabled: true,
          error: error instanceof Error ? error.message : "Connection failed",
        };
      }
    }
    
    return statuses;
  },
});

