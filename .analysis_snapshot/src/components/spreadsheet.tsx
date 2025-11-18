import { useState, useRef, useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import { SpreadsheetHeader } from "@/components/spreadsheet/spreadsheet-header";
import { SpreadsheetTable } from "@/components/spreadsheet/spreadsheet-table";
import { useSpreadsheetState } from "@/hooks/use-spreadsheet-state";
import { useSpreadsheetActions } from "@/hooks/use-spreadsheet-actions";
import { useDragAndDrop } from "@/hooks/use-drag-and-drop";
import { useColumnResize } from "@/hooks/use-column-resize";
import { exportToExcel, importFromFile } from "@/utils/excel-utils";
import type { SpreadsheetProps } from "@/components/spreadsheet/types";
import { AiSidebar } from "@/components/ai-sidebar";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function Spreadsheet({ spreadsheetId }: SpreadsheetProps) {
  const currentSpreadsheetId = spreadsheetId as Id<"spreadsheets">;
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAiSidebarOpen, setIsAiSidebarOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const {
    headers,
    setHeaders,
    rows,
    setRows,
    spreadsheetName,
    setSpreadsheetName,
    columnWidths,
    setColumnWidths,
    columnPrompts,
    updateColumnPrompt,
    columnTools,
    updateColumnTools,
    cellMap,
  } = useSpreadsheetState({ spreadsheetId: currentSpreadsheetId });

  const { handleStart, hasCredits } = useSpreadsheetActions({
    spreadsheetId: currentSpreadsheetId,
    headers,
    rows,
  });

  const dragAndDrop = useDragAndDrop(
    currentSpreadsheetId,
    headers,
    rows,
    setHeaders,
    setRows,
    columnWidths,
    setColumnWidths
  );

  const { handleResizeStart } = useColumnResize(columnWidths, setColumnWidths);
  const clearColumn = useMutation(api.cells.clearColumn);

  const handleClearColumn = async (colIndex: number) => {
    try {
      await clearColumn({
        spreadsheetId: currentSpreadsheetId,
        col: colIndex,
      });
    } catch (error) {
      console.error("Error clearing column:", error);
    }
  };

  const addRow = useCallback(() => {
    const newRowIndex =
      rows.length > 0 ? Math.max(...rows.map((r) => r.rowIndex)) + 1 : 0;
    setRows([...rows, { rowIndex: newRowIndex, entityName: "" }]);
  }, [rows, setRows]);

  const addColumn = () => {
    const columnNumber = headers.length + 1;
    setHeaders([...headers, `Column ${columnNumber}`]);
    setColumnWidths([...columnWidths, 200]);
    // Add undefined prompt for new column (will be saved automatically)
    updateColumnPrompt(headers.length, "");
    // Set web-search as default tool for new column
    updateColumnTools(headers.length, ["web-search"]);
  };

  const deleteColumn = (colIndex: number) => {
    if (headers.length <= 1) return; // Don't delete the last column
    const newHeaders = headers.filter((_, idx) => idx !== colIndex);
    const newWidths = columnWidths.filter((_, idx) => idx !== colIndex);
    setHeaders(newHeaders);
    setColumnWidths(newWidths);
    // Update prompts array - shift prompts after deleted column
    for (let i = colIndex + 1; i < columnPrompts.length; i++) {
      const prompt = columnPrompts[i];
      if (prompt !== undefined) {
        updateColumnPrompt(i - 1, prompt);
      } else {
        updateColumnPrompt(i - 1, "");
      }
    }
    // Clear the last column's prompt
    if (columnPrompts.length > 0) {
      updateColumnPrompt(columnPrompts.length - 1, "");
    }
    // Update tools array - shift tools after deleted column
    for (let i = colIndex + 1; i < columnTools.length; i++) {
      const tools = columnTools[i];
      if (tools !== undefined) {
        updateColumnTools(i - 1, tools);
      } else {
        updateColumnTools(i - 1, []);
      }
    }
    // Clear the last column's tools
    if (columnTools.length > 0) {
      updateColumnTools(columnTools.length - 1, []);
    }
  };

  const deleteRow = (rowIndex: number) => {
    if (rows.length <= 1) return; // Don't delete the last row
    setRows(rows.filter((r) => r.rowIndex !== rowIndex));
  };

  const updateEntityName = (rowIndex: number, value: string) => {
    setRows(
      rows.map((r) =>
        r.rowIndex === rowIndex ? { ...r, entityName: value } : r
      )
    );
  };

  const updateHeader = (colIndex: number, value: string) => {
    const newHeaders = [...headers];
    newHeaders[colIndex] = value;
    setHeaders(newHeaders);
    // Ensure column width exists for this column
    if (colIndex >= columnWidths.length) {
      const newWidths = [...columnWidths];
      while (newWidths.length <= colIndex) {
        newWidths.push(200);
      }
      setColumnWidths(newWidths);
    }
  };

  const handleDownloadExcel = () => {
    exportToExcel(headers, rows, cellMap, spreadsheetName);
  };

  const handleImportFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    importFromFile(
      file,
      (result) => {
        setHeaders(result.headers);
        setRows(result.rows);
        // Initialize column widths
        const defaultWidths = new Array(result.headers.length).fill(200);
        setColumnWidths(defaultWidths);
        // Clear the file input
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
        alert(
          `Successfully imported ${result.rows.length} row(s) and ${result.headers.length} column(s)`
        );
      },
      (error) => {
        alert(error);
      }
    );
  };

  const handleStartProcessing = async () => {
    setIsProcessing(true);
    try {
      await handleStart();
    } catch (error) {
      console.error("Error starting processing:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-1 overflow-hidden w-full max-w-full">
      <div className="flex flex-1 flex-col overflow-hidden min-w-0 max-w-full">
        <SpreadsheetHeader
          spreadsheetName={spreadsheetName}
          onNameChange={setSpreadsheetName}
          onAddColumn={addColumn}
          onImport={() => fileInputRef.current?.click()}
          onDownload={handleDownloadExcel}
          onStartProcessing={handleStartProcessing}
          isProcessing={isProcessing}
          canProcess={rows.length > 0 && hasCredits}
          onImportFileChange={handleImportFile}
          fileInputRef={fileInputRef}
          onToggleAiSidebar={() => setIsAiSidebarOpen((previous) => !previous)}
        />
        <div className="flex flex-1 flex-col overflow-hidden p-2 min-h-0 max-w-full gap-2">
          <SpreadsheetTable
            headers={headers}
            rows={rows}
            columnWidths={columnWidths}
            cellMap={cellMap}
            spreadsheetId={currentSpreadsheetId}
            draggedColumnIndex={dragAndDrop.draggedColumnIndex}
            dragOverColumnIndex={dragAndDrop.dragOverColumnIndex}
            onHeaderChange={updateHeader}
            onDeleteColumn={deleteColumn}
            onClearColumn={handleClearColumn}
            onUpdateEntityName={updateEntityName}
            onDeleteRow={deleteRow}
            onColumnDragStart={dragAndDrop.handleColumnDragStart}
            onColumnDragEnd={dragAndDrop.handleColumnDragEnd}
            onColumnDragOver={dragAndDrop.handleColumnDragOver}
            onColumnDrop={dragAndDrop.handleColumnDrop}
            onResizeStart={handleResizeStart}
            columnPrompts={columnPrompts}
            onColumnPromptChange={updateColumnPrompt}
            columnTools={columnTools}
            onColumnToolsChange={updateColumnTools}
            onAddColumn={addColumn}
          />
          <div className="flex flex-row items-center gap-4">
            <Button onClick={addRow} size="sm">
              <Plus className="size-4" />
              <span className="text-sm font-medium">New entry</span>
            </Button>
            <span className="text-sm text-muted-foreground">
              Records: {rows.length} {rows.length === 1 ? "row" : "rows"}
            </span>
          </div>
        </div>
      </div>
      {isAiSidebarOpen ? (
        <AiSidebar
          key={currentSpreadsheetId}
          spreadsheetId={currentSpreadsheetId}
          onClose={() => setIsAiSidebarOpen(false)}
        />
      ) : null}
    </div>
  );
}
