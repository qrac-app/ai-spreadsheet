import { Agent, createTool } from "@convex-dev/agent";
import { components, internal } from "./_generated/api";
import { z } from "zod";
import { openai } from "@ai-sdk/openai";
import { google } from "@ai-sdk/google";
import FirecrawlApp from "@mendable/firecrawl-js";

// Helper function to create an agent with specific tools
export function createAgentWithTools(selectedTools: string[] = []) {
  const tools: Record<string, any> = {};
  
  // Always include web search as default if no tools are selected
  if (selectedTools.length === 0 || selectedTools.includes("web-search")) {
    tools.webSearch = openai.tools.webSearch({});
  }
  
  // Add other tools based on selection
  if (selectedTools.includes("firecrawl")) {
    const firecrawlApiKey = process.env.FIRECRAWL_API_KEY;
    if (!firecrawlApiKey) {
      console.warn("FIRECRAWL_API_KEY not set, firecrawl tool will not be available");
    } else {
      const firecrawlApp = new FirecrawlApp({ apiKey: firecrawlApiKey });
      
      tools.firecrawl = createTool({
        description: "Scrape or search web content using Firecrawl. This tool is useful for extracting detailed information from websites. Costs 2 credits per use.",
        args: z.object({
          url: z.string().url().optional().describe("The URL to scrape. Use this when you have a specific URL to extract content from."),
          query: z.string().optional().describe("A search query to find and scrape relevant web pages. Use this when you need to search for information."),
        }),
        handler: async (ctx, args) => {
          try {
            if (args.url) {
              // Scrape a specific URL
              const result = await firecrawlApp.scrape(args.url, {
                formats: ["markdown", "html"],
              });
              
              return {
                success: true,
                content: result.markdown || result.html || "No content extracted",
                url: result.metadata?.sourceURL || args.url,
                title: result.metadata?.title || "",
              };
            } else if (args.query) {
              // Search and scrape results
              const result = await firecrawlApp.search(args.query, {
                limit: 5,
                scrapeOptions: {
                  formats: ["markdown", "html"],
                },
              });
              
              // SearchData has web, news, images arrays
              const webResults = result.web || [];
              
              if (webResults.length > 0) {
                // Combine results from multiple pages
                const combinedContent = webResults
                  .map((item: any) => {
                    const content = item.markdown || item.html || item.description || "";
                    const title = item.metadata?.title || item.title || "";
                    const itemUrl = item.metadata?.sourceURL || item.url || "";
                    return `## ${title}\n${itemUrl}\n\n${content}`;
                  })
                  .join("\n\n---\n\n");
                
                return {
                  success: true,
                  content: combinedContent,
                  resultsCount: webResults.length,
                  urls: webResults.map((item: any) => item.metadata?.sourceURL || item.url).filter(Boolean),
                };
              } else {
                return {
                  success: false,
                  content: "No results found for the search query.",
                };
              }
            } else {
              return {
                success: false,
                content: "Either 'url' or 'query' parameter must be provided.",
              };
            }
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "Unknown error";
            console.error("Firecrawl error:", errorMessage);
            return {
              success: false,
              content: `Error using Firecrawl: ${errorMessage}`,
            };
          }
        },
      });
    }
  }
  
  // Calculator and other tools would be custom implementations
  // For now, we'll focus on the web search tool which is the most commonly used
  
  return new Agent(components.agent, {
    name: "Spreadsheet AI Agent",
    languageModel: openai("gpt-5-mini"),
    instructions: `You are a helpful assistant that provides concise, factual information about products and entities. 
  When given a query about a product's property, use the available tools to find up-to-date information.
  - Use web search for general queries and quick information.
  - Use Firecrawl when you need to extract detailed information from specific websites or when web search doesn't provide enough detail.
  Always provide an answer - even if you're uncertain, provide your best guess or indicate "Not found" if no information is available.
  Respond with only the specific information requested, nothing else.
  Be accurate and very concise. DO NOT try to overexplain or provide additional context.
  DO NOT include citation markers or references like [cite:...] in your responses. Provide only the answer text without any citation formatting.`,
    maxSteps: 5,
    tools,
  });
}

// Define the main AI agent (default with web search)
export const aiAgent = createAgentWithTools(["web-search"]);

export const chatAgent = new Agent(components.agent, {
  name: "Spreadsheet Chat Agent",
  languageModel: google("gemini-flash-latest"),
  instructions: `You are the conversational assistant for spreadsheet users. Stay concise, helpful, and focused on the spreadsheet currently in view.
  DO NOT include citation markers or references like [cite:...] in your responses. Provide only the answer text without any citation formatting.`,
  maxSteps: 5,
});

