import { safeEvent } from "./safe-event.mjs";

export async function register() {
    if (!process.env.SENTRY_DSN) return;
    const Sentry = await import("@sentry/nextjs");
    Sentry.init({ dsn: process.env.SENTRY_DSN, defaultIntegrations: false, beforeSend: safeEvent });
}

export async function onRequestError(error) {
    if (!process.env.SENTRY_DSN) return;
    const Sentry = await import("@sentry/nextjs");
    Sentry.captureException(error);
}
