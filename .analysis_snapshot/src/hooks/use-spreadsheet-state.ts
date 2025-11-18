import { useState, useEffect, useRef, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import { useNavigate } from "@tanstack/react-router";
import type { SpreadsheetRow } from "@/components/spreadsheet/types";
import type { Cell } from "@/components/spreadsheet/types";

interface UseSpreadsheetStateProps {
  spreadsheetId: Id<"spreadsheets">;
}

export const useSpreadsheetState = ({
  spreadsheetId,
}: UseSpreadsheetStateProps) => {
  const navigate = useNavigate();
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<SpreadsheetRow[]>([]);
  const [spreadsheetName, setSpreadsheetName] = useState<string>("");
  const [isInitialized, setIsInitialized] = useState(false);
  const [columnWidths, setColumnWidths] = useState<number[]>([]);
  const [columnPrompts, setColumnPrompts] = useState<(string | undefined)[]>([]);
  const [columnTools, setColumnTools] = useState<(string[] | undefined)[]>([]);

  const cells =
    useQuery(api.cells.getAll, spreadsheetId ? { spreadsheetId } : "skip") ||
    [];
  const currentSpreadsheet = useQuery(
    api.spreadsheetState.get,
    spreadsheetId ? { id: spreadsheetId } : "skip"
  );
  const updateSpreadsheet = useMutation(api.spreadsheetState.update);

  // Track if we're in the middle of loading to avoid saving during load
  const isLoadingRef = useRef(false);
  const lastSavedStateRef = useRef<{
    headers: string[];
    rows: SpreadsheetRow[];
  } | null>(null);
  const isSavingRef = useRef(false);
  const lastLoadedSpreadsheetIdRef = useRef<Id<"spreadsheets"> | null>(null);

  // Create a map of cells for quick lookup
  const cellMap = useMemo(() => {
    const map = new Map<string, Cell>();
    cells.forEach((cell: any) => {
      map.set(`${cell.row}-${cell.col}`, cell);
    });
    return map;
  }, [cells]);

  // Load current spreadsheet data (only when switching spreadsheets or initial load)
  useEffect(() => {
    if (!spreadsheetId || currentSpreadsheet === undefined) {
      return;
    }

    if (currentSpreadsheet === null) {
      // Spreadsheet was deleted, navigate to home
      navigate({ to: "/" });
      return;
    }

    // Only load if this is a different spreadsheet or initial load
    const isNewSpreadsheet =
      lastLoadedSpreadsheetIdRef.current !== spreadsheetId;

    if (isNewSpreadsheet) {
      isLoadingRef.current = true;
      setSpreadsheetName(currentSpreadsheet.name);

      if (
        currentSpreadsheet.headers.length > 0 &&
        currentSpreadsheet.rows.length > 0
      ) {
        setHeaders(currentSpreadsheet.headers);
        setRows(currentSpreadsheet.rows);
        // Load column prompts if available
        if (currentSpreadsheet.columnPrompts) {
          // Convert null to undefined for state
          const prompts = currentSpreadsheet.columnPrompts.map((p) => p ?? undefined);
          setColumnPrompts(prompts);
        } else {
          // Initialize empty prompts array
          setColumnPrompts(new Array(currentSpreadsheet.headers.length).fill(undefined));
        }
        // Load column tools if available, default to web-search for each column
        if (currentSpreadsheet.columnTools) {
          // Ensure each column has at least web-search as default if empty, and convert null to undefined
          const toolsWithDefaults = currentSpreadsheet.columnTools.map((tools) =>
            tools && tools.length > 0 ? tools : ["web-search"]
          );
          setColumnTools(toolsWithDefaults);
        } else {
          // Initialize with web-search as default for all columns
          setColumnTools(new Array(currentSpreadsheet.headers.length).fill(["web-search"]));
        }
        // Initialize column widths if not set (default 200px)
        if (columnWidths.length !== currentSpreadsheet.headers.length) {
          const defaultWidths = new Array(
            currentSpreadsheet.headers.length
          ).fill(200);
          setColumnWidths(defaultWidths);
        }
      } else {
        setHeaders(["Column 1", "Column 2", "Column 3", "Column 4"]);
        setRows([
          { rowIndex: 0, entityName: "" },
          { rowIndex: 1, entityName: "" },
          { rowIndex: 2, entityName: "" },
          { rowIndex: 3, entityName: "" },
        ]);
        setColumnWidths([200, 200, 200, 200]);
        setColumnPrompts([undefined, undefined, undefined, undefined]);
        setColumnTools([["web-search"], ["web-search"], ["web-search"], ["web-search"]]);
      }

      lastSavedStateRef.current = {
        headers: currentSpreadsheet.headers,
        rows: currentSpreadsheet.rows,
      };
      lastLoadedSpreadsheetIdRef.current = spreadsheetId;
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
  }, [currentSpreadsheet, spreadsheetId, navigate, columnWidths.length]);

  // Save state to database whenever headers or rows change (but not during initial load)
  useEffect(() => {
    if (!isInitialized || isLoadingRef.current || !spreadsheetId) {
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
          id: spreadsheetId,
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
  }, [headers, rows, isInitialized, spreadsheetId, updateSpreadsheet]);

  // Save spreadsheet name when it changes
  useEffect(() => {
    if (!isInitialized || !spreadsheetId || isLoadingRef.current) {
      return;
    }

    const timeoutId = setTimeout(() => {
      if (spreadsheetName && currentSpreadsheet?.name !== spreadsheetName) {
        updateSpreadsheet({
          id: spreadsheetId,
          name: spreadsheetName,
        }).catch((error) => {
          console.error("Error updating spreadsheet name:", error);
        });
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [
    spreadsheetName,
    spreadsheetId,
    currentSpreadsheet,
    isInitialized,
    updateSpreadsheet,
  ]);

  // Save column prompts when they change
  useEffect(() => {
    if (!isInitialized || isLoadingRef.current || !spreadsheetId) {
      return;
    }

    const timeoutId = setTimeout(() => {
      // Convert undefined to null for database
      const promptsForDb = columnPrompts.map((p) => p ?? null);
      updateSpreadsheet({
        id: spreadsheetId,
        columnPrompts: promptsForDb,
      }).catch((error) => {
        console.error("Error updating column prompts:", error);
      });
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [columnPrompts, spreadsheetId, isInitialized, updateSpreadsheet]);

  // Save column tools when they change
  useEffect(() => {
    if (!isInitialized || isLoadingRef.current || !spreadsheetId) {
      return;
    }

    const timeoutId = setTimeout(() => {
      // Convert undefined to null for database
      const toolsForDb = columnTools.map((t) => t ?? null);
      updateSpreadsheet({
        id: spreadsheetId,
        columnTools: toolsForDb,
      }).catch((error) => {
        console.error("Error updating column tools:", error);
      });
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [columnTools, spreadsheetId, isInitialized, updateSpreadsheet]);

  const updateColumnPrompt = (colIndex: number, prompt: string) => {
    const newPrompts = [...columnPrompts];
    // Ensure array is long enough
    while (newPrompts.length <= colIndex) {
      newPrompts.push(undefined);
    }
    newPrompts[colIndex] = prompt || undefined;
    setColumnPrompts(newPrompts);
  };

  const updateColumnTools = (colIndex: number, tools: string[]) => {
    const newTools = [...columnTools];
    // Ensure array is long enough
    while (newTools.length <= colIndex) {
      newTools.push(undefined);
    }
    // If tools array is empty, default to web-search
    newTools[colIndex] = tools.length > 0 ? tools : ["web-search"];
    setColumnTools(newTools);
  };

  return {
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
    isInitialized,
  };
};
