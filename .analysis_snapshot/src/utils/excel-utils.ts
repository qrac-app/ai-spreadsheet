import * as XLSX from "xlsx";
import type { SpreadsheetRow } from "@/components/spreadsheet/types";
import type { Cell } from "@/components/spreadsheet/types";

export const exportToExcel = (
  headers: string[],
  rows: SpreadsheetRow[],
  cellMap: Map<string, Cell>,
  spreadsheetName: string
) => {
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

export interface ImportResult {
  headers: string[];
  rows: SpreadsheetRow[];
}

export const importFromFile = (
  file: File,
  callback: (result: ImportResult) => void,
  onError: (error: string) => void
) => {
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
        onError("The file appears to be empty");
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

      callback({
        headers: newHeaders,
        rows: finalRows,
      });
    } catch (error) {
      console.error("Error parsing file:", error);
      onError(
        "Error parsing file. Please make sure it's a valid Excel or CSV file."
      );
    }
  };

  reader.readAsBinaryString(file);
};
