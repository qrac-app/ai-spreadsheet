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
              Ready to accelerate your Excel workflow?
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Join thousands of users who are already working faster with Acc-xcel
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
  );
}
