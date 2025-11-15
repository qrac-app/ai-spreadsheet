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
  const [columnDependencies, setColumnDependencies] = useState<number[][]>([]);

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
    columnDependencies: number[][];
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
        // Initialize column dependencies if not set
        if (currentSpreadsheet.columnDependencies) {
          setColumnDependencies(currentSpreadsheet.columnDependencies);
        } else {
          setColumnDependencies(new Array(currentSpreadsheet.headers.length).fill(null).map(() => []));
        }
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
        setColumnDependencies([[], [], [], []]);
      }

      lastSavedStateRef.current = {
        headers: currentSpreadsheet.headers,
        rows: currentSpreadsheet.rows,
        columnDependencies: currentSpreadsheet.columnDependencies || [],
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
        columnDependencies: currentSpreadsheet.columnDependencies || [],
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
    const currentState = { headers, rows, columnDependencies };
    if (lastSavedStateRef.current) {
      const headersMatch =
        JSON.stringify(currentState.headers) ===
        JSON.stringify(lastSavedStateRef.current.headers);
      const rowsMatch =
        JSON.stringify(currentState.rows) ===
        JSON.stringify(lastSavedStateRef.current.rows);
      const dependenciesMatch =
        JSON.stringify(currentState.columnDependencies) ===
        JSON.stringify(lastSavedStateRef.current.columnDependencies);

      if (headersMatch && rowsMatch && dependenciesMatch) {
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
          columnDependencies,
        })
          .then(() => {
            lastSavedStateRef.current = { headers, rows, columnDependencies };
          })
          .catch((error) => {
            console.error("Error saving spreadsheet state:", error);
            isSavingRef.current = false;
          });
      }
    }, 500); // Increased debounce to 500ms to reduce save frequency

    return () => clearTimeout(timeoutId);
  }, [headers, rows, columnDependencies, isInitialized, spreadsheetId, updateSpreadsheet]);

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

  return {
    headers,
    setHeaders,
    rows,
    setRows,
    spreadsheetName,
    setSpreadsheetName,
    columnWidths,
    setColumnWidths,
    columnDependencies,
    setColumnDependencies,
    cellMap,
    isInitialized,
  };
};
