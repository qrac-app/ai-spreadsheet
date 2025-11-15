const steps = [
  {
    number: 1,
    title: "Create Your Excel Sheet",
    description:
      "Set up your columns and rows in Acc-xcel. Define what data you want to collect.",
  },
  {
    number: 2,
    title: "Ask Questions",
    description:
      "Enter entity names and properties. Our AI understands natural language queries.",
  },
  {
    number: 3,
    title: "Watch It Accelerate",
    description:
      "Excel cells populate automatically with accurate, up-to-date information from the web. Work faster than ever.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="border-t bg-muted/30 py-16 md:py-32">
      <div className="container mx-auto px-6">
        <div className="mx-auto max-w-4xl">
          <div className="mb-16 text-center">
            <h2 className="text-balance text-4xl font-semibold lg:text-5xl">
              How it works
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Get started in three simple steps
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.number} className="text-center">
                <div className="mb-4 inline-flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold shadow-sm">
                  {step.number}
                </div>
                <h3 className="mb-2 text-xl font-semibold">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

