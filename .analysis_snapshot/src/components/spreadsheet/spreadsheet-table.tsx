import { Table, TableBody, TableHeader, TableRow, TableHead } from "@/components/ui/table";
import { TableHeaderCell } from "./table-header-cell";
import { TableCell } from "./table-cell";
import { getCellValue, getCellStatus } from "@/utils/cell-utils";
import type { SpreadsheetRow } from "./types";
import type { Cell } from "./types";
import { Id } from "@convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface SpreadsheetTableProps {
  headers: string[];
  rows: SpreadsheetRow[];
  columnWidths: number[];
  cellMap: Map<string, Cell>;
  spreadsheetId: Id<"spreadsheets">;
  draggedColumnIndex: number | null;
  dragOverColumnIndex: number | null;
  onHeaderChange: (colIndex: number, value: string) => void;
  onDeleteColumn: (colIndex: number) => void;
  onClearColumn: (colIndex: number) => void;
  onUpdateEntityName: (rowIndex: number, value: string) => void;
  onDeleteRow: (rowIndex: number) => void;
  onColumnDragStart: (e: React.DragEvent, colIndex: number) => void;
  onColumnDragEnd: (e: React.DragEvent) => void;
  onColumnDragOver: (e: React.DragEvent, colIndex: number) => void;
  onColumnDrop: (e: React.DragEvent, colIndex: number) => void;
  onResizeStart: (e: React.MouseEvent, colIndex: number) => void;
  columnPrompts?: (string | undefined)[];
  onColumnPromptChange: (colIndex: number, prompt: string) => void;
  columnTools?: (string[] | undefined)[];
  onColumnToolsChange: (colIndex: number, tools: string[]) => void;
  onAddColumn: () => void;
}

export function SpreadsheetTable({
  headers,
  rows,
  columnWidths,
  cellMap,
  spreadsheetId,
  draggedColumnIndex,
  dragOverColumnIndex,
  onHeaderChange,
  onDeleteColumn,
  onClearColumn,
  onUpdateEntityName,
  onDeleteRow,
  onColumnDragStart,
  onColumnDragEnd,
  onColumnDragOver,
  onColumnDrop,
  onResizeStart,
  columnPrompts,
  onColumnPromptChange,
  columnTools,
  onColumnToolsChange,
  onAddColumn,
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
            {/* Index column header */}
            <TableHeaderCell
              header=""
              colIndex={-1}
              width={25}
              draggedColumnIndex={null}
              dragOverColumnIndex={null}
              canDelete={false}
              onHeaderChange={() => {}}
              onDelete={() => {}}
              onClearColumn={() => {}}
              onDragStart={() => {}}
              onDragEnd={() => {}}
              onDragOver={() => {}}
              onDrop={() => {}}
              onResizeStart={() => {}}
              isIndexColumn={true}
            />
            {headers.map((header, colIndex) => (
              <TableHeaderCell
                key={colIndex}
                header={header}
                colIndex={colIndex}
                width={columnWidths[colIndex] || 200}
                draggedColumnIndex={draggedColumnIndex}
                dragOverColumnIndex={dragOverColumnIndex}
                canDelete={headers.length > 1}
                onHeaderChange={onHeaderChange}
                onDelete={onDeleteColumn}
                onClearColumn={onClearColumn}
                onDragStart={onColumnDragStart}
                onDragEnd={onColumnDragEnd}
                onDragOver={onColumnDragOver}
                onDrop={onColumnDrop}
                onResizeStart={onResizeStart}
                columnPrompt={columnPrompts?.[colIndex]}
                onColumnPromptChange={onColumnPromptChange}
                columnTools={columnTools?.[colIndex]}
                onColumnToolsChange={onColumnToolsChange}
              />
            ))}
            {/* Add Column button - sticky to the right */}
            <TableHead
              style={{
                width: 120,
                minWidth: 120,
                maxWidth: 120,
                position: "sticky",
                right: 0,
                zIndex: 10,
              }}
              className="border-r border-b bg-muted"
            >
              <Button
                onClick={onAddColumn}
                variant="ghost"
                size="sm"
                className="h-8 w-full justify-center gap-1.5 hover:bg-muted"
                title="Add Column"
              >
                <Plus className="size-4" />
                <span className="text-sm font-medium">Add</span>
              </Button>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="[&_tr:last-child]:border-b">
          {rows.map((row, index) => (
            <TableRow key={row.rowIndex} className="border-b group">
              {/* Index column cell */}
              <TableCell
                value={String(index + 1)}
                status={null}
                isEditable={false}
                width={25}
                rowIndex={row.rowIndex}
                colIndex={-1}
                spreadsheetId={spreadsheetId}
                isIndexColumn={true}
              />
              {headers.map((_, colIndex) => {
                const value = getCellValue(
                  row.rowIndex,
                  colIndex,
                  rows,
                  cellMap
                );
                const status = getCellStatus(row.rowIndex, colIndex, cellMap);
                const isEditable = colIndex === 0;
                const cell = cellMap.get(`${row.rowIndex}-${colIndex}`);
                return (
                  <TableCell
                    key={colIndex}
                    value={value}
                    status={status}
                    isEditable={isEditable}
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
                    cell={cell}
                  />
                );
              })}
              {/* Empty cell for Add Column column */}
              <TableCell
                value=""
                status={null}
                isEditable={false}
                width={120}
                rowIndex={row.rowIndex}
                colIndex={-2}
                spreadsheetId={spreadsheetId}
                isIndexColumn={false}
                isAddColumnColumn={true}
              />
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
