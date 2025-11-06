import {
  action,
  internalAction,
  mutation,
  query,
} from "./_generated/server";
import { components, internal } from "./_generated/api";
import { v } from "convex/values";
import { paginationOptsValidator } from "convex/server";
import {
  listUIMessages,
  saveMessage,
  syncStreams,
  vStreamArgs,
} from "@convex-dev/agent";
import { aiAgent } from "./agent";
import type {
  ActionCtx,
  MutationCtx,
  QueryCtx,
} from "./_generated/server";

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
  args: {},
  handler: async (ctx) => {
    const userId = await requireUser(ctx);

    const existing = await ctx.runQuery(
      components.agent.threads.listThreadsByUserId,
      {
        userId,
        paginationOpts: { cursor: null, numItems: 1 },
      }
    );

    const currentThread = existing.page[0];
    if (currentThread) {
      return { threadId: currentThread._id };
    }

    const created = await ctx.runMutation(
      components.agent.threads.createThread,
      {
        userId,
        title: "Spreadsheet Assistant",
        defaultSystemPrompt:
          "You are the AI assistant that helps users work with their spreadsheets. Be concise and helpful.",
      }
    );

    return { threadId: created._id };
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
    await aiAgent.generateText(
      ctx,
      { threadId: args.threadId, userId: args.userId },
      { promptMessageId: args.promptMessageId }
    );
  },
});

