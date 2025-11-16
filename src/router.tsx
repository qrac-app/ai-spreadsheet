import { createRouter } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { routerWithQueryClient } from "@tanstack/react-router-with-query";
import { ConvexQueryClient } from "@convex-dev/react-query";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { routeTree } from "./routeTree.gen";
import { ClerkProvider, useAuth } from "@clerk/clerk-react";
import * as Sentry from "@sentry/tanstackstart-react";

export function getRouter() {
  const CONVEX_URL = (import.meta as any).env.VITE_CONVEX_URL!;
  if (!CONVEX_URL) {
    console.error("missing envar VITE_CONVEX_URL");
  }
  const convexQueryClient = new ConvexQueryClient(CONVEX_URL);

  const queryClient: QueryClient = new QueryClient({
    defaultOptions: {
      queries: {
        queryKeyHashFn: convexQueryClient.hashFn(),
        queryFn: convexQueryClient.queryFn(),
      },
    },
  });
  convexQueryClient.connect(queryClient);

  const router = routerWithQueryClient(
    createRouter({
      routeTree,
      defaultPreload: "intent",
      context: { queryClient },
      scrollRestoration: true,
      Wrap: ({ children }) => (
        <ClerkProvider
          publishableKey={import.meta.env.VITE_CLERK_PUBLISHABLE_KEY!}
          afterSignOutUrl="/"
        >
          <ConvexProviderWithClerk
            client={convexQueryClient.convexClient}
            useAuth={useAuth}
          >
            {children}
          </ConvexProviderWithClerk>
        </ClerkProvider>
      ),
    }),
    queryClient
  );

  // Initialize Sentry on the client only using the DSN from env
  const SENTRY_DSN = (import.meta as any).env.VITE_SENTRY_DSN as
    | string
    | undefined;

  if (!router.isServer && SENTRY_DSN) {
    Sentry.init({
      dsn: SENTRY_DSN,
      // Route Sentry traffic through our own backend to avoid ad blockers
      // https://docs.sentry.io/platforms/javascript/guides/tanstackstart-react/#step-4-avoid-ad-blockers-with-tunneling
      tunnel: "/api/sentry-tunnel",
      // Adds request headers and IP for users, for more info visit:
      // https://docs.sentry.io/platforms/javascript/guides/tanstackstart-react/configuration/options/#sendDefaultPii
      sendDefaultPii: true,
      integrations: [
        // Enable tracing that is aware of TanStack Router navigation
        Sentry.tanstackRouterBrowserTracingIntegration(router),
      ],
      // Capture 100% of transactions for tracing in development.
      // We recommend adjusting this value in production.
      // Learn more at:
      // https://docs.sentry.io/platforms/javascript/configuration/options/#traces-sample-rate
      tracesSampleRate: 1.0,
    });
  }

  return router;
}
