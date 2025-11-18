import * as Sentry from "@sentry/tanstackstart-react";

const dsn = process.env.SENTRY_DSN || process.env.VITE_SENTRY_DSN;

if (dsn) {
  // Helpful debug log so you can confirm this runs on the server
  // (remove once you see events in Sentry)
  // eslint-disable-next-line no-console
  console.log("[sentry] Initializing Sentry on server");

  Sentry.init({
    dsn,

    // Setting this option to true will send default PII data to Sentry.
    // For example, automatic IP address collection on events
    // https://docs.sentry.io/platforms/javascript/guides/tanstackstart-react/configuration/options/#sendDefaultPii
    sendDefaultPii: true,
  });
}

