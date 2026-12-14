import { CONTENT_DASHBOARD_PINS_CONTEXT } from "./pins.context-token.js";
import { UmbEntityActionBase } from "@umbraco-cms/backoffice/entity-action";
import { UmbLocalizationController } from "@umbraco-cms/backoffice/localization-api";
import { UMB_NOTIFICATION_CONTEXT } from "@umbraco-cms/backoffice/notification";

/** "Unpin from My Content" in a document's actions menu. */
export class ContentDashboardUnpinEntityAction extends UmbEntityActionBase<never> {
  #localize = new UmbLocalizationController(this);

  override async execute() {
    const unique = this.args.unique;
    // Resolve both contexts before the request: the actions menu closes on click and takes this
    // action's host with it, so a context asked for afterwards may never arrive.
    const [pins, notifications] = await Promise.all([
      this.getContext(CONTENT_DASHBOARD_PINS_CONTEXT),
      this.getContext(UMB_NOTIFICATION_CONTEXT),
    ]);
    if (!unique || !pins) return;

    if (!(await pins.unpin(unique))) return;

    notifications?.peek("positive", {
      data: { message: this.#localize.term("contentDashboardPins_unpinnedMessage") },
    });
  }
}

export { ContentDashboardUnpinEntityAction as api };
