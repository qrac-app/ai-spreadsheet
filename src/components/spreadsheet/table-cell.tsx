import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { TableCell as UITableCell } from "@/components/ui/table";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { GripVertical, X, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { getStatusBadge, getCellClassName } from "@/utils/cell-utils";
import type { Cell } from "./types";
import React, { useState } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { useAction } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import { Spinner } from "@/components/ui/spinner";

interface TableCellProps {
  value: string;
  status: Cell["status"] | null;
  isEditable: boolean;
  isDisabled?: boolean;
  width: number;
  placeholder?: string;
  onValueChange?: (value: string) => void;
  onDelete?: () => void;
  canDelete?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  rowIndex?: number;
  colIndex?: number;
  spreadsheetId?: Id<"spreadsheets">;
}

export function TableCell({
  value,
  status,
  isEditable,
  isDisabled = false,
  width,
  placeholder,
  onValueChange,
  onDelete,
  canDelete,
  onDragStart,
  rowIndex,
  colIndex,
  spreadsheetId,
}: TableCellProps) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [clarification, setClarification] = useState("");
  const [isClarifying, setIsClarifying] = useState(false);
  const clarifyCell = useAction(api.jobs.clarifyCell);

  const markdownComponents: Components = {
    a: ({ node, ...props }) => (
      <a
        {...props}
        className="text-blue-500 hover:text-blue-700 underline"
        target="_blank"
        rel="noopener noreferrer"
      />
    ),
  };

  const canClarify =
    !isEditable &&
    spreadsheetId !== undefined &&
    rowIndex !== undefined &&
    colIndex !== undefined &&
    (value || status === "completed" || status === "error");

  const handleClarify = async () => {
    if (
      !clarification.trim() ||
      !spreadsheetId ||
      rowIndex === undefined ||
      colIndex === undefined
    ) {
      return;
    }

    setIsClarifying(true);
    try {
      await clarifyCell({
        spreadsheetId,
        row: rowIndex,
        col: colIndex,
        clarification: clarification.trim(),
      });
      setClarification("");
      setIsPopoverOpen(false);
    } catch (error) {
      console.error("Error clarifying cell:", error);
      alert("Failed to clarify. Please try again.");
    } finally {
      setIsClarifying(false);
    }
  };

  return (
    <UITableCell
      className={cn(
        isEditable ? "" : getCellClassName(status),
        "border-r whitespace-normal wrap-break-word",
        isDisabled && "opacity-50 cursor-not-allowed bg-muted/30"
      )}
      style={{
        width,
        minWidth: width,
        maxWidth: width,
        wordBreak: "break-word",
        overflowWrap: "break-word",
      }}
      onDragStart={(e) => {
        if (!isEditable && onDragStart) {
          onDragStart(e);
        }
      }}
    >
      {isEditable ? (
        <div className="flex items-center gap-1">
          <GripVertical className="size-4 text-muted-foreground opacity-50 group-hover:opacity-100" />
          <Input
            value={value}
            onChange={(e) => onValueChange?.(e.target.value)}
            placeholder={placeholder}
            className="border-none bg-transparent shadow-none focus-visible:ring-1 h-8 flex-1"
            onDragStart={(e) => e.stopPropagation()}
          />
          {canDelete && (
            <Button
              onClick={onDelete}
              variant="ghost"
              size="icon"
              className="h-6 w-6 opacity-0 group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive transition-opacity"
              title="Delete Row"
            >
              <X className="size-3" />
            </Button>
          )}
        </div>
      ) : (
        <div
          className={cn(
            "flex items-start gap-2 flex-1 w-full",
            (status === "processing" || isClarifying) && "flex-col"
          )}
        >
          {status !== "completed" && getStatusBadge(status)}
          {isDisabled && (
            <div className="text-xs text-muted-foreground mb-1">
              Fill dependent columns first
            </div>
          )}
          {canClarify && !isDisabled ? (
            <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
              <div
                className={cn(
                  "wrap-break-word flex-1 cursor-pointer hover:bg-muted/50 rounded-sm px-1 py-0.5 transition-colors"
                )}
                style={{
                  wordBreak: "break-word",
                  overflowWrap: "break-word",
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsPopoverOpen(true);
                }}
              >
                <ReactMarkdown
                  remarkPlugins={[remarkGfm, remarkMath]}
                  rehypePlugins={[rehypeKatex]}
                  components={markdownComponents}
                >
                  {value}
                </ReactMarkdown>
              </div>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100 hover:bg-muted transition-opacity shrink-0"
                  title="Clarify or refine answer"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsPopoverOpen(true);
                  }}
                >
                  <MessageSquare className="size-3" />
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="w-80"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <h4 className="font-semibold text-sm">
                      Clarify or Refine Answer
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      Add context or ask a follow-up question to get a better
                      answer
                    </p>
                  </div>
                  <Textarea
                    placeholder="e.g., Please be more specific, or Can you provide the price in USD?"
                    value={clarification}
                    onChange={(e) => setClarification(e.target.value)}
                    className="min-h-24 resize-none"
                    disabled={isClarifying}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                        e.preventDefault();
                        handleClarify();
                      }
                    }}
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setIsPopoverOpen(false);
                        setClarification("");
                      }}
                      disabled={isClarifying}
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleClarify}
                      disabled={isClarifying || !clarification.trim()}
                    >
                      {isClarifying ? (
                        <>
                          <Spinner className="size-3 mr-2" />
                          Clarifying...
                        </>
                      ) : (
                        "Clarify"
                      )}
                    </Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          ) : (
            <div
              className="wrap-break-word flex-1"
              style={{
                wordBreak: "break-word",
                overflowWrap: "break-word",
              }}
            >
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkMath]}
                rehypePlugins={[rehypeKatex]}
                components={markdownComponents}
              >
                {value}
              </ReactMarkdown>
            </div>
          )}
        </div>
      )}
    </UITableCell>
  );
}
