import { useState } from "react";
import { TableHead } from "@/components/ui/table";
import { GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import { ColumnHeaderPopover } from "./column-header-popover";

interface TableHeaderCellProps {
  header: string;
  colIndex: number;
  width: number;
  draggedColumnIndex: number | null;
  dragOverColumnIndex: number | null;
  canDelete: boolean;
  onHeaderChange: (colIndex: number, value: string) => void;
  onDelete: (colIndex: number) => void;
  onClearColumn: (colIndex: number) => void;
  onDragStart: (e: React.DragEvent, colIndex: number) => void;
  onDragEnd: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent, colIndex: number) => void;
  onDrop: (e: React.DragEvent, colIndex: number) => void;
  onResizeStart: (e: React.MouseEvent, colIndex: number) => void;
  columnPrompt?: string;
  onColumnPromptChange: (colIndex: number, prompt: string) => void;
  columnTools?: string[];
  onColumnToolsChange: (colIndex: number, tools: string[]) => void;
  isIndexColumn?: boolean;
}

export function TableHeaderCell({
  header,
  colIndex,
  width,
  draggedColumnIndex,
  dragOverColumnIndex,
  canDelete,
  onHeaderChange,
  onDelete,
  onClearColumn,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
  onResizeStart,
  columnPrompt,
  onColumnPromptChange,
  columnTools,
  onColumnToolsChange,
  isIndexColumn = false,
}: TableHeaderCellProps) {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const defaultColumnName = colIndex >= 0 ? `Column ${colIndex + 1}` : "";
  const displayHeader = header || defaultColumnName;

  if (isIndexColumn) {
    return (
      <TableHead
        style={{
          width,
          minWidth: width,
          maxWidth: width,
          position: "sticky",
          left: 0,
          zIndex: 10,
        }}
        className="border-r border-b bg-muted text-center px-1"
      >
        <div className="flex items-center justify-center h-8 text-muted-foreground text-xs font-semibold">
          #
        </div>
      </TableHead>
    );
  }

  return (
    <TableHead
      draggable
      onDragStart={(e) => onDragStart(e, colIndex)}
      onDragEnd={onDragEnd}
      onDragOver={(e) => onDragOver(e, colIndex)}
      onDrop={(e) => onDrop(e, colIndex)}
      style={{
        width,
        minWidth: width,
        maxWidth: width,
      }}
      className={cn(
        "border-r border-b bg-muted/50 group/header cursor-move relative",
        draggedColumnIndex === colIndex && "opacity-50",
        dragOverColumnIndex === colIndex &&
          draggedColumnIndex !== colIndex &&
          "border-l-2 border-l-blue-500"
      )}
    >
      <div className="flex items-center gap-1 h-8 w-full">
        <GripVertical
          className="size-4 text-muted-foreground opacity-50 group-hover/header:opacity-100 flex-shrink-0"
          onDragStart={(e) => e.stopPropagation()}
        />
        <ColumnHeaderPopover
          open={popoverOpen}
          onOpenChange={setPopoverOpen}
          header={displayHeader}
          colIndex={colIndex}
          canDelete={canDelete}
          onHeaderChange={onHeaderChange}
          onDelete={onDelete}
          onClearColumn={onClearColumn}
          columnPrompt={columnPrompt}
          onColumnPromptChange={onColumnPromptChange}
          columnTools={columnTools}
          onColumnToolsChange={onColumnToolsChange}
            >
          <div
            className="flex-1 font-semibold text-sm px-1 cursor-pointer hover:bg-muted/80 hover:underline rounded min-w-0 truncate"
            onDragStart={(e) => e.stopPropagation()}
            title={displayHeader}
                >
            {displayHeader}
          </div>
        </ColumnHeaderPopover>
      </div>
      {/* Resize handle */}
      <div
        onMouseDown={(e) => onResizeStart(e, colIndex)}
        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 opacity-0 group-hover/header:opacity-100 transition-opacity z-10"
      />
    </TableHead>
  );
}
