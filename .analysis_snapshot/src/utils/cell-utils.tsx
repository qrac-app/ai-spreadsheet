import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { Cell } from "@/components/spreadsheet/types";
import type { SpreadsheetRow } from "@/components/spreadsheet/types";

export const getCellValue = (
  rowIndex: number,
  colIndex: number,
  rows: SpreadsheetRow[],
  cellMap: Map<string, Cell>
): string => {
  if (colIndex === 0) {
    return rows.find((r) => r.rowIndex === rowIndex)?.entityName || "";
  }
  const cell = cellMap.get(`${rowIndex}-${colIndex}`);
  return cell?.value || "";
};

export const getCellStatus = (
  rowIndex: number,
  colIndex: number,
  cellMap: Map<string, Cell>
): Cell["status"] | null => {
  if (colIndex === 0) return null;
  const cell = cellMap.get(`${rowIndex}-${colIndex}`);
  return cell?.status || null;
};

export const getStatusBadge = (status: Cell["status"] | null) => {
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

export const getCellClassName = (status: Cell["status"] | null) => {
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
