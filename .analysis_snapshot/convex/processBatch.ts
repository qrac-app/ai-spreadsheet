import { action, mutation } from "./_generated/server";
import { api } from "./_generated/api";
import { v } from "convex/values";

// Action to create jobs for all empty cells and process them in batches
export const startProcessing = action({
  args: {
    spreadsheetId: v.id("spreadsheets"),
    rows: v.array(
      v.object({
        rowIndex: v.number(),
        entityName: v.string(),
      })
    ),
    headers: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }
    
    // Verify the user owns this spreadsheet
    const spreadsheet = await ctx.runQuery(api.spreadsheetState.get, { id: args.spreadsheetId });
    if (!spreadsheet) {
      throw new Error("Spreadsheet not found");
    }
    if (spreadsheet.userId !== identity.subject) {
      throw new Error("Unauthorized: You don't have access to this spreadsheet");
    }
    
    const BATCH_SIZE = 5; // Process 5 jobs at a time
    const jobs: any[] = [];

    // Create jobs for all cells that need to be filled
    for (const row of args.rows) {
      // Skip rows with empty entity names
      if (!row.entityName || row.entityName.trim() === "") {
        continue;
      }

      for (let colIndex = 1; colIndex < args.headers.length; colIndex++) {
        const property = args.headers[colIndex];
        // Get custom prompt for this column if available
        const customPrompt = spreadsheet.columnPrompts?.[colIndex] || undefined;

        // Check if cell already exists and has a value
        const existingCell = await ctx.runQuery(api.cells.get, {
          spreadsheetId: args.spreadsheetId,
          row: row.rowIndex,
          col: colIndex,
        });

        // Only create job if cell is empty
        if (!existingCell || !existingCell.value) {
          const jobId = await ctx.runMutation(api.jobs.create, {
            spreadsheetId: args.spreadsheetId,
            row: row.rowIndex,
            col: colIndex,
            entityName: row.entityName,
            property: property,
            customPrompt: customPrompt,
          });

          // Mark cell as pending
          await ctx.runMutation(api.cells.updateStatus, {
            spreadsheetId: args.spreadsheetId,
            row: row.rowIndex,
            col: colIndex,
            status: "pending",
          });

          jobs.push({ jobId, row: row.rowIndex, col: colIndex });
        }
      }
    }

    // Process jobs in a queue - maintain 5 concurrent jobs
    // As soon as one finishes, start the next one
    if (jobs.length === 0) {
      return { jobsCreated: 0 };
    }

    let jobIndex = 0;
    const activePromises = new Set<Promise<void>>();

    // Helper function to process a job
    const processJob = async (job: any): Promise<void> => {
      try {
        await ctx.runAction(api.jobs.processJob, { jobId: job.jobId });
      } catch (error) {
        console.error(`Error processing job ${job.jobId}:`, error);
      }
    };

    // Process jobs with queue: maintain BATCH_SIZE concurrent jobs
    while (jobIndex < jobs.length || activePromises.size > 0) {
      // Start new jobs until we reach BATCH_SIZE concurrent jobs
      while (activePromises.size < BATCH_SIZE && jobIndex < jobs.length) {
        const job = jobs[jobIndex++];
        const promise = processJob(job).finally(() => {
          activePromises.delete(promise);
        });
        activePromises.add(promise);
      }

      // Wait for at least one job to complete before starting the next
      if (activePromises.size > 0) {
        await Promise.race(Array.from(activePromises));
      }
    }

    return { jobsCreated: jobs.length };
  },
});

