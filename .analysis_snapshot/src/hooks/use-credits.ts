import { useAction } from "convex/react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../convex/_generated/api";
import { useCustomer, CheckoutDialog } from "autumn-js/react";

export function useCredits() {
  const getCreditBalance = useAction(api.credits.getCreditBalance);
  const { customer, checkout } = useCustomer();

  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["credits", "balance"],
    queryFn: () => getCreditBalance(),
  });

  const remaining = data?.remaining ?? null;
  const total = data?.total ?? null;
  const used = data?.used ?? null;
  const hasCredits = remaining !== null && remaining > 0;

  const upgrade = () => {
    checkout({
      productId: "pro", // Change this to your product ID in Autumn dashboard
      dialog: CheckoutDialog,
    });
  };

  return {
    remaining,
    total,
    used,
    hasCredits,
    isLoading,
    // Surface backend or query errors if needed by callers
    error: data?.error ?? (isError ? (error as Error | undefined)?.message : undefined),
    customer,
    upgrade,
  };
}

