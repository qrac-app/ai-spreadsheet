"use node";

import { internalAction } from "./_generated/server";
import { api, components } from "./_generated/api";
import { v } from "convex/values";
import { chatAgent } from "./agent";
import { createMcpTools, getEnabledMcpsForThread } from "./mcpTools";

export const generateResponse = internalAction({
  args: {
    threadId: v.string(),
    promptMessageId: v.string(),
    userId: v.string(),
    spreadsheetId: v.optional(v.id("spreadsheets")),
  },
  handler: async (ctx, args) => {
    // Get enabled MCPs for this thread if spreadsheetId is provided
    let mcpTools: Record<string, any> = {};
    if (args.spreadsheetId) {
      try {
        const enabledMcps = await getEnabledMcpsForThread(
          ctx,
          args.spreadsheetId
        );
        if (enabledMcps.length > 0) {
          mcpTools = await createMcpTools(ctx, enabledMcps);
        }
      } catch (error) {
        console.error("Failed to load MCP tools:", error);
        // Continue without MCP tools if there's an error
      }
    }

    // Create agent with MCP tools if available
    if (Object.keys(mcpTools).length > 0) {
      // Create a new agent instance with MCP tools
      const { Agent } = await import("@convex-dev/agent");
      const { google } = await import("@ai-sdk/google");
      
      const agentWithMcp = new Agent(components.agent, {
        name: "Spreadsheet Chat Agent with MCP",
        languageModel: google("gemini-flash-latest"),
        instructions: `You are the conversational assistant for spreadsheet users. Stay concise, helpful, and focused on the spreadsheet currently in view.
        You have access to MCP (Model Context Protocol) tools that can pull data from external sources. Use these tools when users ask for information that might be available through connected MCP servers.`,
        maxSteps: 5,
        tools: {
          ...mcpTools,
        },
      });

      await agentWithMcp.generateText(
        ctx,
        { threadId: args.threadId, userId: args.userId },
        { promptMessageId: args.promptMessageId }
      );
    } else {
      // Use default agent without MCP tools
      await chatAgent.generateText(
        ctx,
        { threadId: args.threadId, userId: args.userId },
        { promptMessageId: args.promptMessageId }
      );
    }
  },
});

