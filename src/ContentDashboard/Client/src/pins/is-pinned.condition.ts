import type { CONTENT_DASHBOARD_IS_PINNED_CONDITION_ALIAS } from "./constants.js";
import { CONTENT_DASHBOARD_PINS_CONTEXT } from "./pins.context-token.js";
import type { ContentDashboardPinsContext } from "./pins.context.js";
import { UMB_ENTITY_CONTEXT } from "@umbraco-cms/backoffice/entity";
import { UmbConditionBase } from "@umbraco-cms/backoffice/extension-registry";
import type {
  UmbConditionConfigBase,
  UmbConditionControllerArguments,
  UmbExtensionCondition,
} from "@umbraco-cms/backoffice/extension-api";
import type { UmbControllerHost } from "@umbraco-cms/backoffice/controller-api";

export interface ContentDashboardIsPinnedConditionConfig
  extends UmbConditionConfigBase<typeof CONTENT_DASHBOARD_IS_PINNED_CONDITION_ALIAS> {
  /** `true` permits when the entity is pinned, `false` when it is not. */
  match: boolean;
}

declare global {
  interface UmbExtensionConditionConfigMap {
    ContentDashboardIsPinnedConditionConfig: ContentDashboardIsPinnedConditionConfig;
  }
}

/**
 * Whether the entity in context is one of the current user's pinned pages. One condition serves both
 * the Pin and the Unpin action, through `match`, so exactly one of them is ever offered.
 */
export class ContentDashboardIsPinnedCondition
  extends UmbConditionBase<ContentDashboardIsPinnedConditionConfig>
  implements UmbExtensionCondition
{
  #pins?: ContentDashboardPinsContext;
  #unique?: string;

  constructor(
    host: UmbControllerHost,
    args: UmbConditionControllerArguments<ContentDashboardIsPinnedConditionConfig>,
  ) {
    super(host, args);

    this.consumeContext(UMB_ENTITY_CONTEXT, (context) => {
      this.observe(
        context?.unique,
        (unique) => {
          this.#unique = unique ?? undefined;
          this.#observePinned();
        },
        "_contentDashboardEntityUnique",
      );
    });

    this.consumeContext(CONTENT_DASHBOARD_PINS_CONTEXT, (context) => {
      this.#pins = context;
      this.#observePinned();
    });
  }

  #observePinned() {
    if (!this.#pins || !this.#unique) {
      this.removeUmbControllerByAlias("_contentDashboardIsPinned");
      return;
    }

    this.observe(
      this.#pins.isPinned(this.#unique),
      (isPinned) => {
        this.permitted = isPinned === this.config.match;
      },
      "_contentDashboardIsPinned",
    );
  }
}

export { ContentDashboardIsPinnedCondition as api };
