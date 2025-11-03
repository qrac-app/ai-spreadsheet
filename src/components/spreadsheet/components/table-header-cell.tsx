import { Input } from "../../ui/input";
import { Button } from "../../ui/button";
import { TableHead } from "../../ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../ui/dropdown-menu";
import { GripVertical, X, MoreVertical, Trash2 } from "lucide-react";
import { cn } from "../../../lib/utils";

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
}: TableHeaderCellProps) {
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
        "border-r border-b bg-muted/50 group/header cursor-move relative px-2",
        draggedColumnIndex === colIndex && "opacity-50",
        dragOverColumnIndex === colIndex &&
          draggedColumnIndex !== colIndex &&
          "border-l-2 border-l-blue-500"
      )}
    >
      <div className="flex items-center gap-1">
        <GripVertical className="size-4 text-muted-foreground opacity-50 group-hover/header:opacity-100" />
        <Input
          value={header}
          onChange={(e) => onHeaderChange(colIndex, e.target.value)}
          className="h-8 font-semibold border-none bg-transparent shadow-none focus-visible:ring-0 flex-1"
          placeholder="Header"
          onDragStart={(e) => e.stopPropagation()}
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 opacity-0 group-hover/header:opacity-100 transition-opacity"
              title="Column Options"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreVertical className="size-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                onClearColumn(colIndex);
              }}
            >
              <Trash2 className="size-4" />
              Clear Column
            </DropdownMenuItem>
            {canDelete && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(colIndex);
                  }}
                >
                  <X className="size-4" />
                  Delete Column
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {/* Resize handle */}
      <div
        onMouseDown={(e) => onResizeStart(e, colIndex)}
        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 opacity-0 group-hover/header:opacity-100 transition-opacity z-10"
      />
    </TableHead>
  );
}
