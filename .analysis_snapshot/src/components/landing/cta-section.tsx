import { Link } from "@tanstack/react-router";
import { Button } from "../ui/button";
import { ArrowRight } from "lucide-react";

export function CtaSection() {
  return (
    <section className="border-t py-16 md:py-32">
      <div className="container mx-auto px-6">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <h2 className="text-balance text-4xl font-semibold lg:text-5xl">
              Transform the way you work.
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Build powerful AI workflows in a familiar spreadsheet interface. <strong>Free</strong> to start. Easy to use.
            </p>
            <div className="mt-12 flex flex-wrap justify-center gap-4">
              <Button asChild size="lg" className="text-lg px-8">
                <Link to="/sign-up">
                  Start Now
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
  );
}
