import { ActionCtx, action } from "./_generated/server";
import { v } from "convex/values";
import { autumn } from "./autumn";
import { api } from "./_generated/api";

// Feature ID for AI operations - configure this in your Autumn dashboard
const AI_CREDITS_FEATURE_ID = "ai_credits";

/**
 * Check if user has enough credits for an operation.
 * NOTE: This helper uses Autumn's HTTP APIs under the hood, so it must
 * only be called from actions (including internal actions), never from
 * queries or mutations.
 *
 * Returns { allowed: boolean, remaining: number | null }
 */
export async function checkCredits(
	ctx: ActionCtx,
	requiredCredits: number = 1
): Promise<{ allowed: boolean; remaining: number | null; error?: string }> {
	try {
		const { data, error } = await autumn.check(ctx, {
			featureId: AI_CREDITS_FEATURE_ID,
		});

		if (error) {
			console.error("Error checking credits:", error);
			return { allowed: false, remaining: null, error: error.message };
		}

		if (!data || !data.allowed) {
			return { allowed: false, remaining: null };
		}

		// CheckResult only has 'allowed' property, so we can't check remaining credits
		// If allowed is true, we assume sufficient credits
		const allowed = data.allowed;

		return { allowed, remaining: null };
	} catch (error) {
		console.error("Unexpected error checking credits:", error);
		return {
			allowed: false,
			remaining: null,
			error:
				error instanceof Error ? error.message : "Unknown error",
		};
	}
}

/**
 * Track credit usage after an operation
 */
export async function trackCredits(
	ctx: ActionCtx,
	creditsUsed: number = 1
): Promise<{ success: boolean; error?: string }> {
	try {
		const { error } = await autumn.track(ctx, {
			featureId: AI_CREDITS_FEATURE_ID,
			value: creditsUsed,
		});

		if (error) {
			console.error("Error tracking credits:", error);
			return { success: false, error: error.message };
		}

		return { success: true };
	} catch (error) {
		console.error("Unexpected error tracking credits:", error);
		return {
			success: false,
			error: error instanceof Error ? error.message : "Unknown error",
		};
	}
}

/**
 * Action to get usage details (for use in actions or frontend)
 */
export const getUsageAction = action({
	args: {},
	handler: async (ctx): Promise<{
		remaining: number | null;
		total: number | null;
		used: number | null;
		error?: string;
	}> => {
		try {
			// Get user identity for logging
			const identity = await ctx.auth.getUserIdentity();
			// Use check API to get feature information including balance
			// The check API returns access data which should include feature details
			const checkResult = await autumn.check(ctx, {
				featureId: AI_CREDITS_FEATURE_ID,
			});

			if (checkResult.error) {
				console.error("[getUsageAction] Error from check API:", checkResult.error);
				return {
					remaining: null,
					total: null,
					used: null,
					error: checkResult.error.message,
				};
			}

			const checkData = checkResult.data;
			
			let remaining: number | null = null;
			let total: number | null = null;
			let used: number | null = null;

			// The check API data contains all the credit information we need
			if (checkData) {
				// Extract credit information from check result
				remaining = checkData?.balance ?? null;
				total = checkData?.included_usage ?? null;
				used = checkData?.usage ?? null;
			}
			
			const result = {
				remaining,
				total,
				used,
			};

			return result;
		} catch (error) {
			console.error("[getUsageAction] Unexpected error:", {
				error: error instanceof Error ? {
					message: error.message,
					stack: error.stack,
					name: error.name,
				} : error,
				fullError: error,
			});
			return {
				remaining: null,
				total: null,
				used: null,
				error: error instanceof Error ? error.message : "Unknown error",
			};
		}
	},
});

/**
 * Get current credit balance (Action version)
 * Note: Queries can't use fetch(), so this must be an action
 * This calls getUsageAction internally to get the actual credit balance
 */
export const getCreditBalance = action({
	args: {},
	handler: async (ctx): Promise<{
		remaining: number | null;
		total: number | null;
		used: number | null;
		error?: string;
	}> => {
		try {
			// Use the existing getUsageAction to get credit balance
			const result = await ctx.runAction(api.credits.getUsageAction, {});
			return result;
		} catch (error) {
			console.error("[getCreditBalance] Error calling getUsageAction:", {
				error: error instanceof Error ? {
					message: error.message,
					stack: error.stack,
					name: error.name,
				} : error,
				fullError: error,
			});
			throw error;
		}
	},
});

/**
 * Check if user can perform an operation (frontend-friendly)
 * Note: Must be an action because checkCredits uses fetch() internally
 */
export const canPerformOperation = action({
	args: {
		requiredCredits: v.optional(v.number()),
	},
	handler: async (ctx, args) => {
		const result = await checkCredits(
			ctx,
			args.requiredCredits ?? 1
		);
		return result;
	},
});

