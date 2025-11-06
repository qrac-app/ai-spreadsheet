import { Agent, createTool } from "@convex-dev/agent";
import { components, internal } from "./_generated/api";
import { z } from "zod";
import { openai } from "@ai-sdk/openai";

// Define the main AI agent
export const aiAgent = new Agent(components.agent, {
  name: "Spreadsheet AI Agent",
  languageModel: openai("gpt-5-mini"),
  instructions: `You are a helpful assistant that provides concise, factual information about products and entities. 
  When given a query about a product's property, use the web search tool to find up-to-date information.
  Always provide an answer - even if you're uncertain, provide your best guess or indicate "Not found" if no information is available.
  Respond with only the specific information requested, nothing else.
  Be accurate and very concise. DO NOT try to overexplain or provide additional context.`,
  maxSteps: 5,
  // tools: {
  //   webSearch: openai.tools.webSearch({}),
  // },
});

