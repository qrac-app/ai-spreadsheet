import { Link } from "@tanstack/react-router";
import { Button } from "../ui/button";
import { Sparkles, ArrowRight } from "lucide-react";
import { TextEffect } from "../ui/text-effect";
import { AnimatedGroup } from "../ui/animated-group";

const transitionVariants = {
  item: {
    hidden: {
      opacity: 0,
      filter: "blur(12px)",
      y: 12,
    },
    visible: {
      opacity: 1,
      filter: "blur(0px)",
      y: 0,
      transition: {
        type: "spring",
        bounce: 0.3,
        duration: 0.8,
      },
    },
  },
};

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b pt-20">
      <div className="absolute inset-0 bg-linear-to-br from-primary/5 via-background to-background" />
      <div className="container relative mx-auto px-6 py-24 sm:py-32 lg:py-40">
        <div className="mx-auto max-w-4xl text-center">
          <AnimatedGroup
            variants={transitionVariants}
            className="mb-6 inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm shadow-sm shadow-zinc-950/5"
          >
            <Sparkles className="size-4 text-primary" />
            <span className="font-medium">POWERED BY AI</span>
          </AnimatedGroup>
          <TextEffect
            preset="fade-in-blur"
            speedSegment={0.5}
            as="h1"
            className="mb-6 text-balance text-5xl max-md:font-medium sm:text-6xl lg:text-7xl md:text-7xl lg:mt-16 xl:text-[5.25rem] font-serif italic font-medium tracking-tight bg-gradient-to-br from-foreground via-foreground/90 to-foreground/70 bg-clip-text"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            Excel, accelerated by AI
          </TextEffect>
          <TextEffect
            per="line"
            preset="fade-in-blur"
            speedSegment={0.5}
            delay={0.3}
            as="p"
            className="mb-8 text-balance text-lg text-muted-foreground"
          >
            Accelerate your Excel workflow with AI-powered automation. Ask
            questions, get instant answers. Work faster, accomplish more.
          </TextEffect>
          <AnimatedGroup
            variants={{
              container: {
                visible: {
                  transition: {
                    staggerChildren: 0.05,
                    delayChildren: 0.5,
                  },
                },
              },
              ...transitionVariants,
            }}
            className="flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <Button asChild size="lg" className="text-lg px-8">
              <Link to="/sign-up/$">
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
              <Link to="/sign-in/$">Sign In</Link>
            </Button>
          </AnimatedGroup>
        </div>
      </div>
    </section>
  );
}
