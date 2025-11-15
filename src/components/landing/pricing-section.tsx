import { Link } from "@tanstack/react-router";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Check } from "lucide-react";

const plans = [
  {
    name: "Pay-as-you-go",
    description: "Good for those who use it from time to time and don't need fast execution",
    price: "$0",
    period: "/month",
    features: [
      "Pay per AI credits usage",
      "100% credit top-up fee",
      "Slow processing (run 2 rows at a time)",
      "Create up to 10 projects",
      "Max 10 columns per project",
      "Max 1000 rows per project",
      "Invite team members",
      "Discord support",
    ],
    buttonText: "Buy Credits",
    buttonVariant: "outline" as const,
    href: "/sign-up",
  },
  {
    name: "Pro",
    description: "For professionals working with data collection and enrichment",
    price: "$20",
    period: "/month",
    features: [
      "$8.00 tokens included /month",
      "28% credit top-up fee",
      "Medium speed (run 8 rows at a time)",
      "Medium priority",
      "Unlimited projects",
      "Unlimited columns per project",
      "Unlimited rows per project",
      "Invite team members",
      "Live chat support",
    ],
    buttonText: "Start a 7-day trial",
    buttonVariant: "default" as const,
    href: "/sign-up",
    featured: true,
  },
  {
    name: "Business",
    description: "For businesses looking to scale their operations",
    price: "$249",
    period: "/month",
    features: [
      "$160.00 tokens included /month",
      "15% credit top-up fee",
      "Fastest speed (run 40 rows at a time)",
      "Highest priority",
      "Unlimited projects",
      "Unlimited columns per project",
      "Unlimited rows per project",
      "Invite team members",
      "Live chat + Founder's phone number",
      "Support & Feature Priority",
      "Custom Integrations",
    ],
    buttonText: "Start Now",
    buttonVariant: "outline" as const,
    href: "/sign-up",
  },
];

export function PricingSection() {
  return (
    <section id="pricing" className="border-t py-16 md:py-32">
      <div className="container mx-auto px-6">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-balance text-4xl font-semibold lg:text-5xl">
              Start free. Pay for what you use.
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Transparent pricing with pay-per-use token system scales perfectly with your data needs. Start for free, pay only for what you need.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {plans.map((plan) => (
              <Card
                key={plan.name}
                className={plan.featured ? "group border-2 border-primary shadow-zinc-950/5 relative" : "group shadow-zinc-950/5"}
              >
                {plan.featured && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-medium">
                      Most Popular
                    </span>
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="mt-6">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    {plan.period && (
                      <span className="text-muted-foreground">{plan.period}</span>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    asChild
                    variant={plan.buttonVariant}
                    className="w-full mt-6"
                  >
                    <Link to={plan.href}>{plan.buttonText}</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

