import { Table, TableBody, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { TableHeaderCell } from "./table-header-cell";
import { TableCell } from "./table-cell";
import { getCellValue, getCellStatus } from "@/utils/cell-utils";
import type { SpreadsheetRow } from "./types";
import type { Cell } from "./types";
import { Id } from "@convex/_generated/dataModel";

interface SpreadsheetTableProps {
  headers: string[];
  rows: SpreadsheetRow[];
  columnWidths: number[];
  columnDependencies: number[][];
  cellMap: Map<string, Cell>;
  spreadsheetId: Id<"spreadsheets">;
  draggedColumnIndex: number | null;
  dragOverColumnIndex: number | null;
  draggedRowIndex: number | null;
  dragOverRowIndex: number | null;
  onHeaderChange: (colIndex: number, value: string) => void;
  onDeleteColumn: (colIndex: number) => void;
  onClearColumn: (colIndex: number) => void;
  onUpdateEntityName: (rowIndex: number, value: string) => void;
  onDeleteRow: (rowIndex: number) => void;
  onColumnDragStart: (e: React.DragEvent, colIndex: number) => void;
  onColumnDragEnd: (e: React.DragEvent) => void;
  onColumnDragOver: (e: React.DragEvent, colIndex: number) => void;
  onColumnDrop: (e: React.DragEvent, colIndex: number) => void;
  onRowDragStart: (e: React.DragEvent, rowIndex: number) => void;
  onRowDragEnd: (e: React.DragEvent) => void;
  onRowDragOver: (e: React.DragEvent, rowIndex: number) => void;
  onRowDrop: (e: React.DragEvent, rowIndex: number) => void;
  onResizeStart: (e: React.MouseEvent, colIndex: number) => void;
  onUpdateColumnDependencies: (colIndex: number, dependencies: number[]) => void;
}

export function SpreadsheetTable({
  headers,
  rows,
  columnWidths,
  columnDependencies,
  cellMap,
  spreadsheetId,
  draggedColumnIndex,
  dragOverColumnIndex,
  draggedRowIndex,
  dragOverRowIndex,
  onHeaderChange,
  onDeleteColumn,
  onClearColumn,
  onUpdateEntityName,
  onDeleteRow,
  onColumnDragStart,
  onColumnDragEnd,
  onColumnDragOver,
  onColumnDrop,
  onRowDragStart,
  onRowDragEnd,
  onRowDragOver,
  onRowDrop,
  onResizeStart,
  onUpdateColumnDependencies,
}: SpreadsheetTableProps) {
  return (
    <div className="flex-1 overflow-x-auto overflow-y-auto border rounded-lg min-h-0 max-w-full **:data-[slot=table-container]:overflow-visible">
      <Table
        className="border-collapse rounded-lg w-auto font-sans"
        style={{
          width: "max-content",
          minWidth: "100%",
          fontFamily: "'Inter', 'Geist Sans', sans-serif",
        }}
      >
        <TableHeader>
          <TableRow className="border-b group">
            {headers.map((header, colIndex) => (
              <TableHeaderCell
                key={colIndex}
                header={header}
                colIndex={colIndex}
                width={columnWidths[colIndex] || 200}
                draggedColumnIndex={draggedColumnIndex}
                dragOverColumnIndex={dragOverColumnIndex}
                canDelete={headers.length > 1}
                headers={headers}
                columnDependencies={columnDependencies[colIndex] || []}
                onHeaderChange={onHeaderChange}
                onDelete={onDeleteColumn}
                onClearColumn={onClearColumn}
                onDragStart={onColumnDragStart}
                onDragEnd={onColumnDragEnd}
                onDragOver={onColumnDragOver}
                onDrop={onColumnDrop}
                onResizeStart={onResizeStart}
                onUpdateColumnDependencies={onUpdateColumnDependencies}
              />
            ))}
          </TableRow>
        </TableHeader>
        <TableBody className="[&_tr:last-child]:border-b">
          {rows.map((row) => (
            <TableRow
              key={row.rowIndex}
              draggable
              onDragStart={(e) => onRowDragStart(e, row.rowIndex)}
              onDragEnd={onRowDragEnd}
              onDragOver={(e) => onRowDragOver(e, row.rowIndex)}
              onDrop={(e) => onRowDrop(e, row.rowIndex)}
              className={cn(
                "border-b group cursor-move",
                draggedRowIndex === row.rowIndex && "opacity-50",
                dragOverRowIndex === row.rowIndex &&
                  draggedRowIndex !== row.rowIndex &&
                  "border-t-2 border-t-blue-500"
              )}
            >
              {headers.map((_, colIndex) => {
                const value = getCellValue(
                  row.rowIndex,
                  colIndex,
                  rows,
                  cellMap
                );
                const status = getCellStatus(row.rowIndex, colIndex, cellMap);
                const isEditable = colIndex === 0;
                // Check if dependencies are met for this cell
                const dependencies = columnDependencies[colIndex] || [];
                const dependenciesMet = dependencies.every((depColIndex) => {
                  if (depColIndex === 0) {
                    // Entity name column - must have a value
                    const depValue = rows.find((r) => r.rowIndex === row.rowIndex)?.entityName || "";
                    return depValue.trim() !== "";
                  } else {
                    // Other columns - check if cell has a completed value
                    // For AI-generated cells, status must be "completed"
                    // For manually filled cells, just having a value is enough
                    const depCell = cellMap.get(`${row.rowIndex}-${depColIndex}`);
                    if (!depCell || !depCell.value || depCell.value.trim() === "") {
                      return false;
                    }
                    // If cell has a status, it's AI-generated, so check if it's completed
                    if (depCell.status) {
                      return depCell.status === "completed";
                    }
                    // No status means manually filled, so value is enough
                    return true;
                  }
                });
                const isDisabled = !isEditable && dependencies.length > 0 && !dependenciesMet;
                return (
                  <TableCell
                    key={colIndex}
                    value={value}
                    status={status}
                    isEditable={isEditable}
                    isDisabled={isDisabled}
                    width={columnWidths[colIndex] || 200}
                    placeholder={isEditable ? "Entity name" : undefined}
                    onValueChange={
                      isEditable
                        ? (value) => onUpdateEntityName(row.rowIndex, value)
                        : undefined
                    }
                    onDelete={
                      isEditable && rows.length > 1
                        ? () => onDeleteRow(row.rowIndex)
                        : undefined
                    }
                    canDelete={isEditable && rows.length > 1}
                    onDragStart={(e) => {
                      if (!isEditable) e.stopPropagation();
                    }}
                    rowIndex={row.rowIndex}
                    colIndex={colIndex}
                    spreadsheetId={spreadsheetId}
                  />
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
