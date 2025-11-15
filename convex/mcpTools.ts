"use node";

import { createTool } from "@convex-dev/agent";
import { z } from "zod";
import type { Doc, Id } from "./_generated/dataModel";
import type { ActionCtx } from "./_generated/server";

function buildRequestHeaders(
  headers?: Record<string, string | undefined>
): Record<string, string> | undefined {
  if (!headers) {
    return undefined;
  }
  const filtered: Record<string, string> = {};
  for (const [key, value] of Object.entries(headers)) {
    if (typeof value === "string" && value.length > 0) {
      filtered[key] = value;
    }
  }
  return Object.keys(filtered).length > 0 ? filtered : undefined;
}

/**
 * Creates MCP tools dynamically based on enabled MCP connections.
 * 
 * This implementation connects to MCP servers, lists their available tools,
 * and creates dynamic tool wrappers that can be used by the AI agent.
 */
export async function createMcpTools(
  ctx: ActionCtx,
  mcpConnections: Doc<"mcpConnections">[]
): Promise<Record<string, any>> {
  const tools: Record<string, any> = {};

  for (const mcp of mcpConnections) {
    if (!mcp.enabled) continue;

    try {
      // Connect to MCP server and get available tools
      const mcpTools = await getMcpServerTools(ctx, mcp);
      
      // Create a tool wrapper for each MCP tool
      for (const mcpTool of mcpTools) {
        const toolName = `mcp_${mcp._id.replace(/[^a-zA-Z0-9]/g, "_")}_${mcpTool.name.replace(/[^a-zA-Z0-9]/g, "_")}`;
        
        // Convert MCP tool schema to Zod schema for agent
        const zodSchema = convertMcpSchemaToZod(mcpTool.inputSchema);
        
        tools[toolName] = createTool({
          description: mcpTool.description || `Tool from ${mcp.name}: ${mcpTool.name}`,
          args: zodSchema,
          handler: async (_ctx: any, args: any) => {
            return await callMcpTool(ctx, mcp, mcpTool.name, args);
          },
        });
      }
    } catch (error) {
      console.error(`Failed to load tools from MCP ${mcp.name}:`, error);
      // Create a fallback tool that explains the error
      const toolName = `mcp_${mcp._id.replace(/[^a-zA-Z0-9]/g, "_")}_error`;
      tools[toolName] = createTool({
        description: `Error connecting to ${mcp.name}. ${error instanceof Error ? error.message : "Connection failed"}`,
        args: z.object({}),
        handler: async () => {
          return {
            error: true,
            message: `Failed to connect to MCP server ${mcp.name}: ${error instanceof Error ? error.message : "Unknown error"}`,
          };
        },
      });
    }
  }

  return tools;
}

/**
 * Connects to an MCP server and lists its available tools
 */
export async function getMcpServerTools(
  ctx: ActionCtx,
  mcp: Doc<"mcpConnections">
): Promise<Array<{ name: string; description?: string; inputSchema: any }>> {
  try {
    // Dynamically import MCP SDK
    const { Client } = await import("@modelcontextprotocol/sdk/client/index.js");
    
    let transport;
    
    // Create transport based on type
    if (mcp.transport === "stdio") {
      const { StdioClientTransport } = await import("@modelcontextprotocol/sdk/client/stdio.js");
      if (!mcp.command) {
        throw new Error("STDIO transport requires a command");
      }
      transport = new StdioClientTransport({
        command: mcp.command,
        args: mcp.args || [],
      });
    } else if (mcp.transport === "sse") {
      const { StreamableHTTPClientTransport } = await import("@modelcontextprotocol/sdk/client/streamableHttp.js");
      if (!mcp.serverUrl) {
        throw new Error("SSE transport requires a server URL");
      }
      const url = new URL(mcp.serverUrl);
      const headerInit = buildRequestHeaders(mcp.headers);
      transport = new StreamableHTTPClientTransport(
        url,
        headerInit ? { requestInit: { headers: headerInit } } : undefined
      );
    } else if (mcp.transport === "websocket") {
      const { WebSocketClientTransport } = await import("@modelcontextprotocol/sdk/client/websocket.js");
      if (!mcp.serverUrl) {
        throw new Error("WebSocket transport requires a server URL");
      }
      const url = new URL(mcp.serverUrl);
      transport = new WebSocketClientTransport(url);
      // Note: Headers would need to be set on WebSocket connection, not transport constructor
    } else {
      throw new Error(`Unsupported transport type: ${mcp.transport}`);
    }

    // Create client and connect
    const client = new Client({
      name: "ai-spreadsheet-client",
      version: "1.0.0",
    });

    await client.connect(transport);

    try {
      // List available tools
      const toolsList = await client.listTools();
      
      // Close connection
      await client.close();
      
      return toolsList.tools.map((tool) => ({
        name: tool.name,
        description: tool.description,
        inputSchema: tool.inputSchema,
      }));
    } catch (error) {
      await client.close().catch(() => {});
      throw error;
    }
  } catch (error) {
    throw new Error(`Failed to connect to MCP server ${mcp.name}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Calls a tool on an MCP server
 */
async function callMcpTool(
  ctx: ActionCtx,
  mcp: Doc<"mcpConnections">,
  toolName: string,
  args: Record<string, any>
): Promise<any> {
  try {
    const { Client } = await import("@modelcontextprotocol/sdk/client/index.js");
    
    let transport;
    
    // Create transport (same logic as getMcpServerTools)
    if (mcp.transport === "stdio") {
      const { StdioClientTransport } = await import("@modelcontextprotocol/sdk/client/stdio.js");
      if (!mcp.command) {
        throw new Error("STDIO transport requires a command");
      }
      transport = new StdioClientTransport({
        command: mcp.command,
        args: mcp.args || [],
      });
    } else if (mcp.transport === "sse") {
      const { StreamableHTTPClientTransport } = await import("@modelcontextprotocol/sdk/client/streamableHttp.js");
      if (!mcp.serverUrl) {
        throw new Error("SSE transport requires a server URL");
      }
      const url = new URL(mcp.serverUrl);
      const headerInit = buildRequestHeaders(mcp.headers);
      transport = new StreamableHTTPClientTransport(
        url,
        headerInit ? { requestInit: { headers: headerInit } } : undefined
      );
    } else if (mcp.transport === "websocket") {
      const { WebSocketClientTransport } = await import("@modelcontextprotocol/sdk/client/websocket.js");
      if (!mcp.serverUrl) {
        throw new Error("WebSocket transport requires a server URL");
      }
      const url = new URL(mcp.serverUrl);
      transport = new WebSocketClientTransport(url);
      // Note: Headers would need to be set on WebSocket connection, not transport constructor
    } else {
      throw new Error(`Unsupported transport type: ${mcp.transport}`);
    }

    const client = new Client({
      name: "ai-spreadsheet-client",
      version: "1.0.0",
    });

    await client.connect(transport);

    try {
      // Call the tool
      const result = await client.callTool({
        name: toolName,
        arguments: args,
      });

      await client.close();

      // Extract text content from result
      const content = result.content as Array<{ type: string; text?: string }>;
      const textContent = content
        .filter((c) => c.type === "text" && c.text)
        .map((c) => c.text!)
        .join("\n");

      // Return structured content if available, otherwise text
      return result.structuredContent || textContent || JSON.stringify(content);
    } catch (error) {
      await client.close().catch(() => {});
      throw error;
    }
  } catch (error) {
    return {
      error: true,
      message: `Failed to call MCP tool ${toolName}: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

/**
 * Converts MCP JSON Schema to Zod schema
 */
function convertMcpSchemaToZod(schema: any): z.ZodObject<any> {
  if (!schema || typeof schema !== "object") {
    return z.object({});
  }

  const properties = schema.properties || {};
  const shape: Record<string, z.ZodTypeAny> = {};

  for (const [key, propSchema] of Object.entries(properties)) {
    const prop = propSchema as any;
    const isRequired = schema.required && schema.required.includes(key);
    
    let zodType: z.ZodTypeAny;
    
    if (prop.type === "string") {
      zodType = z.string();
    } else if (prop.type === "number" || prop.type === "integer") {
      zodType = z.number();
    } else if (prop.type === "boolean") {
      zodType = z.boolean();
    } else if (prop.type === "array") {
      zodType = z.array(z.any());
    } else if (prop.type === "object") {
      zodType = z.record(z.string(), z.any());
    } else {
      zodType = z.any();
    }

    // Make optional if not required
    shape[key] = isRequired ? zodType : zodType.optional();
  }

  return z.object(shape);
}

/**
 * Helper to get MCP connections for a thread
 */
export async function getEnabledMcpsForThread(
  ctx: ActionCtx,
  spreadsheetId: Id<"spreadsheets">
): Promise<Doc<"mcpConnections">[]> {
  const { api } = await import("./_generated/api");
  
  // Get thread mapping to find enabled MCPs
  const mapping = await ctx.runQuery(api.chat.getThreadMcps, {
    spreadsheetId,
  });

  if (!mapping?.enabledMcpIds || mapping.enabledMcpIds.length === 0) {
    return [];
  }

  // Fetch MCP connection details
  const mcps: Doc<"mcpConnections">[] = [];
  for (const mcpId of mapping.enabledMcpIds) {
    try {
      const mcp = await ctx.runQuery(api.mcp.get, { id: mcpId });
      if (mcp && mcp.enabled) {
        mcps.push(mcp);
      }
    } catch (error) {
      console.error(`Failed to load MCP ${mcpId}:`, error);
      // Continue with other MCPs if one fails
    }
  }

  return mcps;
}

