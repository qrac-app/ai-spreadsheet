import {
  action,
  internalAction,
  internalMutation,
  internalQuery,
  mutation,
  query,
} from "./_generated/server";
import { api, components, internal } from "./_generated/api";
import { v } from "convex/values";
import { paginationOptsValidator } from "convex/server";
import {
  listUIMessages,
  saveMessage,
  syncStreams,
  vStreamArgs,
} from "@convex-dev/agent";
import { aiAgent, chatAgent } from "./agent";
import { checkCredits } from "./credits";
import type {
  ActionCtx,
  MutationCtx,
  QueryCtx,
} from "./_generated/server";
import type { Doc } from "./_generated/dataModel";

type AuthenticatedCtx = ActionCtx | MutationCtx | QueryCtx;

async function requireUser(ctx: AuthenticatedCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error("Not authenticated");
  }
  return identity.subject;
}

async function ensureThreadAccess(
  ctx: AuthenticatedCtx,
  threadId: string,
  userId: string
) {
  const thread = await ctx.runQuery(components.agent.threads.getThread, {
    threadId,
  });

  if (!thread) {
    throw new Error("Thread not found");
  }

  if (thread.userId && thread.userId !== userId) {
    throw new Error("Unauthorized");
  }
}

export const getOrCreateThread = action({
  args: {
    spreadsheetId: v.id("spreadsheets"),
    reset: v.optional(v.boolean()),
  },
  handler: async (
    ctx,
    {
      spreadsheetId,
      reset,
    }
  ): Promise<{ threadId: string }> => {
    const userId = await requireUser(ctx);

    const spreadsheet: Doc<"spreadsheets"> | null = await ctx.runQuery(
      api.spreadsheetState.get,
      {
        id: spreadsheetId,
      }
    );
    if (!spreadsheet) {
      throw new Error("Spreadsheet not found");
    }

    if (spreadsheet.userId !== userId) {
      throw new Error("Unauthorized");
    }

    const existingMapping: Doc<"chatThreads"> | null = await ctx.runQuery(
      internal.chat.getThreadMappingInternal,
      {
        spreadsheetId,
      }
    );

    const shouldReset = reset === true;
    if (existingMapping && !shouldReset) {
      const thread = await ctx.runQuery(
        components.agent.threads.getThread,
        {
          threadId: existingMapping.threadId,
        }
      );
      if (thread) {
        return { threadId: existingMapping.threadId };
      }
    }

    const defaultTitle = spreadsheet.name
      ? `${spreadsheet.name} Assistant`
      : "Spreadsheet Assistant";

    const created: { _id: string } = await ctx.runMutation(
      components.agent.threads.createThread,
      {
        userId,
        title: defaultTitle,
        defaultSystemPrompt:
          "You are the AI assistant that helps users work with their spreadsheets. Be concise and helpful.",
      }
    );

    await ctx.runMutation(internal.chat.setThreadMappingInternal, {
      spreadsheetId,
      threadId: created._id,
    });

    return { threadId: created._id };
  },
});

export const getThreadMappingInternal = internalQuery({
  args: {
    spreadsheetId: v.id("spreadsheets"),
  },
  handler: async (ctx, { spreadsheetId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const mapping = await ctx.db
      .query("chatThreads")
      .withIndex("by_user_spreadsheet", (q) =>
        q.eq("userId", identity.subject).eq("spreadsheetId", spreadsheetId)
      )
      .first();

    return mapping ?? null;
  },
});

export const setThreadMappingInternal = internalMutation({
  args: {
    spreadsheetId: v.id("spreadsheets"),
    threadId: v.string(),
  },
  handler: async (ctx, { spreadsheetId, threadId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const spreadsheet = await ctx.db.get(spreadsheetId);
    if (!spreadsheet) {
      throw new Error("Spreadsheet not found");
    }
    if (spreadsheet.userId !== identity.subject) {
      throw new Error("Unauthorized");
    }

    const existing = await ctx.db
      .query("chatThreads")
      .withIndex("by_user_spreadsheet", (q) =>
        q.eq("userId", identity.subject).eq("spreadsheetId", spreadsheetId)
      )
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, { threadId });
    } else {
      await ctx.db.insert("chatThreads", {
        spreadsheetId,
        threadId,
        userId: identity.subject,
      });
    }
  },
});

export const listThreadMessages = query({
  args: {
    threadId: v.string(),
    paginationOpts: paginationOptsValidator,
    streamArgs: vStreamArgs,
  },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    await ensureThreadAccess(ctx, args.threadId, userId);

    const { streamArgs, ...rest } = args;
    const paginated = await listUIMessages(ctx, components.agent, {
      ...rest,
      // streamArgs,
    });

    const streams = await syncStreams(ctx, components.agent, {
      threadId: args.threadId,
      streamArgs,
    });

    return { ...paginated, streams };
  },
});

export const sendMessage = mutation({
  args: {
    threadId: v.string(),
    prompt: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    await ensureThreadAccess(ctx, args.threadId, userId);

    const { messageId } = await saveMessage(ctx, components.agent, {
      threadId: args.threadId,
      prompt: args.prompt,
      userId,
    });

    await ctx.scheduler.runAfter(0, internal.chat.generateResponse, {
      threadId: args.threadId,
      promptMessageId: messageId,
      userId,
    });
  },
});

export const generateResponse = internalAction({
  args: {
    threadId: v.string(),
    promptMessageId: v.string(),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    try {
      await chatAgent.generateText(
        ctx,
        { threadId: args.threadId, userId: args.userId },
        { promptMessageId: args.promptMessageId }
      );
    } catch (error) {
      console.error("Error generating AI response:", error);
      throw error;
    }
  },
});

