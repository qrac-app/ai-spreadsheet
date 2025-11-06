import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Authenticated,
  Unauthenticated,
  AuthLoading,
  useQuery,
  useMutation,
} from "convex/react";
import { api } from "../../convex/_generated/api";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../components/ui/accordion";
import { useEffect, useState } from "react";
import {
  Sparkles,
  Zap,
  Search,
  Database,
  ArrowRight,
  CheckCircle2,
  BarChart3,
  Globe,
  Check,
  Github,
  Twitter,
  Linkedin,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <>
      <Authenticated>
        <HomeRedirect />
      </Authenticated>
      <Unauthenticated>
        <LandingPage />
      </Unauthenticated>
      <AuthLoading>
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </AuthLoading>
    </>
  );
}

function Navbar() {
  const [menuState, setMenuState] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const menuItems = [
    { name: "Features", href: "#features" },
    { name: "Pricing", href: "#pricing" },
    { name: "FAQ", href: "#faq" },
  ];

  return (
    <header>
      <nav
        data-state={menuState ? "active" : undefined}
        className="fixed z-20 w-full px-2"
      >
        <div
          className={cn(
            "mx-auto mt-2 max-w-6xl px-6 transition-all duration-300 lg:px-12",
            isScrolled &&
              "bg-background/50 max-w-4xl rounded-2xl border backdrop-blur-lg lg:px-5"
          )}
        >
          <div className="relative flex flex-wrap items-center justify-between gap-6 py-3 lg:gap-0 lg:py-4">
            <div className="flex w-full justify-between lg:w-auto">
              <Link
                to="/"
                aria-label="home"
                className="flex items-center space-x-2"
              >
                <span className="text-xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                  AI Spreadsheet
                </span>
              </Link>

              <button
                onClick={() => setMenuState(!menuState)}
                aria-label={menuState ? "Close Menu" : "Open Menu"}
                className="relative z-20 -m-2.5 -mr-4 block cursor-pointer p-2.5 lg:hidden"
              >
                <Menu
                  className={cn(
                    "m-auto size-6 duration-200",
                    menuState && "rotate-180 scale-0 opacity-0"
                  )}
                />
                <X
                  className={cn(
                    "absolute inset-0 m-auto size-6 duration-200",
                    menuState
                      ? "rotate-0 scale-100 opacity-100"
                      : "-rotate-180 scale-0 opacity-0"
                  )}
                />
              </button>
            </div>

            <div className="absolute inset-0 m-auto hidden size-fit lg:block">
              <ul className="flex gap-8 text-sm">
                {menuItems.map((item, index) => (
                  <li key={index}>
                    <Link
                      to={item.href}
                      className="text-muted-foreground hover:text-foreground block duration-150"
                    >
                      <span>{item.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className={cn(
                "bg-background mb-6 hidden w-full flex-wrap items-center justify-end space-y-8 rounded-3xl border p-6 shadow-2xl shadow-zinc-300/20 md:flex-nowrap lg:m-0 lg:flex lg:w-fit lg:gap-6 lg:space-y-0 lg:border-transparent lg:bg-transparent lg:p-0 lg:shadow-none dark:shadow-none dark:lg:bg-transparent",
                menuState && "lg:flex block"
              )}
            >
              <div className="lg:hidden">
                <ul className="space-y-6 text-base">
                  {menuItems.map((item, index) => (
                    <li key={index}>
                      <Link
                        to={item.href}
                        className="text-muted-foreground hover:text-foreground block duration-150"
                        onClick={() => setMenuState(false)}
                      >
                        <span>{item.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex w-full flex-col space-y-3 sm:flex-row sm:gap-3 sm:space-y-0 md:w-fit">
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className={cn(isScrolled && "lg:hidden")}
                >
                  <Link to="/sign-in">
                    <span>Sign In</span>
                  </Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  className={cn(isScrolled && "lg:hidden")}
                >
                  <Link to="/sign-up">
                    <span>Sign Up</span>
                  </Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  className={cn(isScrolled ? "lg:inline-flex" : "hidden")}
                >
                  <Link to="/sign-up">
                    <span>Get Started</span>
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}

function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      {/* Hero Section */}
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

      {/* Logo Cloud Section */}
      <section className="bg-background overflow-hidden py-16">
        <div className="group relative m-auto max-w-7xl px-6">
          <div className="flex flex-col items-center md:flex-row">
            <div className="md:max-w-44 md:border-r md:pr-6">
              <p className="text-end text-sm text-muted-foreground">
                Powering the best teams
              </p>
            </div>
            <div className="relative py-6 md:w-[calc(100%-11rem)] overflow-hidden">
              <div className="flex animate-infinite-scroll gap-28">
                {/* First set of logos */}
                <div className="flex shrink-0 items-center gap-28">
                  <div className="flex">
                    <img
                      className="mx-auto h-5 w-fit dark:invert opacity-60"
                      src="https://html.tailus.io/blocks/customers/nvidia.svg"
                      alt="Nvidia Logo"
                      height="20"
                      width="auto"
                    />
                  </div>
                  <div className="flex">
                    <img
                      className="mx-auto h-4 w-fit dark:invert opacity-60"
                      src="https://html.tailus.io/blocks/customers/column.svg"
                      alt="Column Logo"
                      height="16"
                      width="auto"
                    />
                  </div>
                  <div className="flex">
                    <img
                      className="mx-auto h-4 w-fit dark:invert opacity-60"
                      src="https://html.tailus.io/blocks/customers/github.svg"
                      alt="GitHub Logo"
                      height="16"
                      width="auto"
                    />
                  </div>
                  <div className="flex">
                    <img
                      className="mx-auto h-5 w-fit dark:invert opacity-60"
                      src="https://html.tailus.io/blocks/customers/nike.svg"
                      alt="Nike Logo"
                      height="20"
                      width="auto"
                    />
                  </div>
                  <div className="flex">
                    <img
                      className="mx-auto h-5 w-fit dark:invert opacity-60"
                      src="https://html.tailus.io/blocks/customers/lemonsqueezy.svg"
                      alt="Lemon Squeezy Logo"
                      height="20"
                      width="auto"
                    />
                  </div>
                  <div className="flex">
                    <img
                      className="mx-auto h-4 w-fit dark:invert opacity-60"
                      src="https://html.tailus.io/blocks/customers/laravel.svg"
                      alt="Laravel Logo"
                      height="16"
                      width="auto"
                    />
                  </div>
                  <div className="flex">
                    <img
                      className="mx-auto h-7 w-fit dark:invert opacity-60"
                      src="https://html.tailus.io/blocks/customers/lilly.svg"
                      alt="Lilly Logo"
                      height="28"
                      width="auto"
                    />
                  </div>
                  <div className="flex">
                    <img
                      className="mx-auto h-6 w-fit dark:invert opacity-60"
                      src="https://html.tailus.io/blocks/customers/openai.svg"
                      alt="OpenAI Logo"
                      height="24"
                      width="auto"
                    />
                  </div>
                </div>
                {/* Duplicate set for seamless loop */}
                <div className="flex shrink-0 items-center gap-28">
                  <div className="flex">
                    <img
                      className="mx-auto h-5 w-fit dark:invert opacity-60"
                      src="https://html.tailus.io/blocks/customers/nvidia.svg"
                      alt="Nvidia Logo"
                      height="20"
                      width="auto"
                    />
                  </div>
                  <div className="flex">
                    <img
                      className="mx-auto h-4 w-fit dark:invert opacity-60"
                      src="https://html.tailus.io/blocks/customers/column.svg"
                      alt="Column Logo"
                      height="16"
                      width="auto"
                    />
                  </div>
                  <div className="flex">
                    <img
                      className="mx-auto h-4 w-fit dark:invert opacity-60"
                      src="https://html.tailus.io/blocks/customers/github.svg"
                      alt="GitHub Logo"
                      height="16"
                      width="auto"
                    />
                  </div>
                  <div className="flex">
                    <img
                      className="mx-auto h-5 w-fit dark:invert opacity-60"
                      src="https://html.tailus.io/blocks/customers/nike.svg"
                      alt="Nike Logo"
                      height="20"
                      width="auto"
                    />
                  </div>
                  <div className="flex">
                    <img
                      className="mx-auto h-5 w-fit dark:invert opacity-60"
                      src="https://html.tailus.io/blocks/customers/lemonsqueezy.svg"
                      alt="Lemon Squeezy Logo"
                      height="20"
                      width="auto"
                    />
                  </div>
                  <div className="flex">
                    <img
                      className="mx-auto h-4 w-fit dark:invert opacity-60"
                      src="https://html.tailus.io/blocks/customers/laravel.svg"
                      alt="Laravel Logo"
                      height="16"
                      width="auto"
                    />
                  </div>
                  <div className="flex">
                    <img
                      className="mx-auto h-7 w-fit dark:invert opacity-60"
                      src="https://html.tailus.io/blocks/customers/lilly.svg"
                      alt="Lilly Logo"
                      height="28"
                      width="auto"
                    />
                  </div>
                  <div className="flex">
                    <img
                      className="mx-auto h-6 w-fit dark:invert opacity-60"
                      src="https://html.tailus.io/blocks/customers/openai.svg"
                      alt="OpenAI Logo"
                      height="24"
                      width="auto"
                    />
                  </div>
                </div>
              </div>

              {/* Gradient overlays */}
              <div className="bg-gradient-to-r from-background via-background/80 to-transparent absolute inset-y-0 left-0 w-20 pointer-events-none z-10"></div>
              <div className="bg-gradient-to-l from-background via-background/80 to-transparent absolute inset-y-0 right-0 w-20 pointer-events-none z-10"></div>

              {/* Horizontal blur effects */}
              <div
                className="pointer-events-none absolute left-0 top-0 h-full w-20 z-20"
                style={{
                  backdropFilter: "blur(8px)",
                  WebkitBackdropFilter: "blur(8px)",
                  maskImage:
                    "linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.8) 50%, rgba(0,0,0,0) 100%)",
                  WebkitMaskImage:
                    "linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.8) 50%, rgba(0,0,0,0) 100%)",
                }}
              />
              <div
                className="pointer-events-none absolute right-0 top-0 h-full w-20 z-20"
                style={{
                  backdropFilter: "blur(8px)",
                  WebkitBackdropFilter: "blur(8px)",
                  maskImage:
                    "linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(0,0,0,0.8) 50%, rgba(0,0,0,0) 100%)",
                  WebkitMaskImage:
                    "linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(0,0,0,0.8) 50%, rgba(0,0,0,0) 100%)",
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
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
              Powerful AI features that make data entry effortless
            </p>
          </div>
          <div className="mx-auto mt-8 grid max-w-sm gap-6 *:text-center md:mt-16 md:max-w-full md:grid-cols-2 lg:grid-cols-3">
            <Card className="group shadow-zinc-950/5">
              <CardHeader className="pb-3">
                <div className="mask-radial-from-40% mask-radial-to-60% relative mx-auto size-36 duration-200 [--color-border:color-mix(in_oklab,var(--color-zinc-950)10%,transparent)] group-hover:[--color-border:color-mix(in_oklab,var(--color-zinc-950)20%,transparent)] dark:[--color-border:color-mix(in_oklab,var(--color-white)15%,transparent)] dark:group-hover:[--color-border:color-mix(in_oklab,var(--color-white)20%,transparent)]">
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-[size:24px_24px] dark:opacity-50"
                  />
                  <div className="bg-background absolute inset-0 m-auto flex size-12 items-center justify-center border-l border-t">
                    <Zap className="size-6 text-primary" />
                  </div>
                </div>
                <CardTitle className="mt-6 font-medium">
                  AI-Powered Auto-Fill
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Ask questions like "What is the price of iPhone 15?" and watch
                  your spreadsheet fill automatically with real-time data.
                </p>
              </CardContent>
            </Card>

            <Card className="group shadow-zinc-950/5">
              <CardHeader className="pb-3">
                <div className="mask-radial-from-40% mask-radial-to-60% relative mx-auto size-36 duration-200 [--color-border:color-mix(in_oklab,var(--color-zinc-950)10%,transparent)] group-hover:[--color-border:color-mix(in_oklab,var(--color-zinc-950)20%,transparent)] dark:[--color-border:color-mix(in_oklab,var(--color-white)15%,transparent)] dark:group-hover:[--color-border:color-mix(in_oklab,var(--color-white)20%,transparent)]">
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-[size:24px_24px] dark:opacity-50"
                  />
                  <div className="bg-background absolute inset-0 m-auto flex size-12 items-center justify-center border-l border-t">
                    <Search className="size-6 text-primary" />
                  </div>
                </div>
                <CardTitle className="mt-6 font-medium">
                  Web Search Integration
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Access up-to-date information from across the web. Our AI
                  searches and extracts the exact data you need.
                </p>
              </CardContent>
            </Card>

            <Card className="group shadow-zinc-950/5">
              <CardHeader className="pb-3">
                <div className="mask-radial-from-40% mask-radial-to-60% relative mx-auto size-36 duration-200 [--color-border:color-mix(in_oklab,var(--color-zinc-950)10%,transparent)] group-hover:[--color-border:color-mix(in_oklab,var(--color-zinc-950)20%,transparent)] dark:[--color-border:color-mix(in_oklab,var(--color-white)15%,transparent)] dark:group-hover:[--color-border:color-mix(in_oklab,var(--color-white)20%,transparent)]">
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-[size:24px_24px] dark:opacity-50"
                  />
                  <div className="bg-background absolute inset-0 m-auto flex size-12 items-center justify-center border-l border-t">
                    <Database className="size-6 text-primary" />
                  </div>
                </div>
                <CardTitle className="mt-6 font-medium">
                  Real-Time Updates
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  All your data syncs instantly across devices. Work
                  collaboratively with real-time updates powered by Convex.
                </p>
              </CardContent>
            </Card>

            <Card className="group shadow-zinc-950/5">
              <CardHeader className="pb-3">
                <div className="mask-radial-from-40% mask-radial-to-60% relative mx-auto size-36 duration-200 [--color-border:color-mix(in_oklab,var(--color-zinc-950)10%,transparent)] group-hover:[--color-border:color-mix(in_oklab,var(--color-zinc-950)20%,transparent)] dark:[--color-border:color-mix(in_oklab,var(--color-white)15%,transparent)] dark:group-hover:[--color-border:color-mix(in_oklab,var(--color-white)20%,transparent)]">
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-[size:24px_24px] dark:opacity-50"
                  />
                  <div className="bg-background absolute inset-0 m-auto flex size-12 items-center justify-center border-l border-t">
                    <BarChart3 className="size-6 text-primary" />
                  </div>
                </div>
                <CardTitle className="mt-6 font-medium">
                  Excel Import/Export
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Import your existing spreadsheets or export your work to Excel
                  format. Seamless compatibility with your workflow.
                </p>
              </CardContent>
            </Card>

            <Card className="group shadow-zinc-950/5">
              <CardHeader className="pb-3">
                <div className="mask-radial-from-40% mask-radial-to-60% relative mx-auto size-36 duration-200 [--color-border:color-mix(in_oklab,var(--color-zinc-950)10%,transparent)] group-hover:[--color-border:color-mix(in_oklab,var(--color-zinc-950)20%,transparent)] dark:[--color-border:color-mix(in_oklab,var(--color-white)15%,transparent)] dark:group-hover:[--color-border:color-mix(in_oklab,var(--color-white)20%,transparent)]">
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-[size:24px_24px] dark:opacity-50"
                  />
                  <div className="bg-background absolute inset-0 m-auto flex size-12 items-center justify-center border-l border-t">
                    <Globe className="size-6 text-primary" />
                  </div>
                </div>
                <CardTitle className="mt-6 font-medium">
                  Smart Data Extraction
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Extract specific properties and attributes from entities
                  automatically. Perfect for product research and data analysis.
                </p>
              </CardContent>
            </Card>

            <Card className="group shadow-zinc-950/5">
              <CardHeader className="pb-3">
                <div className="mask-radial-from-40% mask-radial-to-60% relative mx-auto size-36 duration-200 [--color-border:color-mix(in_oklab,var(--color-zinc-950)10%,transparent)] group-hover:[--color-border:color-mix(in_oklab,var(--color-zinc-950)20%,transparent)] dark:[--color-border:color-mix(in_oklab,var(--color-white)15%,transparent)] dark:group-hover:[--color-border:color-mix(in_oklab,var(--color-white)20%,transparent)]">
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-[size:24px_24px] dark:opacity-50"
                  />
                  <div className="bg-background absolute inset-0 m-auto flex size-12 items-center justify-center border-l border-t">
                    <CheckCircle2 className="size-6 text-primary" />
                  </div>
                </div>
                <CardTitle className="mt-6 font-medium">
                  Error Handling
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Built-in error handling and status tracking. See exactly which
                  cells are processing, completed, or need attention.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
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
              <div className="text-center">
                <div className="mb-4 inline-flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold shadow-sm">
                  1
                </div>
                <h3 className="mb-2 text-xl font-semibold">
                  Create Your Spreadsheet
                </h3>
                <p className="text-muted-foreground">
                  Set up your columns and rows. Define what data you want to
                  collect.
                </p>
              </div>
              <div className="text-center">
                <div className="mb-4 inline-flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold shadow-sm">
                  2
                </div>
                <h3 className="mb-2 text-xl font-semibold">Ask Questions</h3>
                <p className="text-muted-foreground">
                  Enter entity names and properties. Our AI understands natural
                  language queries.
                </p>
              </div>
              <div className="text-center">
                <div className="mb-4 inline-flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold shadow-sm">
                  3
                </div>
                <h3 className="mb-2 text-xl font-semibold">Watch It Fill</h3>
                <p className="text-muted-foreground">
                  Cells populate automatically with accurate, up-to-date
                  information from the web.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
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
              {/* Free Plan */}
              <Card className="group shadow-zinc-950/5">
                <CardHeader>
                  <CardTitle className="text-2xl">Free</CardTitle>
                  <CardDescription>Perfect for getting started</CardDescription>
                  <div className="mt-6">
                    <span className="text-4xl font-bold">$0</span>
                    <span className="text-muted-foreground">/month</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                      <span className="text-sm">Up to 3 spreadsheets</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                      <span className="text-sm">100 AI queries per month</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                      <span className="text-sm">Basic web search</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                      <span className="text-sm">Community support</span>
                    </li>
                  </ul>
                  <Button asChild variant="outline" className="w-full mt-6">
                    <Link to="/sign-up">Get Started</Link>
                  </Button>
                </CardContent>
              </Card>

              {/* Pro Plan - Featured */}
              <Card className="group border-2 border-primary shadow-zinc-950/5 relative">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </span>
                </div>
                <CardHeader>
                  <CardTitle className="text-2xl">Pro</CardTitle>
                  <CardDescription>For power users and teams</CardDescription>
                  <div className="mt-6">
                    <span className="text-4xl font-bold">$29</span>
                    <span className="text-muted-foreground">/month</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                      <span className="text-sm">Unlimited spreadsheets</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                      <span className="text-sm">
                        10,000 AI queries per month
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                      <span className="text-sm">Advanced web search</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                      <span className="text-sm">Excel import/export</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                      <span className="text-sm">Priority support</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                      <span className="text-sm">Real-time collaboration</span>
                    </li>
                  </ul>
                  <Button asChild className="w-full mt-6">
                    <Link to="/sign-up">Start Free Trial</Link>
                  </Button>
                </CardContent>
              </Card>

              {/* Enterprise Plan */}
              <Card className="group shadow-zinc-950/5">
                <CardHeader>
                  <CardTitle className="text-2xl">Enterprise</CardTitle>
                  <CardDescription>For large organizations</CardDescription>
                  <div className="mt-6">
                    <span className="text-4xl font-bold">Custom</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                      <span className="text-sm">Everything in Pro</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                      <span className="text-sm">Unlimited AI queries</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                      <span className="text-sm">Custom integrations</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                      <span className="text-sm">Dedicated support</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                      <span className="text-sm">SSO & advanced security</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                      <span className="text-sm">Custom SLA</span>
                    </li>
                  </ul>
                  <Button asChild variant="outline" className="w-full mt-6">
                    <Link to="/sign-up">Contact Sales</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="border-t bg-muted/30 py-16 md:py-32">
        <div className="container mx-auto px-6">
          <div className="mx-auto max-w-3xl">
            <div className="text-center mb-12">
              <h2 className="text-balance text-4xl font-semibold lg:text-5xl">
                Frequently asked questions
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Everything you need to know about AI Spreadsheet
              </p>
            </div>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger className="text-left">
                  How does AI Spreadsheet work?
                </AccordionTrigger>
                <AccordionContent>
                  AI Spreadsheet uses advanced AI to automatically fill your
                  spreadsheets with real-time data. Simply ask questions in
                  natural language, and our AI searches the web, extracts
                  relevant information, and populates your cells automatically.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger className="text-left">
                  What data sources does it use?
                </AccordionTrigger>
                <AccordionContent>
                  Our AI searches across the entire web to find the most
                  up-to-date and accurate information. It can extract data from
                  websites, databases, and various online sources to ensure you
                  get the latest information for your spreadsheets.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3">
                <AccordionTrigger className="text-left">
                  Can I import my existing Excel files?
                </AccordionTrigger>
                <AccordionContent>
                  Yes! You can import your existing Excel spreadsheets and
                  continue working with them. We also support exporting your
                  work back to Excel format, ensuring seamless compatibility
                  with your existing workflow.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-4">
                <AccordionTrigger className="text-left">
                  Is my data secure?
                </AccordionTrigger>
                <AccordionContent>
                  Absolutely. We take data security seriously. All your data is
                  encrypted in transit and at rest. Enterprise plans also
                  include SSO, advanced security features, and custom SLAs for
                  additional protection.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-5">
                <AccordionTrigger className="text-left">
                  Can multiple people work on the same spreadsheet?
                </AccordionTrigger>
                <AccordionContent>
                  Yes! Our Pro and Enterprise plans support real-time
                  collaboration. Multiple team members can work on the same
                  spreadsheet simultaneously, with changes syncing instantly
                  across all devices.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-6">
                <AccordionTrigger className="text-left">
                  What happens if I exceed my query limit?
                </AccordionTrigger>
                <AccordionContent>
                  If you exceed your monthly query limit, you'll be notified and
                  can upgrade to a higher plan. Free plan users can upgrade to
                  Pro, and Pro users can contact us for Enterprise options with
                  unlimited queries.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </section>

      {/* Stats Section */}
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
              <div className="space-y-1">
                <div className="text-5xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                  10K+
                </div>
                <p className="text-muted-foreground">Active Users</p>
              </div>
              <div className="space-y-1">
                <div className="text-5xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                  1M+
                </div>
                <p className="text-muted-foreground">Cells Filled</p>
              </div>
              <div className="space-y-1">
                <div className="text-5xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                  99.9%
                </div>
                <p className="text-muted-foreground">Uptime</p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t py-16 md:py-32">
        <div className="container mx-auto px-6">
          <div className="mx-auto max-w-5xl">
            <div className="text-center">
              <h2 className="text-balance text-4xl font-semibold lg:text-5xl">
                Ready to transform your spreadsheets?
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Join thousands of users who are already working smarter with AI
              </p>
              <div className="mt-12 flex flex-wrap justify-center gap-4">
                <Button asChild size="lg" className="text-lg px-8">
                  <Link to="/sign-up">
                    Start Free Today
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
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/30">
        <div className="container mx-auto px-6 py-12 md:py-16">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-8 md:grid-cols-4">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">AI Spreadsheet</h3>
                <p className="text-sm text-muted-foreground">
                  Automatically fill your spreadsheets with real-time data using
                  AI. Work smarter, not harder.
                </p>
                <div className="flex gap-4">
                  <Link
                    to="#"
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Twitter className="size-5" />
                  </Link>
                  <Link
                    to="#"
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Github className="size-5" />
                  </Link>
                  <Link
                    to="#"
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Linkedin className="size-5" />
                  </Link>
                </div>
              </div>
              <div className="space-y-4">
                <h4 className="text-sm font-semibold">Product</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <Link
                      to="#"
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Features
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="#"
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Pricing
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="#"
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Integrations
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="#"
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Updates
                    </Link>
                  </li>
                </ul>
              </div>
              <div className="space-y-4">
                <h4 className="text-sm font-semibold">Company</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <Link
                      to="#"
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      About
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="#"
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Blog
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="#"
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Careers
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="#"
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Contact
                    </Link>
                  </li>
                </ul>
              </div>
              <div className="space-y-4">
                <h4 className="text-sm font-semibold">Support</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <Link
                      to="#"
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Documentation
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="#"
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Help Center
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="#"
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="#"
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Terms of Service
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
            <div className="mt-12 border-t pt-8 text-center text-sm text-muted-foreground">
              <p>
                © {new Date().getFullYear()} AI Spreadsheet. All rights
                reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function HomeRedirect() {
  const navigate = useNavigate();
  const spreadsheets = useQuery(api.spreadsheetState.list);
  const createSpreadsheet = useMutation(api.spreadsheetState.create);
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateFirstSpreadsheet = async () => {
    setIsCreating(true);
    try {
      const id = await createSpreadsheet({ name: "New Spreadsheet" });
      navigate({ to: "/s/$spreadsheetId", params: { spreadsheetId: id } });
    } catch (error) {
      console.error("Error creating initial spreadsheet:", error);
      setIsCreating(false);
    }
  };

  useEffect(() => {
    if (spreadsheets === undefined) {
      return;
    }

    if (spreadsheets.length > 0) {
      // Redirect to first spreadsheet
      navigate({
        to: "/s/$spreadsheetId",
        params: { spreadsheetId: spreadsheets[0]._id },
      });
    }
  }, [spreadsheets, navigate]);

  if (spreadsheets === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center w-full mx-auto">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (spreadsheets.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center w-full">
        <div className="flex flex-col items-center gap-4">
          <h1 className="text-3xl font-bold">AI Spreadsheet</h1>
          <p className="text-muted-foreground">
            Create your first spreadsheet to get started
          </p>
          <Button
            onClick={handleCreateFirstSpreadsheet}
            disabled={isCreating}
            size="lg"
          >
            {isCreating ? "Creating..." : "Create Your First Spreadsheet"}
          </Button>
        </div>
      </div>
    );
  }

  return null;
}
