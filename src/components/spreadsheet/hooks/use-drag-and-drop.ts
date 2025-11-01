import { useState } from "react";
import type { SpreadsheetRow } from "../types";

export const useDragAndDrop = (
  headers: string[],
  rows: SpreadsheetRow[],
  setHeaders: (headers: string[]) => void,
  setRows: (rows: SpreadsheetRow[]) => void,
  columnWidths: number[],
  setColumnWidths: (widths: number[] | ((prev: number[]) => number[])) => void
) => {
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
