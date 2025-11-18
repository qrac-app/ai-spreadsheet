import { useState, useEffect } from "react";

export const useColumnResize = (
  columnWidths: number[],
  setColumnWidths: (widths: number[] | ((prev: number[]) => number[])) => void
) => {
  const [resizingColumn, setResizingColumn] = useState<number | null>(null);
  const [resizeStartX, setResizeStartX] = useState<number>(0);
  const [resizeStartWidth, setResizeStartWidth] = useState<number>(0);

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
  }, [resizingColumn, resizeStartX, resizeStartWidth, columnWidths, setColumnWidths]);

  return { handleResizeStart };
};

