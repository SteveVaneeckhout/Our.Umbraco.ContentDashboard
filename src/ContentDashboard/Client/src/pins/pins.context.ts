import { deletePinsByDocumentId, getPins, putPinsByDocumentId } from "../api/index.js";
import type { PinnedDocumentResponseModel } from "../api/index.js";
import { CONTENT_DASHBOARD_MAX_PINS } from "./constants.js";
import { CONTENT_DASHBOARD_PINS_CONTEXT } from "./pins.context-token.js";
import { UmbContextBase } from "@umbraco-cms/backoffice/class-api";
import type { UmbControllerHost } from "@umbraco-cms/backoffice/controller-api";
import { UmbArrayState } from "@umbraco-cms/backoffice/observable-api";
import { tryExecute } from "@umbraco-cms/backoffice/resources";

/**
 * Holds the current user's pinned pages and changes them.
 *
 * Nothing is requested until something asks: a global context is created when the backoffice
 * starts, which can be before the entrypoint has wired the API client to the auth context.
 */
export class ContentDashboardPinsContext extends UmbContextBase {
  #pins = new UmbArrayState<PinnedDocumentResponseModel>([], (pin) => pin.id);

  /** The pinned pages, sorted by name by the server. Call {@link load} to fill it. */
  readonly pins = this.#pins.asObservable();

  #loaded?: Promise<void>;

  constructor(host: UmbControllerHost) {
    super(host, CONTENT_DASHBOARD_PINS_CONTEXT);
  }

  /** Loads the pins the first time it is called; later calls reuse that answer. */
  load(): Promise<void> {
    return (this.#loaded ??= this.reload());
  }

  /** Fetches the pins again, e.g. after a page was renamed or published elsewhere. */
  async reload(): Promise<void> {
    const { data } = await tryExecute(this, getPins());
    if (data) {
      this.#pins.setValue(data);
    } else {
      // Try again next time rather than remembering a failure for the rest of the session.
      this.#loaded = undefined;
    }
  }

  /** Whether a page is pinned. Starts the first load if nothing has yet. */
  isPinned(unique: string) {
    this.load();
    return this.#pins.asObservablePart((pins) => pins.some((pin) => pin.id === unique));
  }

  /** Pins a page. Resolves to whether that worked; a failure has already been shown to the user. */
  async pin(unique: string): Promise<boolean> {
    const { error } = await tryExecute(this, putPinsByDocumentId({ path: { documentId: unique } }), {
      disableNotifications: false,
    });
    if (error) return false;
    await this.reload();
    return true;
  }

  /**
   * Pins several pages at once - the ones not pinned yet - and reloads once at the end.
   *
   * Pages beyond {@link CONTENT_DASHBOARD_MAX_PINS} are not sent at all, so a large selection does not
   * produce a wall of refused requests; the caller reports them as `overLimit`. Individual failures
   * are counted rather than notified one by one.
   */
  async pinMany(uniques: Array<string>): Promise<{ pinned: number; overLimit: number; failed: number }> {
    await this.load();
    const current = this.#pins.getValue();
    const toPin = [...new Set(uniques)].filter((unique) => !current.some((pin) => pin.id === unique));
    const room = Math.max(0, CONTENT_DASHBOARD_MAX_PINS - current.length);
    const sending = toPin.slice(0, room);

    let pinned = 0;
    let failed = 0;
    for (const unique of sending) {
      const { error } = await tryExecute(this, putPinsByDocumentId({ path: { documentId: unique } }));
      if (error) failed++;
      else pinned++;
    }

    if (sending.length) await this.reload();
    return { pinned, overLimit: toPin.length - sending.length, failed };
  }

  /** Unpins several pages at once and reloads once at the end. */
  async unpinMany(uniques: Array<string>): Promise<{ unpinned: number; failed: number }> {
    let unpinned = 0;
    let failed = 0;
    for (const unique of new Set(uniques)) {
      const { error } = await tryExecute(this, deletePinsByDocumentId({ path: { documentId: unique } }));
      if (error) {
        failed++;
      } else {
        unpinned++;
        this.#pins.removeOne(unique);
      }
    }

    await this.reload();
    return { unpinned, failed };
  }

  /** Unpins a page. Resolves to whether that worked; a failure has already been shown to the user. */
  async unpin(unique: string): Promise<boolean> {
    const { error } = await tryExecute(this, deletePinsByDocumentId({ path: { documentId: unique } }), {
      disableNotifications: false,
    });
    if (error) return false;
    // Drop it straight away so the UI does not wait for the round trip.
    this.#pins.removeOne(unique);
    await this.reload();
    return true;
  }
}

export { ContentDashboardPinsContext as api };
