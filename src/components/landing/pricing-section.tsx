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
    name: "Free",
    description: "Perfect for getting started",
    price: "$0",
    period: "/month",
    features: [
      "Up to 3 spreadsheets",
      "100 AI queries per month",
      "Basic web search",
      "Community support",
    ],
    buttonText: "Get Started",
    buttonVariant: "outline" as const,
    href: "/sign-up",
  },
  {
    name: "Pro",
    description: "For power users and teams",
    price: "$29",
    period: "/month",
    features: [
      "Unlimited spreadsheets",
      "10,000 AI queries per month",
      "Advanced web search",
      "Excel import/export",
      "Priority support",
      "Real-time collaboration",
    ],
    buttonText: "Start Free Trial",
    buttonVariant: "default" as const,
    href: "/sign-up",
    featured: true,
  },
  {
    name: "Enterprise",
    description: "For large organizations",
    price: "Custom",
    period: "",
    features: [
      "Everything in Pro",
      "Unlimited AI queries",
      "Custom integrations",
      "Dedicated support",
      "SSO & advanced security",
      "Custom SLA",
    ],
    buttonText: "Contact Sales",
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
              Simple, transparent pricing
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Choose the plan that's right for you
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

