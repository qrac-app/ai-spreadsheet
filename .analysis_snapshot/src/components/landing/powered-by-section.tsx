import { InfiniteSlider } from "@/components/ui/infinite-slider";
import { ProgressiveBlur } from "@/components/ui/progressive-blur";
import { Clerk, Convex, Netlify } from "developer-icons";

const logos = [
  {
    name: "TanStack Start",
    href: "https://tanstack.com/start",
    src: "/tanstack-circle-logo.png",
    alt: "TanStack Start logo",
    type: "image" as const,
  },
  {
    name: "Convex",
    href: "https://www.convex.dev",
    component: Convex,
    type: "icon" as const,
  },
  {
    name: "CodeRabbit",
    href: "https://coderabbit.ai",
    src: "/coderabbit.png",
    alt: "CodeRabbit logo",
    type: "image" as const,
  },
  {
    name: "Netlify",
    href: "https://www.netlify.com",
    component: Netlify,
    type: "icon" as const,
  },
  {
    name: "Use Autumn",
    href: "https://www.useautumn.com",
    src: "https://framerusercontent.com/images/xHsZ5kesE5gHQhsj5s69gglY.png?width=53&height=85",
    alt: "Use Autumn logo",
    type: "image" as const,
  },
  {
    name: "Firecrawl",
    href: "https://www.firecrawl.dev",
    src: "https://www.firecrawl.dev/brand/firecrawl-logo.png",
    alt: "Firecrawl logo",
    type: "image" as const,
  },
  {
    name: "Sentry",
    href: "https://sentry.io",
    src: "/sentry.png",
    alt: "Sentry logo",
    type: "image" as const,
  },
  {
    name: "Clerk",
    href: "https://clerk.com",
    component: Clerk,
    type: "icon" as const,
  },
];

export function PoweredBySection() {
  return (
    <section className="bg-background overflow-hidden py-16">
      <div className="group relative m-auto max-w-7xl px-6">
        <div className="flex flex-col items-center md:flex-row">
          <div className="md:max-w-44 md:border-r md:pr-6">
            <p className="text-end text-sm">
              Powering the AI spreadsheet stack
            </p>
          </div>
          <div className="relative py-6 md:w-[calc(100%-11rem)]">
            <InfiniteSlider speedOnHover={32} speed={42} gap={102}>
              {logos.map((logo) => (
                <div
                  key={logo.name}
                  className="flex h-12 items-center justify-center"
                >
                  <a
                    href={logo.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={logo.name}
                  >
                    {logo.type === "image" ? (
                      <img
                        className="h-12 w-auto transition-all duration-200 hover:brightness-110"
                        src={logo.src}
                        alt={logo.alt}
                        height={48}
                        width="auto"
                      />
                    ) : (
                      <logo.component
                        className="h-12 w-auto transition-all duration-200 hover:brightness-110"
                        aria-hidden="true"
                      />
                    )}
                  </a>
                </div>
              ))}
            </InfiniteSlider>

            <div className="bg-linear-to-r from-background absolute inset-y-0 left-0 w-20"></div>
            <div className="bg-linear-to-l from-background absolute inset-y-0 right-0 w-20"></div>
            <ProgressiveBlur
              className="pointer-events-none absolute left-0 top-0 h-full w-20"
              direction="left"
              blurIntensity={1}
            />
            <ProgressiveBlur
              className="pointer-events-none absolute right-0 top-0 h-full w-20"
              direction="right"
              blurIntensity={1}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
