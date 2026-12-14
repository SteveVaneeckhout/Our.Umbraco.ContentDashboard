/**
 * The most pages one user can pin. Mirrors `IContentPinService.MaxPins` on the server, which enforces
 * it; the client only uses it to avoid sending requests it knows will be refused.
 */
export const CONTENT_DASHBOARD_MAX_PINS = 50;

/** Kept apart from the condition itself, so the manifest can name it without loading the condition early. */
export const CONTENT_DASHBOARD_IS_PINNED_CONDITION_ALIAS = "ContentDashboard.Condition.Document.IsPinned";
