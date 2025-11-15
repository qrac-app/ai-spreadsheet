import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Users, Zap, Globe, Webhook, Database, FileText, Upload } from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Unlimited Users",
    description:
      "Add unlimited team members to your workspace",
  },
  {
    icon: Zap,
    title: "AI Data Enrichment",
    description:
      "Automatically enhance your data with AI-powered insights. Support for Claude, GPT-4, Gemini, Perplexity, and Grok.",
  },
  {
    icon: Globe,
    title: "Web Scraping",
    description:
      "Extract data from any website automatically",
  },
  {
    icon: Webhook,
    title: "Receive Webhooks",
    description:
      "Get real-time data updates from external services",
  },
  {
    icon: Database,
    title: "API Columns",
    description:
      "Connect any of your apps - Apollo, Tally, Slack, Instantly, Zapier, and more",
  },
  {
    icon: FileText,
    title: "CSV Import & Export",
    description:
      "Import and export data in standard CSV format",
  },
  {
    icon: Upload,
    title: "File Processing",
    description:
      "Upload files with OCR and AI analysis. Supports PDF, PNG, CSV, DOC formats",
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
            It's like ChatGPT, multiplied by thousands of rows
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Get inspired by playing with templates used by others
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

