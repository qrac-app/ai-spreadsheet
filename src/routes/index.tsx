import { createFileRoute } from "@tanstack/react-router";
import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { Navbar } from "../components/landing/navbar";
import { HeroSection } from "../components/landing/hero-section";
import { LogoCloudSection } from "../components/landing/logo-cloud-section";
import { FeaturesSection } from "../components/landing/features-section";
import { HowItWorksSection } from "../components/landing/how-it-works-section";
import { PricingSection } from "../components/landing/pricing-section";
import { FaqSection } from "../components/landing/faq-section";
import { StatsSection } from "../components/landing/stats-section";
import { CtaSection } from "../components/landing/cta-section";
import { Footer } from "../components/landing/footer";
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
