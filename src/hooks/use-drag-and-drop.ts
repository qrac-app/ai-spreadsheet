import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import type { SpreadsheetRow } from "@/components/spreadsheet/types";

export const useDragAndDrop = (
  spreadsheetId: Id<"spreadsheets">,
  headers: string[],
  rows: SpreadsheetRow[],
  setHeaders: (headers: string[]) => void,
  setRows: (rows: SpreadsheetRow[]) => void,
  columnWidths: number[],
  setColumnWidths: (widths: number[] | ((prev: number[]) => number[])) => void,
  columnDependencies: number[][],
  setColumnDependencies: (deps: number[][]) => void
) => {
  const reorderColumns = useMutation(
    api.cells.reorderColumns
  ).withOptimisticUpdate((localStore, args) => {
    const { oldIndices, newIndices } = args;

    // Get the current cells from the query
    const cells = localStore.getQuery(api.cells.getAll, {
      spreadsheetId,
    });

    if (cells === undefined) return;

    // Create a mapping of old column index to new column index
    const columnMapping: Record<number, number> = {};
    for (let i = 0; i < oldIndices.length; i++) {
      columnMapping[oldIndices[i]] = newIndices[i];
    }

    // Update cells with their new column indices
    const updatedCells = cells.map((cell) => {
      const newColIndex = columnMapping[cell.col];
      if (newColIndex !== undefined && newColIndex !== cell.col) {
        return { ...cell, col: newColIndex };
      }
      return cell;
    });

    // Update the query with the reordered cells
    localStore.setQuery(api.cells.getAll, { spreadsheetId }, updatedCells);
  });
  const [draggedColumnIndex, setDraggedColumnIndex] = useState<number | null>(
    null
  );
  const [draggedRowIndex, setDraggedRowIndex] = useState<number | null>(null);
  const [dragOverColumnIndex, setDragOverColumnIndex] = useState<number | null>(
    null
  );
  const [dragOverRowIndex, setDragOverRowIndex] = useState<number | null>(null);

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

  const handleColumnDrop = async (e: React.DragEvent, dropIndex: number) => {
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

    // Move column dependencies as well
    const newDependencies = [...columnDependencies];
    const [draggedDeps] = newDependencies.splice(draggedColumnIndex, 1);
    newDependencies.splice(dropIndex, 0, draggedDeps);
    
    // Update dependency references to reflect new column positions
    const columnMapping: Record<number, number> = {};
    for (let i = 0; i < headers.length; i++) {
      if (i === draggedColumnIndex) {
        columnMapping[i] = dropIndex;
      } else if (draggedColumnIndex < dropIndex) {
        // Column dragged right
        if (i > draggedColumnIndex && i <= dropIndex) {
          columnMapping[i] = i - 1;
        } else {
          columnMapping[i] = i;
        }
      } else {
        // Column dragged left
        if (i >= dropIndex && i < draggedColumnIndex) {
          columnMapping[i] = i + 1;
        } else {
          columnMapping[i] = i;
        }
      }
    }
    
    // Update all dependency arrays to use new column indices
    const updatedDependencies = newDependencies.map((deps) =>
      deps.map((dep) => columnMapping[dep] ?? dep)
    );
    setColumnDependencies(updatedDependencies);

    // Create mapping of old indices to new indices
    // Build the mapping by tracking which position each old index moves to
    const oldIndices = headers.map((_, idx) => idx);
    const newIndices: number[] = [];

    for (let oldIdx = 0; oldIdx < oldIndices.length; oldIdx++) {
      if (oldIdx === draggedColumnIndex) {
        // The dragged column goes to dropIndex
        newIndices.push(dropIndex);
      } else if (draggedColumnIndex < dropIndex) {
        // Column dragged right: all columns between dragged and drop shift left
        if (oldIdx > draggedColumnIndex && oldIdx <= dropIndex) {
          newIndices.push(oldIdx - 1);
        } else {
          newIndices.push(oldIdx);
        }
      } else {
        // Column dragged left: all columns between drop and dragged shift right
        if (oldIdx >= dropIndex && oldIdx < draggedColumnIndex) {
          newIndices.push(oldIdx + 1);
        } else {
          newIndices.push(oldIdx);
        }
      }
    }

    // Update cell column indices in the database
    try {
      await reorderColumns({
        spreadsheetId,
        oldIndices,
        newIndices,
      });
    } catch (error) {
      console.error("Error reordering columns:", error);
    }

    setDraggedColumnIndex(null);
    setDragOverColumnIndex(null);
  };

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

  return {
    draggedColumnIndex,
    draggedRowIndex,
    dragOverColumnIndex,
    dragOverRowIndex,
    handleColumnDragStart,
    handleColumnDragEnd,
    handleColumnDragOver,
    handleColumnDrop,
    handleRowDragStart,
    handleRowDragEnd,
    handleRowDragOver,
    handleRowDrop,
  };
};
