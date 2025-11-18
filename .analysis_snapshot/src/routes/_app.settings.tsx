import { createFileRoute } from "@tanstack/react-router";
import { useCustomer } from "autumn-js/react";
import { CreditBalance } from "@/components/credit-balance";
import { PricingSection } from "@/components/landing/pricing-section";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useCredits } from "@/hooks/use-credits";

export const Route = createFileRoute("/_app/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const {
    remaining,
    total,
    used,
    isLoading: isCreditsLoading,
    error,
    upgrade,
  } = useCredits();
  const { customer } = useCustomer();

  const isLoading = isCreditsLoading && !customer;

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Spinner className="size-6" />
          <div className="text-sm text-muted-foreground">
            Loading billing details...
          </div>
        </div>
      </div>
    );
  }

  const products = customer?.products ?? [];
  const activeProduct =
    products.find((p) => p?.status === "active") ?? products[0];

  const planName = activeProduct?.name ?? "Free plan";
  const billingEmail = customer?.email ?? "";

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-6 overflow-auto">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          View your plan, usage, and manage your billing.
        </p>
      </div>

      {error ? (
        <div className="rounded-md border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Current plan</CardTitle>
            <CardDescription>
              You&apos;re currently on the {planName}.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm font-medium text-muted-foreground">
                Billing email
              </div>
              <div className="text-sm">
                {billingEmail || "Not available from provider"}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-1 text-sm">
                <div className="font-medium">Credits</div>
                <div className="text-muted-foreground">
                  {total !== null
                    ? `${remaining ?? "—"} / ${total} credits remaining`
                    : `${remaining ?? "—"} credits remaining`}
                </div>
                {used !== null && (
                  <div className="text-xs text-muted-foreground">
                    Used this period: {used} credits
                  </div>
                )}
              </div>
              <CreditBalance />
            </div>
            <Button
              className="w-full md:w-auto"
              onClick={() => {
                upgrade();
              }}
            >
              Manage / upgrade plan
            </Button>
          </CardContent>
        </Card>

        <PricingSection variant="settings" />
      </div>
    </div>
  );
}
