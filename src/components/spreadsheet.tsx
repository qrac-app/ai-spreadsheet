import { useQuery, useAction, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { useState, useMemo, useEffect, useRef } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Badge } from "./ui/badge";
import { Spinner } from "./ui/spinner";
import {
  Plus,
  AlertCircle,
  CheckCircle2,
  X,
  GripVertical,
  Download,
  Upload,
} from "lucide-react";
import * as XLSX from "xlsx";
import { cn } from "../lib/utils";
import { Response } from "./ai-elements/response";
import { SidebarInset, SidebarTrigger } from "./ui/sidebar";
import { Separator } from "./ui/separator";

interface Cell {
  row: number;
  col: number;
  value: string;
  status: "pending" | "processing" | "completed" | "error";
  error?: string;
}

interface SpreadsheetProps {
  spreadsheetId: string;
}

export default function Spreadsheet({ spreadsheetId }: SpreadsheetProps) {
  const navigate = useNavigate();
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<
    Array<{ rowIndex: number; entityName: string }>
  >([]);
  const currentSpreadsheetId = spreadsheetId as Id<"spreadsheets">;
  const [spreadsheetName, setSpreadsheetName] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [draggedColumnIndex, setDraggedColumnIndex] = useState<number | null>(
    null
  );
  const [draggedRowIndex, setDraggedRowIndex] = useState<number | null>(null);
  const [dragOverColumnIndex, setDragOverColumnIndex] = useState<number | null>(
    null
  );
  const [dragOverRowIndex, setDragOverRowIndex] = useState<number | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [columnWidths, setColumnWidths] = useState<number[]>([]);
  const [resizingColumn, setResizingColumn] = useState<number | null>(null);
  const [resizeStartX, setResizeStartX] = useState<number>(0);
  const [resizeStartWidth, setResizeStartWidth] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const cells =
    useQuery(
      api.cells.getAll,
      currentSpreadsheetId ? { spreadsheetId: currentSpreadsheetId } : "skip"
    ) || [];
  const startProcessing = useAction(api.processBatch.startProcessing);
  const currentSpreadsheet = useQuery(
    api.spreadsheetState.get,
    currentSpreadsheetId ? { id: currentSpreadsheetId } : "skip"
  );
  const updateSpreadsheet = useMutation(api.spreadsheetState.update);

  // Track if we're in the middle of loading to avoid saving during load
  const isLoadingRef = useRef(false);
  const lastSavedStateRef = useRef<{
    headers: string[];
    rows: Array<{ rowIndex: number; entityName: string }>;
  } | null>(null);
  const isSavingRef = useRef(false);

  // Track the last loaded spreadsheet ID to detect switches
  const lastLoadedSpreadsheetIdRef = useRef<Id<"spreadsheets"> | null>(null);

  // Load current spreadsheet data (only when switching spreadsheets or initial load)
  useEffect(() => {
    if (!currentSpreadsheetId || currentSpreadsheet === undefined) {
      return;
    }

    if (currentSpreadsheet === null) {
      // Spreadsheet was deleted, navigate to home
      navigate({ to: "/" });
      return;
    }

    // Only load if this is a different spreadsheet or initial load
    const isNewSpreadsheet =
      lastLoadedSpreadsheetIdRef.current !== currentSpreadsheetId;

    if (isNewSpreadsheet) {
      isLoadingRef.current = true;
      setSpreadsheetName(currentSpreadsheet.name);

      if (
        currentSpreadsheet.headers.length > 0 &&
        currentSpreadsheet.rows.length > 0
      ) {
        setHeaders(currentSpreadsheet.headers);
        setRows(currentSpreadsheet.rows);
        // Initialize column widths if not set (default 200px)
        if (columnWidths.length !== currentSpreadsheet.headers.length) {
          const defaultWidths = new Array(
            currentSpreadsheet.headers.length
          ).fill(200);
          setColumnWidths(defaultWidths);
        }
      } else {
        setHeaders(["", "", "", ""]);
        setRows([
          { rowIndex: 0, entityName: "" },
          { rowIndex: 1, entityName: "" },
          { rowIndex: 2, entityName: "" },
          { rowIndex: 3, entityName: "" },
        ]);
        setColumnWidths([200, 200, 200, 200]);
      }

      lastSavedStateRef.current = {
        headers: currentSpreadsheet.headers,
        rows: currentSpreadsheet.rows,
      };
      lastLoadedSpreadsheetIdRef.current = currentSpreadsheetId;
      setIsInitialized(true);
      isLoadingRef.current = false;
      isSavingRef.current = false;
    } else if (isSavingRef.current) {
      // We just saved, update the saved state ref and clear the flag
      lastSavedStateRef.current = {
        headers: currentSpreadsheet.headers,
        rows: currentSpreadsheet.rows,
      };
      isSavingRef.current = false;
    }
  }, [currentSpreadsheet, currentSpreadsheetId]);

  // Save state to database whenever headers or rows change (but not during initial load)
  useEffect(() => {
    if (!isInitialized || isLoadingRef.current || !currentSpreadsheetId) {
      return;
    }

    // Check if state actually changed
    const currentState = { headers, rows };
    if (lastSavedStateRef.current) {
      const headersMatch =
        JSON.stringify(currentState.headers) ===
        JSON.stringify(lastSavedStateRef.current.headers);
      const rowsMatch =
        JSON.stringify(currentState.rows) ===
        JSON.stringify(lastSavedStateRef.current.rows);

      if (headersMatch && rowsMatch) {
        // No changes, don't save
        return;
      }
    }

    // Debounce saves to avoid too many mutations
    const timeoutId = setTimeout(() => {
      if (headers.length > 0 && rows.length > 0) {
        isSavingRef.current = true;
        updateSpreadsheet({
          id: currentSpreadsheetId,
          headers,
          rows,
        })
          .then(() => {
            lastSavedStateRef.current = { headers, rows };
          })
          .catch((error) => {
            console.error("Error saving spreadsheet state:", error);
            isSavingRef.current = false;
          });
      }
    }, 500); // Increased debounce to 500ms to reduce save frequency

    return () => clearTimeout(timeoutId);
  }, [headers, rows, isInitialized, currentSpreadsheetId, updateSpreadsheet]);

  // Save spreadsheet name when it changes
  useEffect(() => {
    if (!isInitialized || !currentSpreadsheetId || isLoadingRef.current) {
      return;
    }

    const timeoutId = setTimeout(() => {
      if (spreadsheetName && currentSpreadsheet?.name !== spreadsheetName) {
        updateSpreadsheet({
          id: currentSpreadsheetId,
          name: spreadsheetName,
        }).catch((error) => {
          console.error("Error updating spreadsheet name:", error);
        });
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [
    spreadsheetName,
    currentSpreadsheetId,
    currentSpreadsheet,
    isInitialized,
    updateSpreadsheet,
  ]);

  // Create a map of cells for quick lookup
  const cellMap = useMemo(() => {
    const map = new Map<string, Cell>();
    cells.forEach((cell: any) => {
      map.set(`${cell.row}-${cell.col}`, cell);
    });
    return map;
  }, [cells]);

  const handleStart = async () => {
    if (!currentSpreadsheetId) {
      console.error("No spreadsheet ID available");
      return;
    }
    setIsProcessing(true);
    try {
      await startProcessing({
        spreadsheetId: currentSpreadsheetId,
        rows,
        headers,
      });
    } catch (error) {
      console.error("Error starting processing:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadExcel = () => {
    // Prepare data for Excel export
    const data: any[][] = [];

    // Add headers row
    data.push(headers);

    // Add data rows
    rows.forEach((row) => {
      const rowData: any[] = [];
      rowData.push(row.entityName); // First column is entity name

      // Add cell values for each column (starting from column 1, since 0 is entity name)
      for (let colIndex = 1; colIndex < headers.length; colIndex++) {
        const cell = cellMap.get(`${row.rowIndex}-${colIndex}`);
        rowData.push(cell?.value || "");
      }

      data.push(rowData);
    });

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(data);

    // Set column widths
    const colWidths = headers.map(() => ({ wch: 20 }));
    ws["!cols"] = colWidths;

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

    // Generate filename with spreadsheet name
    const filename = `${spreadsheetName || "spreadsheet"}.xlsx`;

    // Write file and trigger download
    XLSX.writeFile(wb, filename);
  };

  const handleImportFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) return;

        let workbook: XLSX.WorkBook;

        // Check if it's a CSV or Excel file
        if (file.name.endsWith(".csv")) {
          workbook = XLSX.read(data, { type: "binary" });
        } else {
          workbook = XLSX.read(data, { type: "binary" });
        }

        // Get the first worksheet
        const worksheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[worksheetName];

        // Convert to JSON array of arrays
        const jsonData: any[][] = XLSX.utils.sheet_to_json(worksheet, {
          header: 1,
          defval: "",
        });

        if (jsonData.length === 0) {
          alert("The file appears to be empty");
          return;
        }

        // First row is headers, rest are data rows
        const importedHeaders = jsonData[0] || [];
        const importedRows = jsonData.slice(1);

        // Convert imported data to our format
        const newHeaders =
          importedHeaders.length > 0
            ? importedHeaders.map((h: any) => String(h || ""))
            : [""];

        const newRows = importedRows.map((row: any[], index: number) => ({
          rowIndex: index,
          entityName: String(row[0] || ""),
        }));

        // If no rows were imported, add at least one empty row
        const finalRows =
          newRows.length > 0 ? newRows : [{ rowIndex: 0, entityName: "" }];

        // Set the headers and rows
        setHeaders(newHeaders);
        setRows(finalRows);

        // Initialize column widths
        const defaultWidths = new Array(newHeaders.length).fill(200);
        setColumnWidths(defaultWidths);

        // Clear the file input
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

        alert(
          `Successfully imported ${finalRows.length} row(s) and ${newHeaders.length} column(s)`
        );
      } catch (error) {
        console.error("Error parsing file:", error);
        alert(
          "Error parsing file. Please make sure it's a valid Excel or CSV file."
        );
      }
    };

    reader.readAsBinaryString(file);
  };

  const getCellValue = (rowIndex: number, colIndex: number): string => {
    if (colIndex === 0) {
      return rows.find((r) => r.rowIndex === rowIndex)?.entityName || "";
    }
    const cell = cellMap.get(`${rowIndex}-${colIndex}`);
    return cell?.value || "";
  };

  const getCellStatus = (
    rowIndex: number,
    colIndex: number
  ): Cell["status"] | null => {
    if (colIndex === 0) return null;
    const cell = cellMap.get(`${rowIndex}-${colIndex}`);
    return cell?.status || null;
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

  const handleColumnDragStart = (e: React.DragEvent, colIndex: number) => {
    setDraggedColumnIndex(colIndex);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData(
      "text/html",
      (e.currentTarget as HTMLElement).outerHTML
    );
    (e.currentTarget as HTMLElement).style.opacity = "0.5";
  };

  const handleColumnDragEnd = (e: React.DragEvent) => {
    (e.currentTarget as HTMLElement).style.opacity = "";
    setDraggedColumnIndex(null);
    setDragOverColumnIndex(null);
  };

  const handleColumnDragOver = (e: React.DragEvent, colIndex: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverColumnIndex(colIndex);
  };

  const handleColumnDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedColumnIndex === null || draggedColumnIndex === dropIndex) {
      setDraggedColumnIndex(null);
      setDragOverColumnIndex(null);
      return;
    }

    const newHeaders = [...headers];
    const [draggedHeader] = newHeaders.splice(draggedColumnIndex, 1);
    newHeaders.splice(dropIndex, 0, draggedHeader);
    setHeaders(newHeaders);

    // Move column width as well
    const newWidths = [...columnWidths];
    const [draggedWidth] = newWidths.splice(draggedColumnIndex, 1);
    newWidths.splice(dropIndex, 0, draggedWidth);
    setColumnWidths(newWidths);

    setDraggedColumnIndex(null);
    setDragOverColumnIndex(null);
  };

  const handleResizeStart = (e: React.MouseEvent, colIndex: number) => {
    e.preventDefault();
    e.stopPropagation();
    setResizingColumn(colIndex);
    setResizeStartX(e.clientX);
    setResizeStartWidth(columnWidths[colIndex] || 200);
  };

  useEffect(() => {
    const handleResize = (e: MouseEvent) => {
      if (resizingColumn === null) return;

      const diff = e.clientX - resizeStartX;
      const newWidth = Math.max(100, resizeStartWidth + diff); // Minimum width of 100px

      const newWidths = [...columnWidths];
      newWidths[resizingColumn] = newWidth;
      setColumnWidths(newWidths);
    };

    const handleResizeEnd = () => {
      setResizingColumn(null);
    };

    if (resizingColumn !== null) {
      document.addEventListener("mousemove", handleResize);
      document.addEventListener("mouseup", handleResizeEnd);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";

      return () => {
        document.removeEventListener("mousemove", handleResize);
        document.removeEventListener("mouseup", handleResizeEnd);
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      };
    }
  }, [resizingColumn, resizeStartX, resizeStartWidth, columnWidths]);

  const handleRowDragStart = (e: React.DragEvent, rowIndex: number) => {
    setDraggedRowIndex(rowIndex);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData(
      "text/html",
      (e.currentTarget as HTMLElement).outerHTML
    );
    (e.currentTarget as HTMLElement).style.opacity = "0.5";
  };

  const handleRowDragEnd = (e: React.DragEvent) => {
    (e.currentTarget as HTMLElement).style.opacity = "";
    setDraggedRowIndex(null);
    setDragOverRowIndex(null);
  };

  const handleRowDragOver = (e: React.DragEvent, rowIndex: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverRowIndex(rowIndex);
  };

  const handleRowDrop = (e: React.DragEvent, dropRowIndex: number) => {
    e.preventDefault();
    const draggedRow = rows.find((r) => r.rowIndex === draggedRowIndex);
    if (
      !draggedRow ||
      draggedRowIndex === null ||
      draggedRow.rowIndex === dropRowIndex
    ) {
      setDraggedRowIndex(null);
      setDragOverRowIndex(null);
      return;
    }

    const newRows = rows.filter((r) => r.rowIndex !== draggedRow.rowIndex);
    const dropIndex = newRows.findIndex((r) => r.rowIndex === dropRowIndex);
    newRows.splice(dropIndex, 0, draggedRow);
    setRows(newRows);

    setDraggedRowIndex(null);
    setDragOverRowIndex(null);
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

  const getStatusBadge = (status: Cell["status"] | null) => {
    if (!status) return null;

    switch (status) {
      case "pending":
        return (
          <Badge
            variant="outline"
            className="bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-400 dark:border-yellow-800"
          >
            Pending
          </Badge>
        );
      case "processing":
        return (
          <Badge
            variant="outline"
            className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-400 dark:border-blue-800"
          >
            <Spinner className="mr-1 size-3" />
            Processing
          </Badge>
        );
      case "completed":
        return (
          <Badge
            variant="outline"
            className="bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-400 dark:border-green-800"
          >
            <CheckCircle2 className="mr-1 size-3" />
            Completed
          </Badge>
        );
      case "error":
        return (
          <Badge variant="destructive" className="gap-1">
            <AlertCircle className="size-3" />
            Error
          </Badge>
        );
    }
  };

  const getCellClassName = (status: Cell["status"] | null) => {
    switch (status) {
      case "pending":
        return "bg-yellow-50/50 dark:bg-yellow-950/20";
      case "processing":
        return "bg-blue-50/50 dark:bg-blue-950/20";
      case "completed":
        return "bg-green-50/30 dark:bg-green-950/10";
      case "error":
        return "bg-red-50/50 dark:bg-red-950/20";
      default:
        return "";
    }
  };

  return (
    <SidebarInset className="overflow-hidden min-h-0 h-svh">
      <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-10!" />
        <div className="flex-1">
          <Input
            value={spreadsheetName}
            onChange={(e) => setSpreadsheetName(e.target.value)}
            className="text-xl! font-bold h-auto border-none bg-transparent shadow-none focus-visible:ring-0"
            placeholder="Untitled Spreadsheet"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={addColumn}
            variant="outline"
            size="sm"
            title="Add Column"
          >
            <Plus className="size-4" />
            Add Column
          </Button>
          <Button onClick={addRow} variant="outline" size="sm" title="Add Row">
            <Plus className="size-4" />
            Add Row
          </Button>
          <Button
            onClick={() => fileInputRef.current?.click()}
            variant="outline"
            size="sm"
            title="Import Excel or CSV"
          >
            <Upload className="size-4" />
            Import
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleImportFile}
            style={{ display: "none" }}
          />
          <Button
            onClick={handleDownloadExcel}
            variant="outline"
            size="sm"
            title="Download as Excel"
          >
            <Download className="size-4" />
            Download Excel
          </Button>
          <Button
            onClick={handleStart}
            disabled={isProcessing || rows.length === 0}
            size="sm"
          >
            {isProcessing ? (
              <>
                <Spinner className="size-4" />
                Processing...
              </>
            ) : (
              "Start AI Processing"
            )}
          </Button>
        </div>
      </header>
      <div className="flex-1 flex flex-col overflow-hidden p-6 min-h-0">
        <div className="flex-1 overflow-auto border rounded-lg min-h-0">
          <div className="inline-block min-w-full">
            <Table
              className="border-collapse rounded-lg"
              style={{ width: "max-content", minWidth: "100%" }}
            >
              <TableHeader>
                <TableRow className="border-b group">
                  {headers.map((header, colIndex) => (
                    <TableHead
                      key={colIndex}
                      draggable
                      onDragStart={(e) => handleColumnDragStart(e, colIndex)}
                      onDragEnd={handleColumnDragEnd}
                      onDragOver={(e) => handleColumnDragOver(e, colIndex)}
                      onDrop={(e) => handleColumnDrop(e, colIndex)}
                      style={{
                        width: columnWidths[colIndex] || 200,
                        minWidth: columnWidths[colIndex] || 200,
                        maxWidth: columnWidths[colIndex] || 200,
                      }}
                      className={cn(
                        "border-r border-b bg-muted/50 group/header cursor-move relative",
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
                          onChange={(e) =>
                            updateHeader(colIndex, e.target.value)
                          }
                          className="h-8 font-semibold border-none bg-transparent shadow-none focus-visible:ring-0 flex-1"
                          placeholder="Header"
                          onDragStart={(e) => e.stopPropagation()}
                        />
                        {headers.length > 1 && (
                          <Button
                            onClick={() => deleteColumn(colIndex)}
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 opacity-0 group-hover/header:opacity-100 hover:bg-destructive/10 hover:text-destructive transition-opacity"
                            title="Delete Column"
                          >
                            <X className="size-3" />
                          </Button>
                        )}
                      </div>
                      {/* Resize handle */}
                      <div
                        onMouseDown={(e) => handleResizeStart(e, colIndex)}
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 opacity-0 group-hover/header:opacity-100 transition-opacity z-10"
                      />
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow
                    key={row.rowIndex}
                    draggable
                    onDragStart={(e) => handleRowDragStart(e, row.rowIndex)}
                    onDragEnd={handleRowDragEnd}
                    onDragOver={(e) => handleRowDragOver(e, row.rowIndex)}
                    onDrop={(e) => handleRowDrop(e, row.rowIndex)}
                    className={cn(
                      "border-b group cursor-move",
                      draggedRowIndex === row.rowIndex && "opacity-50",
                      dragOverRowIndex === row.rowIndex &&
                        draggedRowIndex !== row.rowIndex &&
                        "border-t-2 border-t-blue-500"
                    )}
                  >
                    {headers.map((_, colIndex) => {
                      const value = getCellValue(row.rowIndex, colIndex);
                      const status = getCellStatus(row.rowIndex, colIndex);
                      const isEditable = colIndex === 0;
                      return (
                        <TableCell
                          key={colIndex}
                          className={cn(
                            isEditable ? "" : getCellClassName(status),
                            "py-3 border-r whitespace-normal wrap-break-word"
                          )}
                          style={{
                            width: columnWidths[colIndex] || 200,
                            minWidth: columnWidths[colIndex] || 200,
                            maxWidth: columnWidths[colIndex] || 200,
                            wordBreak: "break-word",
                            overflowWrap: "break-word",
                          }}
                          onDragStart={(e) => {
                            if (!isEditable) e.stopPropagation();
                          }}
                        >
                          {isEditable ? (
                            <div className="flex items-center gap-1">
                              <GripVertical className="size-4 text-muted-foreground opacity-50 group-hover:opacity-100" />
                              <Input
                                value={value}
                                onChange={(e) =>
                                  updateEntityName(row.rowIndex, e.target.value)
                                }
                                placeholder="Entity name"
                                className="border-none bg-transparent shadow-none focus-visible:ring-1 h-8 flex-1"
                                onDragStart={(e) => e.stopPropagation()}
                              />
                              {rows.length > 1 && (
                                <Button
                                  onClick={() => deleteRow(row.rowIndex)}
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
                                <Response>{value}</Response>
                              </div>
                            </div>
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </SidebarInset>
  );
}
