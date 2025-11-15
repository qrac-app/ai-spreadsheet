import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { TableCell as UITableCell } from "@/components/ui/table";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { X, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { getStatusBadge, getCellClassName } from "@/utils/cell-utils";
import type { Cell } from "./types";
import React, { useState } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { useAction, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import { Spinner } from "@/components/ui/spinner";
import { CellDetailPopover } from "./cell-detail-dialog";

interface TableCellProps {
  value: string;
  status: Cell["status"] | null;
  isEditable: boolean;
  width: number;
  placeholder?: string;
  onValueChange?: (value: string) => void;
  onDelete?: () => void;
  canDelete?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  rowIndex?: number;
  colIndex?: number;
  spreadsheetId?: Id<"spreadsheets">;
  isIndexColumn?: boolean;
  isAddColumnColumn?: boolean;
  cell?: Cell;
}

export function TableCell({
  value,
  status,
  isEditable,
  width,
  placeholder,
  onValueChange,
  onDelete,
  canDelete,
  onDragStart,
  rowIndex,
  colIndex,
  spreadsheetId,
  isIndexColumn = false,
  isAddColumnColumn = false,
  cell,
}: TableCellProps) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [clarification, setClarification] = useState("");
  const [isClarifying, setIsClarifying] = useState(false);
  const clarifyCell = useAction(api.jobs.clarifyCell);
  const updateCell = useMutation(api.cells.set);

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

  const canShowDetail =
    !isEditable &&
    spreadsheetId !== undefined &&
    rowIndex !== undefined &&
    colIndex !== undefined &&
    status === "completed";

  const handleDetailValueChange = async (newValue: string) => {
    if (!spreadsheetId || rowIndex === undefined || colIndex === undefined) {
      return;
    }

    try {
      await updateCell({
        spreadsheetId,
        row: rowIndex,
        col: colIndex,
        value: newValue,
        sources: cell?.sources,
        justification: cell?.justification,
      });
    } catch (error) {
      console.error("Error updating cell:", error);
      alert("Failed to update cell. Please try again.");
    }
  };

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

  if (isIndexColumn) {
    return (
      <UITableCell
        className="border-r whitespace-nowrap bg-muted text-center px-1"
        style={{
          width,
          minWidth: width,
          maxWidth: width,
          position: "sticky",
          left: 0,
          zIndex: 5,
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        <div className="flex items-center justify-center h-full text-muted-foreground text-xs font-medium">
          {value}
        </div>
      </UITableCell>
    );
  }

  if (isAddColumnColumn) {
    return (
      <UITableCell
        className="border-r whitespace-nowrap bg-muted px-1"
        style={{
          width,
          minWidth: width,
          maxWidth: width,
          overflow: "hidden",
        }}
      >
        <div className="flex items-center justify-center h-full" />
      </UITableCell>
    );
  }

  return (
    <UITableCell
      className={cn(
        isEditable ? "" : getCellClassName(status),
        "border-r whitespace-nowrap"
      )}
      style={{
        width,
        minWidth: width,
        maxWidth: width,
        overflow: "hidden",
        textOverflow: "ellipsis",
      }}
      onDragStart={(e) => {
        if (!isEditable && onDragStart) {
          onDragStart(e);
        }
      }}
    >
      {isEditable ? (
        <div className="flex items-center gap-1">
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
          {canClarify ? (
            <>
              {canShowDetail ? (
                <CellDetailPopover
                  open={isDetailDialogOpen}
                  onOpenChange={setIsDetailDialogOpen}
                  value={value}
                  justification={cell?.justification}
                  sources={cell?.sources}
                  onValueChange={handleDetailValueChange}
                >
                  <div
                    className={cn(
                      "whitespace-nowrap flex-1 cursor-pointer hover:bg-muted/50 rounded-sm px-1 py-0.5 transition-colors overflow-hidden text-ellipsis"
                    )}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsDetailDialogOpen(true);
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
                </CellDetailPopover>
              ) : (
                <div
                  className={cn("whitespace-nowrap flex-1 overflow-hidden text-ellipsis")}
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
              <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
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
            </>
          ) : canShowDetail ? (
            <CellDetailPopover
              open={isDetailDialogOpen}
              onOpenChange={setIsDetailDialogOpen}
              value={value}
              justification={cell?.justification}
              sources={cell?.sources}
              onValueChange={handleDetailValueChange}
            >
              <div
                className={cn(
                  "whitespace-nowrap flex-1 cursor-pointer hover:bg-muted/50 rounded-sm px-1 py-0.5 transition-colors overflow-hidden text-ellipsis"
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsDetailDialogOpen(true);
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
            </CellDetailPopover>
          ) : (
            <div
              className="whitespace-nowrap flex-1 overflow-hidden text-ellipsis"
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
