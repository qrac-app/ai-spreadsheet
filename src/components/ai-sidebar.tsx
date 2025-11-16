import type { CSSProperties } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAction, useMutation } from "convex/react";
import type { ChatStatus } from "ai";
import { CopyIcon, Loader2, X } from "lucide-react";
import {
  optimisticallySendMessage,
  useSmoothText,
  useUIMessages,
} from "@convex-dev/agent/react";
import type { UIMessage } from "@convex-dev/agent";

import { api } from "../../convex/_generated/api";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "./ai-elements/conversation";
import { Message, MessageContent } from "./ai-elements/message";
import {
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  type PromptInputMessage,
} from "./ai-elements/prompt-input";
import { Actions, Action } from "./ai-elements/actions";
import { Sidebar, SidebarContent, SidebarHeader } from "./ui/sidebar";
import { Button } from "./ui/button";
import { Spinner } from "./ui/spinner";
import type { Id } from "../../convex/_generated/dataModel";

const SIDEBAR_STYLE: CSSProperties = {
  "--sidebar-width": "28rem",
} as CSSProperties;

type AiSidebarProps = {
  spreadsheetId: Id<"spreadsheets">;
  onClose: () => void;
};

export function AiSidebar({ spreadsheetId, onClose }: AiSidebarProps) {
  const getThread = useAction(api.chat.getOrCreateThread);
  const canPerformOperation = useAction(api.credits.canPerformOperation);
  const sendMessageMutation = useMutation(
    api.chat.sendMessage
  ).withOptimisticUpdate(
    optimisticallySendMessage(api.chat.listThreadMessages)
  );

  const [threadId, setThreadId] = useState<string | null>(null);
  const [threadError, setThreadError] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [inputStatus, setInputStatus] = useState<ChatStatus>("ready");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchThread = useCallback(
    async (options?: { reset?: boolean }) => {
      const shouldReset = options?.reset ?? false;
      if (shouldReset) {
        setThreadId(null);
      }
      setThreadError(null);
      setIsInitializing(true);
      setInputStatus("ready");
      setIsSubmitting(false);
      try {
        const { threadId: createdThreadId } = await getThread({
          spreadsheetId,
          reset: shouldReset,
        });
        setThreadId(createdThreadId);
      } catch (error) {
        console.error("Failed to create AI thread", error);
        setThreadId(null);
        setThreadError(
          error instanceof Error
            ? error.message
            : "Unable to start AI chat session."
        );
      } finally {
        setIsInitializing(false);
      }
    },
    [getThread, spreadsheetId]
  );

  useEffect(() => {
    setThreadId(null);
    setThreadError(null);
    setInputStatus("ready");
    setIsSubmitting(false);
    void fetchThread();
  }, [fetchThread]);

  const messagesResult = useUIMessages(
    api.chat.listThreadMessages,
    threadId ? { threadId } : "skip",
    { initialNumItems: 20, stream: true }
  );

  const messages = threadId ? messagesResult.results : [];
  const hasStreamingAssistant = messages.some(
    (message) => message.role === "assistant" && message.status === "streaming"
  );
  const showPendingAssistant =
    inputStatus === "submitted" && !hasStreamingAssistant;

  useEffect(() => {
    if (inputStatus === "streaming" && !hasStreamingAssistant) {
      setInputStatus("ready");
    }
    if (inputStatus === "submitted" && hasStreamingAssistant) {
      setInputStatus("streaming");
    }
  }, [hasStreamingAssistant, inputStatus]);

  const latestAssistantKey = useMemo(() => {
    for (let idx = messages.length - 1; idx >= 0; idx -= 1) {
      const message = messages[idx];
      if (message.role === "assistant") {
        return message.key;
      }
    }
    return null;
  }, [messages]);

  const handleSubmit = useCallback(
    async ({ text }: PromptInputMessage) => {
      if (!threadId) return;

      const prompt = text?.trim();
      if (!prompt) return;

      setIsSubmitting(true);
      setInputStatus("submitted");

      try {
        // Check credits via action before sending the message.
        const creditCheck = await canPerformOperation({ requiredCredits: 1 });
        if (!creditCheck.allowed) {
          const errorMessage =
            creditCheck.remaining === 0
              ? "Insufficient credits. Please upgrade your plan to continue."
              : (creditCheck.error ??
                "Unable to check credits. Please try again.");
          throw new Error(errorMessage);
        }

        await sendMessageMutation({
          threadId,
          prompt,
        });
        setInputStatus("streaming");
      } catch (error) {
        setInputStatus("error");
        setTimeout(() => setInputStatus("ready"), 2500);
        throw error;
      } finally {
        setIsSubmitting(false);
      }
    },
    [sendMessageMutation, threadId]
  );

  const handleCopy = useCallback(async (value: string) => {
    try {
      if (navigator?.clipboard) {
        await navigator.clipboard.writeText(value);
      }
    } catch (error) {
      console.error("Failed to copy to clipboard", error);
    }
  }, []);

  const handleRetry = useCallback(() => {
    if (!isInitializing) {
      void fetchThread();
    }
  }, [fetchThread, isInitializing]);

  const handleClearChat = useCallback(() => {
    void fetchThread({ reset: true });
  }, [fetchThread]);

  const showLoadMore = threadId && messagesResult.status === "CanLoadMore";

  const submitButtonStatus: ChatStatus =
    inputStatus === "error"
      ? "error"
      : isSubmitting
        ? "submitted"
        : hasStreamingAssistant
          ? "streaming"
          : inputStatus;

  return (
    <Sidebar
      side="right"
      variant="floating"
      collapsible="none"
      className="h-svh border-l bg-background/80 backdrop-blur supports-backdrop-filter:bg-background/60"
      style={SIDEBAR_STYLE}
    >
      <SidebarHeader className="border-b px-4 py-3">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <p className="text-sm font-semibold">AI Assistant</p>
            <p className="text-xs text-muted-foreground">
              Ask questions about your spreadsheet and get instant insights.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              className="text-xs"
              onClick={handleClearChat}
              disabled={isInitializing}
            >
              Clear chat
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="shrink-0"
              onClick={onClose}
              aria-label="Close AI chat"
            >
              <X className="size-4" />
              <span className="sr-only">Close AI chat</span>
            </Button>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="flex flex-1 flex-col">
        <div className="flex flex-1 min-h-0 flex-col gap-2">
          {isInitializing ? (
            <div className="flex flex-1 items-center justify-center">
              <Spinner className="size-5" />
            </div>
          ) : threadError ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center text-sm">
              <div className="space-y-1">
                <p className="font-medium">We couldn&apos;t start the chat.</p>
                <p className="text-muted-foreground text-xs">{threadError}</p>
              </div>
              <Button size="sm" onClick={handleRetry} variant="secondary">
                Try again
              </Button>
            </div>
          ) : (
            <>
              <div className="flex h-[calc(100%-10rem)] min-h-0 flex-col bg-card">
                {showLoadMore ? (
                  <div className="border-b px-3 py-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-xs"
                      onClick={() => messagesResult.loadMore(20)}
                    >
                      Load earlier messages
                    </Button>
                  </div>
                ) : null}
                <Conversation className="flex flex-1 flex-col">
                  <ConversationContent className="flex-1 overflow-y-auto h-full conversation-scroll">
                    {messages.length === 0 ? (
                      <ConversationEmptyState
                        title="Start a conversation"
                        description="Ask what to research, clarify results, or request comparisons."
                      />
                    ) : (
                      <div className="flex flex-col gap-3 px-4 py-2">
                        {messages.map((message) => (
                          <SidebarChatMessage
                            key={message.key}
                            message={message}
                            isLatestAssistant={
                              message.key === latestAssistantKey
                            }
                            onCopy={handleCopy}
                          />
                        ))}
                        {showPendingAssistant ? (
                          <div className="flex justify-start">
                            <Spinner className="size-4" />
                          </div>
                        ) : null}
                      </div>
                    )}
                  </ConversationContent>
                  <ConversationScrollButton />
                </Conversation>
              </div>
              <div className="p-2">
                <PromptInput onSubmit={handleSubmit} className="w-full">
                  <PromptInputBody className="px-2 py-1">
                    <PromptInputTextarea placeholder="Ask the assistant about your spreadsheet..." />
                  </PromptInputBody>
                  <PromptInputFooter className="items-end justify-end px-2 pb-2">
                    <PromptInputSubmit
                      disabled={isSubmitting}
                      status={submitButtonStatus}
                      className="self-end"
                    />
                  </PromptInputFooter>
                </PromptInput>
              </div>
            </>
          )}
        </div>
      </SidebarContent>
    </Sidebar>
  );
}

type SidebarChatMessageProps = {
  message: UIMessage;
  isLatestAssistant: boolean;
  onCopy: (text: string) => void;
};

function SidebarChatMessage({
  message,
  isLatestAssistant,
  onCopy,
}: SidebarChatMessageProps) {
  const isAssistant = message.role === "assistant";
  const [visibleText] = useSmoothText(message.text, {
    startStreaming: message.status === "streaming",
  });

  const content = isAssistant ? visibleText : message.text;
  const trimmedContent = content.trim();
  const showActions =
    isAssistant && isLatestAssistant && trimmedContent.length > 0;

  return (
    <Message from={message.role} className="w-full py-1">
      <MessageContent variant="flat" className="flex flex-col gap-1">
        {isAssistant && message.status === "streaming" ? (
          <div className="flex items-center gap-2 text-muted-foreground text-xs mb-2">
            <Loader2 className="size-3 animate-spin" />
            <span>Thinking…</span>
          </div>
        ) : null}
        <div className="overflow-wrap-anywhere prose prose-sm dark:prose-invert max-w-none [&_*]:text-foreground [&_*]:break-words [&_pre]:overflow-x-auto [&_code]:break-all">
          {content || "\u00A0"}
        </div>
        {showActions ? (
          <Actions className="justify-end">
            <Action
              tooltip="Copy response"
              label="Copy response"
              onClick={() => onCopy(content)}
            >
              <CopyIcon className="size-4" />
            </Action>
          </Actions>
        ) : null}
      </MessageContent>
    </Message>
  );
}
