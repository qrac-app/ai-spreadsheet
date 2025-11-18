import { useAction } from "convex/react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import type { SpreadsheetRow } from "@/components/spreadsheet/types";
import { useCredits } from "./use-credits";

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
  const { hasCredits, remaining, isLoading: creditsLoading } = useCredits();
  const queryClient = useQueryClient();

  // Calculate how many cells need processing
  const cellsToProcess = rows.reduce((count, row) => {
    if (!row.entityName || row.entityName.trim() === "") return count;
    // Each row with entity name needs processing for each column (except first column)
    return count + (headers.length - 1);
  }, 0);

  const handleStart = async () => {
    if (!spreadsheetId) {
      console.error("No spreadsheet ID available");
      return;
    }

    // Check credits before starting
    if (creditsLoading) {
      throw new Error("Checking credits...");
    }

    if (!hasCredits) {
      throw new Error(
        "Insufficient credits. Please upgrade your plan to continue."
      );
    }

    if (remaining !== null && remaining < cellsToProcess) {
      throw new Error(
        `Insufficient credits. You need ${cellsToProcess} credits but only have ${remaining} remaining. Please upgrade your plan.`
      );
    }

    try {
      await startProcessing({
        spreadsheetId,
        rows,
        headers,
      });

      // Invalidate credit balance so TanStack Query refetches it
      queryClient.invalidateQueries({ queryKey: ["credits", "balance"] });
    } catch (error) {
      console.error("Error starting processing:", error);
      throw error;
    }
  };

  return { handleStart, hasCredits, cellsToProcess };
};
