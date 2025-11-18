export interface Cell {
  row: number;
  col: number;
  value: string;
  status: "pending" | "processing" | "completed" | "error";
  error?: string;
  justification?: string;
  sources?: string[];
}

export interface SpreadsheetProps {
  spreadsheetId: string;
}

export interface SpreadsheetRow {
  rowIndex: number;
  entityName: string;
}
