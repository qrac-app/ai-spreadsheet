export interface Cell {
  row: number;
  col: number;
  value: string;
  status: "pending" | "processing" | "completed" | "error";
  error?: string;
}

export interface SpreadsheetProps {
  spreadsheetId: string;
}

export interface SpreadsheetRow {
  rowIndex: number;
  entityName: string;
}
