import { Link } from "@tanstack/react-router";
import { Button } from "./ui/button";
import { Sparkles, ArrowRight } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b pt-20">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-background" />
      <div className="container relative mx-auto px-6 py-24 sm:py-32 lg:py-40">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm shadow-sm shadow-zinc-950/5">
            <Sparkles className="size-4 text-primary" />
            <span className="font-medium">Powered by AI</span>
          </div>
          <h1 className="mb-6 text-balance text-5xl font-semibold tracking-tight sm:text-6xl lg:text-7xl">
            Spreadsheets that{" "}
            <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              think for you
            </span>
          </h1>
          <p className="mb-8 text-balance text-xl text-muted-foreground sm:text-2xl">
            Automatically fill your spreadsheets with real-time data using AI.
            Just ask questions, and watch your cells populate instantly.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button asChild size="lg" className="text-lg px-8">
              <Link to="/sign-up">
                Get Started Free
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="text-lg px-8"
            >
              <Link to="/sign-in">Sign In</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

