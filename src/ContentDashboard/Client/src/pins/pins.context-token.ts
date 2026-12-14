import type { ContentDashboardPinsContext } from "./pins.context.js";
import { UmbContextToken } from "@umbraco-cms/backoffice/context-api";

/**
 * The current user's pinned pages. A global context, so the My Content tab and the document actions
 * menu share one list and never disagree about what is pinned.
 */
export const CONTENT_DASHBOARD_PINS_CONTEXT = new UmbContextToken<ContentDashboardPinsContext>(
  "ContentDashboard.Context.Pins",
);
