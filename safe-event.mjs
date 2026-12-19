// Build a fresh report so URLs, messages, cookies and breadcrumbs stay local.
export function safeEvent(event) {
    const error = event.exception?.values?.[0];
    if (!error) return null;
    const frames = error.stacktrace?.frames?.map(frame => ({
        filename: frame.filename?.match(/[\w.-]+\.[cm]?[jt]s$/)?.[0] ?? "unknown",
        lineno: frame.lineno,
        colno: frame.colno,
    }));
    const type = ["TypeError", "ReferenceError", "RangeError"].includes(error.type) ? error.type : "Error";
    return {
        type: event.type,
        event_id: event.event_id,
        tags: { service: typeof window === "undefined" ? "dashboard" : "browser" },
        exception: { values: [{ type, value: "Dashboard error", stacktrace: { frames } }] },
    };
}
