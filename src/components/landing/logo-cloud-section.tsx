export function LogoCloudSection() {
  const logos = [
    {
      src: "https://html.tailus.io/blocks/customers/nvidia.svg",
      alt: "Nvidia Logo",
      height: "20",
      heightClass: "h-5",
    },
    {
      src: "https://html.tailus.io/blocks/customers/column.svg",
      alt: "Column Logo",
      height: "16",
      heightClass: "h-4",
    },
    {
      src: "https://html.tailus.io/blocks/customers/github.svg",
      alt: "GitHub Logo",
      height: "16",
      heightClass: "h-4",
    },
    {
      src: "https://html.tailus.io/blocks/customers/nike.svg",
      alt: "Nike Logo",
      height: "20",
      heightClass: "h-5",
    },
    {
      src: "https://html.tailus.io/blocks/customers/lemonsqueezy.svg",
      alt: "Lemon Squeezy Logo",
      height: "20",
      heightClass: "h-5",
    },
    {
      src: "https://html.tailus.io/blocks/customers/laravel.svg",
      alt: "Laravel Logo",
      height: "16",
      heightClass: "h-4",
    },
    {
      src: "https://html.tailus.io/blocks/customers/lilly.svg",
      alt: "Lilly Logo",
      height: "28",
      heightClass: "h-7",
    },
    {
      src: "https://html.tailus.io/blocks/customers/openai.svg",
      alt: "OpenAI Logo",
      height: "24",
      heightClass: "h-6",
    },
  ];

  return (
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
                {logos.map((logo, index) => (
                  <div key={index} className="flex">
                    <img
                      className={`mx-auto ${logo.heightClass} w-fit dark:invert opacity-60`}
                      src={logo.src}
                      alt={logo.alt}
                      height={logo.height}
                      width="auto"
                    />
                  </div>
                ))}
              </div>
              {/* Duplicate set for seamless loop */}
              <div className="flex shrink-0 items-center gap-28">
                {logos.map((logo, index) => (
                  <div key={index} className="flex">
                    <img
                      className={`mx-auto ${logo.heightClass} w-fit dark:invert opacity-60`}
                      src={logo.src}
                      alt={logo.alt}
                      height={logo.height}
                      width="auto"
                    />
                  </div>
                ))}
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
  );
}
