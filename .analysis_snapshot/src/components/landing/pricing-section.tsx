import { Link } from "@tanstack/react-router";
import { useCustomer, usePricingTable, CheckoutDialog } from "autumn-js/react";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Check } from "lucide-react";
import { Spinner } from "../ui/spinner";

type PricingSectionVariant = "landing" | "settings";

type Plan = {
  name: string;
  description: string;
  price: string;
  period?: string;
  features: string[];
  buttonText: string;
  buttonVariant: "default" | "outline";
  href: string;
  featured?: boolean;
  recommendText?: string;
  everythingFrom?: string;
  isCurrent?: boolean;
  buttonDisabled?: boolean;
  // Optional Autumn product metadata, used for checkout/upgrade flows
  productId?: string;
};

type FeatureRow = {
  id: string;
  label: string;
  getValue: (plan: Plan) => string | null;
};

// NOTE: Keeping our original hard-coded plans around for future use / experiments.
// These mirror the marketing copy and features we had before wiring this up to Autumn.
export const STATIC_PRICING_PLANS: Plan[] = [
  {
    name: "Pay-as-you-go",
    description:
      "Good for those who use it from time to time and don't need fast execution",
    price: "$0",
    period: "/month",
    features: [
      "Pay per AI credits usage",
      "100% credit top-up fee",
      "Slow processing (run 4 cells at once)",
      "Create up to 10 projects",
      "Max 10 columns per project",
      "Max 100 rows per project",
      "Invite team members",
      "Discord support",
    ],
    buttonText: "Buy Credits",
    buttonVariant: "outline",
    href: "/sign-up",
    featured: false,
  },
  {
    name: "Pro",
    description:
      "For professionals working with data collection and enrichment",
    price: "$20",
    period: "/month",
    features: [
      "$8.00 tokens included /month",
      "28% credit top-up fee",
      "Medium speed (run 8 cells at once)",
      "Medium priority",
      "Unlimited projects",
      "Unlimited columns per project",
      "Unlimited rows per project",
      "Invite team members",
      "Live chat support",
    ],
    buttonText: "Start a 7-day trial",
    buttonVariant: "default",
    href: "/sign-up",
    featured: true,
    recommendText: "Most Popular",
  },
  {
    name: "Ultra",
    description: "For businesses looking to scale their operations",
    price: "$249",
    period: "/month",
    features: [
      "$160.00 tokens included /month",
      "15% credit top-up fee",
      "Fastest speed (run 40 cells at once)",
      "Highest priority",
      "Unlimited projects",
      "Unlimited columns per project",
      "Unlimited rows per project",
      "Invite team members",
      "Support & Feature Priority",
      "Custom Integrations",
    ],
    buttonText: "Start Now",
    buttonVariant: "outline",
    href: "/sign-up",
    featured: false,
  },
];

type PricingSectionProps = {
  variant?: PricingSectionVariant;
};

export function PricingSection({ variant = "landing" }: PricingSectionProps) {
  const isSettings = variant === "settings";
  const { products, isLoading, error } = usePricingTable();
  const { checkout } = useCustomer();

  const heading = isSettings ? (
    <>
      <h2 className="text-xl font-semibold tracking-tight">
        Upgrade your workspace
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Choose a plan that matches how heavily you use AI credits. You can
        switch or cancel anytime.
      </p>
    </>
  ) : (
    <>
      <h2 className="text-balance text-4xl font-semibold lg:text-5xl">
        Start free. Pay for what you use.
      </h2>
      <p className="mt-4 text-lg text-muted-foreground">
        Transparent pricing with a pay-per-use token system that scales
        perfectly with your data needs. Start for free, pay only for what you
        need.
      </p>
    </>
  );

  const normalizeName = (value?: string | null) =>
    value?.trim().toLowerCase() ?? "";

  const productsByName = new Map<
    string,
    NonNullable<typeof products>[number]
  >();
  products?.forEach((product) => {
    const primaryName = normalizeName(product.display?.name);
    const fallbackName = normalizeName(product.name);
    if (primaryName && !productsByName.has(primaryName)) {
      productsByName.set(primaryName, product);
    }
    if (fallbackName && !productsByName.has(fallbackName)) {
      productsByName.set(fallbackName, product);
    }
  });

  const usedProductIds = new Set<string>();

  const matchProductForPlan = (planName: string) => {
    const key = normalizeName(planName);
    let matched =
      (key ? productsByName.get(key) : undefined) ??
      products?.find((product) => !usedProductIds.has(product.id));

    if (matched) {
      usedProductIds.add(matched.id);
    }
    return matched;
  };

  // Merge Autumn pricing (name + price) into our existing static plans.
  // This keeps all of our current descriptions, features, and button copy.
  const plans: Plan[] = STATIC_PRICING_PLANS.map((basePlan) => {
    const product = matchProductForPlan(basePlan.name);
    if (!product) return basePlan;

    const display = product.display ?? {};

    const priceItem = product.items.find(
      (item) => item.type === "price" || item.type === "priced_feature"
    );

    const primaryPrice =
      priceItem?.display?.primary_text ??
      (priceItem?.price != null ? `$${priceItem.price}` : basePlan.price);
    const secondaryPrice =
      priceItem?.display?.secondary_text ?? basePlan.period;

    let buttonText = basePlan.buttonText;
    let buttonVariant = basePlan.buttonVariant;
    let buttonDisabled = basePlan.buttonDisabled ?? false;

    switch (product.scenario) {
      case "active":
        buttonText = "Current plan";
        buttonVariant = "outline";
        buttonDisabled = true;
        break;
      case "upgrade":
        buttonText = "Upgrade";
        break;
      case "downgrade":
        buttonText = "Downgrade";
        break;
      case "cancel":
        buttonText = "Switch to free";
        break;
      case "renew":
        buttonText = "Renew plan";
        break;
      case "scheduled":
        buttonText = "Scheduled";
        buttonDisabled = true;
        break;
      default:
        break;
    }

    return {
      ...basePlan,
      // Use Autumn data where available, otherwise fall back to our static copy
      name: display.name ?? product.name ?? basePlan.name,
      price: primaryPrice,
      period: secondaryPrice,
      // Mark the customer's current plan based on Autumn's scenario enum
      isCurrent: product.scenario === "active",
      buttonText,
      buttonVariant,
      buttonDisabled,
      productId: product.id,
    };
  });

  const FEATURE_ROWS: FeatureRow[] = [
    {
      id: "usage",
      label: "Included tokens / usage",
      getValue: (plan) =>
        plan.features.find(
          (feature) =>
            feature.includes("tokens included") ||
            feature.includes("Pay per AI credits usage")
        ) ?? null,
    },
    {
      id: "topup",
      label: "Credit top-up fee",
      getValue: (plan) =>
        plan.features.find((feature) =>
          feature.toLowerCase().includes("credit top-up fee")
        ) ?? null,
    },
    {
      id: "speed",
      label: "Processing speed",
      getValue: (plan) =>
        plan.features.find((feature) => {
          const lower = feature.toLowerCase();
          return lower.includes("processing") || lower.includes("speed");
        }) ?? null,
    },
    {
      id: "priority",
      label: "Priority",
      getValue: (plan) =>
        plan.features.find((feature) =>
          feature.toLowerCase().includes("priority")
        ) ?? null,
    },
    {
      id: "projects",
      label: "Projects",
      getValue: (plan) =>
        plan.features.find((feature) =>
          feature.toLowerCase().includes("projects")
        ) ?? null,
    },
    {
      id: "columns",
      label: "Columns per project",
      getValue: (plan) =>
        plan.features.find((feature) =>
          feature.toLowerCase().includes("columns per project")
        ) ?? null,
    },
    {
      id: "rows",
      label: "Rows per project",
      getValue: (plan) =>
        plan.features.find((feature) =>
          feature.toLowerCase().includes("rows per project")
        ) ?? null,
    },
    {
      id: "team",
      label: "Invite team members",
      getValue: (plan) =>
        plan.features.find((feature) =>
          feature.toLowerCase().includes("invite team members")
        ) ?? null,
    },
    {
      id: "support",
      label: "Support",
      getValue: (plan) =>
        plan.features.find((feature) =>
          feature.toLowerCase().includes("support")
        ) ?? null,
    },
    {
      id: "priority_support",
      label: "Support & feature priority",
      getValue: (plan) =>
        plan.features.find((feature) =>
          feature.toLowerCase().includes("feature priority")
        ) ?? null,
    },
    {
      id: "integrations",
      label: "Custom integrations",
      getValue: (plan) =>
        plan.features.find((feature) =>
          feature.toLowerCase().includes("integrations")
        ) ?? null,
    },
  ];

  const getUnmappedFeatures = (plan: Plan) => {
    const mapped = new Set(
      FEATURE_ROWS.map((row) => row.getValue(plan)).filter(
        (value): value is string => Boolean(value)
      )
    );
    return plan.features.filter((feature) => !mapped.has(feature));
  };

  return (
    <section
      id={isSettings ? undefined : "pricing"}
      className={isSettings ? "pt-2 md:pt-4" : "border-t py-16 md:py-32"}
    >
      <div className={isSettings ? "" : "container mx-auto px-6"}>
        <div className="mx-auto max-w-6xl">
          <div
            className={
              isSettings
                ? "mb-6 flex flex-col gap-1"
                : "mb-16 text-center flex flex-col items-center"
            }
          >
            {heading}
          </div>

          {isLoading && !products && (
            <div className="flex justify-center py-10">
              <div className="flex flex-col items-center gap-2">
                <Spinner className="size-6" />
                <p className="text-sm text-muted-foreground">
                  Loading pricing…
                </p>
              </div>
            </div>
          )}

          {error && !isLoading && (
            <div className="rounded-md border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              {error.message ?? "Unable to load pricing right now."}
            </div>
          )}

          {!isLoading && !error && plans.length === 0 && (
            <div className="rounded-md border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
              No pricing plans are configured yet. Configure products in your
              Autumn dashboard to see them here.
            </div>
          )}

          {plans.length > 0 && (
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {plans.map((plan) => (
                <Card
                  key={plan.name}
                  className={
                    plan.featured || plan.isCurrent
                      ? "group border-2 border-primary shadow-zinc-950/5 relative"
                      : "group shadow-zinc-950/5"
                  }
                >
                  {(plan.featured || plan.isCurrent) && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                      <span className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-medium">
                        {plan.isCurrent
                          ? "Current plan"
                          : (plan.recommendText ?? "Most Popular")}
                      </span>
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle className="text-2xl">{plan.name}</CardTitle>
                    <CardDescription>{plan.description}</CardDescription>
                    <div className="mt-6">
                      <span className="text-4xl font-bold">{plan.price}</span>
                      {plan.period && (
                        <span className="text-muted-foreground ml-1">
                          {plan.period}
                        </span>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {plan.everythingFrom && (
                      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Everything in {plan.everythingFrom}, plus:
                      </p>
                    )}
                    <ul className="space-y-3">
                      {FEATURE_ROWS.map((row) => {
                        const anyPlanHasValue = plans.some(
                          (p) => row.getValue(p) != null
                        );
                        if (!anyPlanHasValue) return null;

                        const value = row.getValue(plan);
                        const hasFeature = Boolean(value);
                        const text = value ?? row.label;

                        return (
                          <li
                            key={row.id}
                            className={`flex items-start gap-3 ${
                              !hasFeature ? "opacity-60" : ""
                            }`}
                          >
                            <Check
                              className={`mt-0.5 size-5 shrink-0 ${
                                hasFeature
                                  ? "text-primary"
                                  : "text-muted-foreground/40"
                              }`}
                            />
                            <span
                              className={`text-sm ${
                                !hasFeature ? "line-through" : ""
                              }`}
                            >
                              {text}
                            </span>
                          </li>
                        );
                      })}
                      {getUnmappedFeatures(plan).map((feature, index) => (
                        <li
                          key={`extra-${index}`}
                          className="flex items-start gap-3"
                        >
                          <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    {plan.buttonDisabled ? (
                      <Button
                        variant={plan.buttonVariant}
                        className="w-full mt-6"
                        disabled
                      >
                        {plan.buttonText}
                      </Button>
                    ) : isSettings && plan.productId ? (
                      <Button
                        variant={plan.buttonVariant}
                        className="w-full mt-6"
                        onClick={() =>
                          checkout({
                            productId: plan.productId!,
                            dialog: CheckoutDialog,
                          })
                        }
                      >
                        {plan.buttonText}
                      </Button>
                    ) : (
                      <Button
                        asChild
                        variant={plan.buttonVariant}
                        className="w-full mt-6"
                      >
                        <Link to={plan.href}>{plan.buttonText}</Link>
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
