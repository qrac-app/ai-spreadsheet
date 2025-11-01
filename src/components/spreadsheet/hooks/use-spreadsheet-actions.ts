import { useAction } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import type { SpreadsheetRow } from "../types";

interface UseSpreadsheetActionsProps {
  spreadsheetId: Id<"spreadsheets">;
  headers: string[];
  rows: SpreadsheetRow[];
}

export const useSpreadsheetActions = ({
  spreadsheetId,
  headers,
  rows,
}: UseSpreadsheetActionsProps) => {
  const startProcessing = useAction(api.processBatch.startProcessing);

  const handleStart = async () => {
    if (!spreadsheetId) {
      console.error("No spreadsheet ID available");
      return;
    }
    try {
      await startProcessing({
        spreadsheetId,
        rows,
        headers,
      });
    } catch (error) {
      console.error("Error starting processing:", error);
      throw error;
    }
  };

  return { handleStart };
};
