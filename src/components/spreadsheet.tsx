import { useState, useRef } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { SidebarInset, SidebarProvider } from "./ui/sidebar";
import { SpreadsheetHeader } from "./spreadsheet/components/spreadsheet-header";
import { SpreadsheetTable } from "./spreadsheet/components/spreadsheet-table";
import { useSpreadsheetState } from "./spreadsheet/hooks/use-spreadsheet-state";
import { useSpreadsheetActions } from "./spreadsheet/hooks/use-spreadsheet-actions";
import { useDragAndDrop } from "./spreadsheet/hooks/use-drag-and-drop";
import { useColumnResize } from "./spreadsheet/hooks/use-column-resize";
import { exportToExcel, importFromFile } from "./spreadsheet/utils/excel-utils";
import type { SpreadsheetProps } from "./spreadsheet/types";
import AppSidebar from "./app-sidebar";
import { AiSidebar } from "./ai-sidebar";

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
    cellMap,
  } = useSpreadsheetState({ spreadsheetId: currentSpreadsheetId });

  const { handleStart } = useSpreadsheetActions({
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

  const addRow = () => {
    const newRowIndex =
      rows.length > 0 ? Math.max(...rows.map((r) => r.rowIndex)) + 1 : 0;
    setRows([...rows, { rowIndex: newRowIndex, entityName: "" }]);
  };

  const addColumn = () => {
    setHeaders([...headers, ""]);
    setColumnWidths([...columnWidths, 200]);
  };

  const deleteColumn = (colIndex: number) => {
    if (headers.length <= 1) return; // Don't delete the last column
    const newHeaders = headers.filter((_, idx) => idx !== colIndex);
    const newWidths = columnWidths.filter((_, idx) => idx !== colIndex);
    setHeaders(newHeaders);
    setColumnWidths(newWidths);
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
    <div className="flex min-h-svh w-full">
      <SidebarProvider defaultOpen className="flex-1 w-auto">
        <AppSidebar />
        <SidebarInset className="flex flex-1 flex-col overflow-hidden">
          <SpreadsheetHeader
            spreadsheetName={spreadsheetName}
            onNameChange={setSpreadsheetName}
            onAddColumn={addColumn}
            onAddRow={addRow}
            onImport={() => fileInputRef.current?.click()}
            onDownload={handleDownloadExcel}
            onStartProcessing={handleStartProcessing}
            isProcessing={isProcessing}
            canProcess={rows.length > 0}
            onImportFileChange={handleImportFile}
            fileInputRef={fileInputRef}
            onToggleAiSidebar={() =>
              setIsAiSidebarOpen((previous) => !previous)
            }
          />
          <div className="flex flex-1 flex-col overflow-hidden p-3 min-h-0">
            <SpreadsheetTable
              headers={headers}
              rows={rows}
              columnWidths={columnWidths}
              cellMap={cellMap}
              spreadsheetId={currentSpreadsheetId}
              draggedColumnIndex={dragAndDrop.draggedColumnIndex}
              dragOverColumnIndex={dragAndDrop.dragOverColumnIndex}
              draggedRowIndex={dragAndDrop.draggedRowIndex}
              dragOverRowIndex={dragAndDrop.dragOverRowIndex}
              onHeaderChange={updateHeader}
              onDeleteColumn={deleteColumn}
              onClearColumn={handleClearColumn}
              onUpdateEntityName={updateEntityName}
              onDeleteRow={deleteRow}
              onColumnDragStart={dragAndDrop.handleColumnDragStart}
              onColumnDragEnd={dragAndDrop.handleColumnDragEnd}
              onColumnDragOver={dragAndDrop.handleColumnDragOver}
              onColumnDrop={dragAndDrop.handleColumnDrop}
              onRowDragStart={dragAndDrop.handleRowDragStart}
              onRowDragEnd={dragAndDrop.handleRowDragEnd}
              onRowDragOver={dragAndDrop.handleRowDragOver}
              onRowDrop={dragAndDrop.handleRowDrop}
              onResizeStart={handleResizeStart}
            />
          </div>
        </SidebarInset>
      </SidebarProvider>
      {isAiSidebarOpen ? (
        <SidebarProvider
          className="w-fit flex-none"
          open={isAiSidebarOpen}
          onOpenChange={setIsAiSidebarOpen}
        >
          <AiSidebar
            key={currentSpreadsheetId}
            spreadsheetId={currentSpreadsheetId}
          />
        </SidebarProvider>
      ) : null}
    </div>
  );
}
