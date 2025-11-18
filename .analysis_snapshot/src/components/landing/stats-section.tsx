import { Card } from "../ui/card";

const stats = [
  { value: "10K+", label: "Active Users" },
  { value: "1M+", label: "Cells Filled" },
  { value: "99.9%", label: "Uptime" },
];

export function StatsSection() {
  return (
    <section className="border-t bg-muted/30 py-12 md:py-20">
      <div className="container mx-auto px-6">
        <div className="mx-auto max-w-5xl space-y-8 md:space-y-16">
          <div className="relative z-10 mx-auto max-w-xl space-y-6 text-center">
            <h2 className="text-4xl font-medium lg:text-5xl">
              Trusted by thousands
            </h2>
            <p className="text-lg text-muted-foreground">
              Join a growing community of users who are transforming how they
              work with data
            </p>
          </div>
          <Card className="grid gap-0.5 divide-y *:py-8 *:text-center md:grid-cols-3 md:divide-x md:divide-y-0 shadow-zinc-950/5">
            {stats.map((stat, index) => (
              <div key={index} className="space-y-1">
                <div className="text-5xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                  {stat.value}
                </div>
                <p className="text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </section>
  );
}

