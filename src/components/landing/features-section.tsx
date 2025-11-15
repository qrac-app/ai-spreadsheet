import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Zap, Search, Database, BarChart3, Globe, CheckCircle2 } from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "AI-Powered Auto-Fill",
    description:
      "Ask questions like \"What is the price of iPhone 15?\" and watch your Excel cells fill automatically with real-time data.",
  },
  {
    icon: Search,
    title: "Web Search Integration",
    description:
      "Access up-to-date information from across the web. Our AI searches and extracts the exact data you need.",
  },
  {
    icon: Database,
    title: "Real-Time Updates",
    description:
      "All your data syncs instantly across devices. Work collaboratively with real-time updates powered by Convex.",
  },
  {
    icon: BarChart3,
    title: "Excel Import/Export",
    description:
      "Import your existing Excel files or export your work to Excel format. Full compatibility with your existing Excel workflow.",
  },
  {
    icon: Globe,
    title: "Smart Data Extraction",
    description:
      "Extract specific properties and attributes from entities automatically. Perfect for product research and data analysis.",
  },
  {
    icon: CheckCircle2,
    title: "Error Handling",
    description:
      "Built-in error handling and status tracking. See exactly which cells are processing, completed, or need attention.",
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="bg-zinc-50 py-16 md:py-32 dark:bg-transparent"
    >
      <div className="container mx-auto max-w-5xl px-6">
        <div className="text-center">
          <h2 className="text-balance text-4xl font-semibold lg:text-5xl">
            Everything you need to work smarter
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Accelerate your Excel workflow with powerful AI features
          </p>
        </div>
        <div className="mx-auto mt-8 grid max-w-sm gap-6 *:text-center md:mt-16 md:max-w-full md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card key={index} className="group shadow-zinc-950/5">
                <CardHeader className="pb-3">
                  <div className="mask-radial-from-40% mask-radial-to-60% relative mx-auto size-36 duration-200 [--color-border:color-mix(in_oklab,var(--color-zinc-950)10%,transparent)] group-hover:[--color-border:color-mix(in_oklab,var(--color-zinc-950)20%,transparent)] dark:[--color-border:color-mix(in_oklab,var(--color-white)15%,transparent)] dark:group-hover:[--color-border:color-mix(in_oklab,var(--color-white)20%,transparent)]">
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-[size:24px_24px] dark:opacity-50"
                    />
                    <div className="bg-background absolute inset-0 m-auto flex size-12 items-center justify-center border-l border-t">
                      <Icon className="size-6 text-primary" />
                    </div>
                  </div>
                  <CardTitle className="mt-6 font-medium">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}

