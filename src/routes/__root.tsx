import { HeadContent, Scripts } from "@tanstack/react-router";
import { useConvexAuth } from "convex/react";
import { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext } from "@tanstack/react-router";
import { getThemeServerFn } from "../lib/theme";
import { ThemeProvider } from "../components/theme-provider";
import { AutumnWrapper } from "../components/autumn-wrapper";

import appCss from "../styles.css?url";

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  loader: () => getThemeServerFn(),
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: "Acc-xcel - Excel Accelerated by AI",
      },
    ],
    links: [
      {
        rel: "icon",
        href: "/accexcl-logo.png",
        type: "image/png",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      {
        rel: "preconnect",
        href: "https://fonts.googleapis.com",
      },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@100..900&family=Geist+Sans:wght@100..900&family=Geist+Mono:wght@100..900&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500;1,600;1,700&family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&display=swap",
      },
    ],
  }),

  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  const theme = Route.useLoaderData();
  return (
    <html
      className={theme}
      lang="en"
      style={{ scrollBehavior: "smooth" }}
      suppressHydrationWarning
    >
      <head>
        <HeadContent />
      </head>
      <body>
        <ThemeProvider theme={theme}>
          <AutumnWrapper>
            <AuthenticatedLayout>{children}</AuthenticatedLayout>
          </AutumnWrapper>
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  );
}

function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const { isLoading } = useConvexAuth();

  // Wait for Convex auth to load before deciding whether to show sidebar
  // This prevents SidebarProvider from being missing when SidebarTrigger renders
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return <>{children}</>;
}
