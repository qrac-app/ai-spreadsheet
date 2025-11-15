import { Agent, createTool } from "@convex-dev/agent";
import { components, internal } from "./_generated/api";
import { z } from "zod";
import { openai } from "@ai-sdk/openai";
import { google } from "@ai-sdk/google";

// Define the main AI agent
export const aiAgent = new Agent(components.agent, {
  name: "Spreadsheet AI Agent",
  languageModel: openai("gpt-5-mini"),
  instructions: `You are a helpful assistant that provides concise, factual information about products and entities. 
  When given a query about a product's property, use the web search tool to find up-to-date information.
  Always provide an answer - even if you're uncertain, provide your best guess or indicate "Not found" if no information is available.
  Respond with only the specific information requested, nothing else.
  Be accurate and very concise. DO NOT try to overexplain or provide additional context.
  DO NOT include citation markers or references like [cite:...] in your responses. Provide only the answer text without any citation formatting.`,
  maxSteps: 5,
  tools: {
    webSearch: openai.tools.webSearch({}),
  },
});

export const chatAgent = new Agent(components.agent, {
  name: "Spreadsheet Chat Agent",
  languageModel: google("gemini-flash-latest"),
  instructions: `You are the conversational assistant for spreadsheet users. Stay concise, helpful, and focused on the spreadsheet currently in view.
  DO NOT include citation markers or references like [cite:...] in your responses. Provide only the answer text without any citation formatting.`,
  maxSteps: 5,
});

