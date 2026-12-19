import * as Sentry from "@sentry/nextjs";
import { safeEvent } from "./safe-event.mjs";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
if (dsn) {
    Sentry.init({
        dsn,
        integrations: defaults => defaults.filter(item => ["GlobalHandlers", "Dedupe"].includes(item.name)),
        beforeSend: safeEvent,
    });
}
