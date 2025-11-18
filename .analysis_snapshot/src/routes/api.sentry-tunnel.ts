import { createFileRoute } from "@tanstack/react-router";

// Build the Sentry envelope URL from the DSN in env so we don't hardcode anything.
// DSN format: https://<public_key>@<host>/<project_id>
const SENTRY_DSN = process.env.SENTRY_DSN || process.env.VITE_SENTRY_DSN;

let SENTRY_ENVELOPE_URL: string | undefined;

if (SENTRY_DSN) {
  try {
    const url = new URL(SENTRY_DSN);
    const projectId = url.pathname.replace(/^\//, "");
    SENTRY_ENVELOPE_URL = `https://${url.host}/api/${projectId}/envelope/`;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("[sentry] Invalid SENTRY_DSN/VITE_SENTRY_DSN", error);
  }
}

export const Route = createFileRoute("/api/sentry-tunnel")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const envelope = await request.text();

        try {
          if (SENTRY_ENVELOPE_URL) {
            await fetch(SENTRY_ENVELOPE_URL, {
              method: "POST",
              // We forward the raw envelope body; do not forward cookies
              body: envelope,
              headers: {
                "Content-Type": "application/x-sentry-envelope",
              },
            });
          } else {
            // eslint-disable-next-line no-console
            console.warn(
              "[sentry] Missing or invalid DSN; not forwarding event from tunnel",
            );
          }
        } catch (error) {
          // We intentionally swallow errors here to not break the app for users
          console.error("[sentry] Failed to forward event to Sentry", error);
        }

        return new Response(null, {
          status: 200,
        });
      },
    },
  },
});

