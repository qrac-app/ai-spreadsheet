import { Input } from "../../ui/input";
import { Button } from "../../ui/button";
import { TableCell as UITableCell } from "../../ui/table";
import { GripVertical, X } from "lucide-react";
import { cn } from "../../../lib/utils";
import { getStatusBadge, getCellClassName } from "../utils/cell-utils";
import type { Cell } from "../types";
import React from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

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
}: TableCellProps) {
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

  return (
    <UITableCell
      className={cn(
        isEditable ? "" : getCellClassName(status),
        "py-3 border-r whitespace-normal wrap-break-word"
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
        <div className="flex items-start gap-2 flex-1">
          {status !== "completed" && getStatusBadge(status)}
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
        </div>
      )}
    </UITableCell>
  );
}
