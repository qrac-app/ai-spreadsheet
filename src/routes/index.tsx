import { createFileRoute } from "@tanstack/react-router";
import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { Navbar } from "../components/navbar";
import { HeroSection } from "../components/hero-section";
import { LogoCloudSection } from "../components/logo-cloud-section";
import { FeaturesSection } from "../components/features-section";
import { HowItWorksSection } from "../components/how-it-works-section";
import { PricingSection } from "../components/pricing-section";
import { FaqSection } from "../components/faq-section";
import { StatsSection } from "../components/stats-section";
import { CtaSection } from "../components/cta-section";
import { Footer } from "../components/footer";
import { HomeRedirect } from "../components/home-redirect";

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

function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <LogoCloudSection />
      <FeaturesSection />
      <HowItWorksSection />
      <PricingSection />
      <FaqSection />
      <StatsSection />
      <CtaSection />
      <Footer />
    </div>
  );
}
