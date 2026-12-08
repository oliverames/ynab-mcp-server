import { initErrorReporting } from "./error-reporting.mjs";

if (globalThis.navigator?.userAgent !== "Cloudflare-Workers" && process.env.SENTRY_DSN) {
  await initErrorReporting();
}
