import { CONTENT_DASHBOARD_IS_PINNED_CONDITION_ALIAS } from "./constants.js";
import { UMB_DOCUMENT_ENTITY_TYPE, UMB_USER_PERMISSION_DOCUMENT_READ } from "@umbraco-cms/backoffice/document";
import { UMB_ENTITY_IS_NOT_TRASHED_CONDITION_ALIAS } from "@umbraco-cms/backoffice/recycle-bin";

// Pin and Unpin share every condition but the last, which makes exactly one of them show for a page.
// There is deliberately no section condition: the actions belong wherever a document's actions menu
// appears - the tree's "..." menu and the document workspace alike.
const documentActionConditions = [
  { alias: "Umb.Condition.UserPermission.Document", allOf: [UMB_USER_PERMISSION_DOCUMENT_READ] },
  { alias: UMB_ENTITY_IS_NOT_TRASHED_CONDITION_ALIAS },
] as const;

export const manifests: Array<UmbExtensionManifest> = [
  {
    name: "Content Dashboard Pins Context",
    alias: "ContentDashboard.GlobalContext.Pins",
    type: "globalContext",
    api: () => import("./pins.context.js"),
  },
  {
    name: "Content Dashboard Is Pinned Condition",
    alias: CONTENT_DASHBOARD_IS_PINNED_CONDITION_ALIAS,
    type: "condition",
    api: () => import("./is-pinned.condition.js"),
  },
  {
    name: "Content Dashboard Pin Document",
    alias: "ContentDashboard.EntityAction.Document.Pin",
    type: "entityAction",
    kind: "default",
    forEntityTypes: [UMB_DOCUMENT_ENTITY_TYPE],
    api: () => import("./pin.action.js"),
    weight: 90,
    meta: {
      icon: "icon-pushpin",
      label: "#contentDashboardPins_pin",
    },
    conditions: [
      ...documentActionConditions,
      { alias: CONTENT_DASHBOARD_IS_PINNED_CONDITION_ALIAS, match: false },
    ],
  },
  {
    name: "Content Dashboard Unpin Document",
    alias: "ContentDashboard.EntityAction.Document.Unpin",
    type: "entityAction",
    kind: "default",
    forEntityTypes: [UMB_DOCUMENT_ENTITY_TYPE],
    api: () => import("./unpin.action.js"),
    weight: 90,
    meta: {
      icon: "icon-wrong",
      label: "#contentDashboardPins_unpin",
    },
    conditions: [
      ...documentActionConditions,
      { alias: CONTENT_DASHBOARD_IS_PINNED_CONDITION_ALIAS, match: true },
    ],
  },
];
