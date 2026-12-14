import { getDocuments, getOwners, postTransfer } from "../api/index.js";
import type {
  ContentOwnerResponseModel,
  OwnedDocumentResponseModel,
  OwnedDocumentSortField,
  PinnedDocumentResponseModel,
  SortDirection,
} from "../api/index.js";
import { CONTENT_DASHBOARD_MAX_PINS } from "../pins/constants.js";
import { CONTENT_DASHBOARD_PINS_CONTEXT } from "../pins/pins.context-token.js";
import type { ContentDashboardPinsContext } from "../pins/pins.context.js";
import { formatAbsolute, formatRelative } from "../utils/format.js";
import { PAGE_SIZE, registerUserPicker, sharedDashboardStyles } from "./shared.js";
import { css, customElement, html, nothing, state } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import { UmbTextStyles } from "@umbraco-cms/backoffice/style";
import { tryExecute } from "@umbraco-cms/backoffice/resources";
import { UMB_CURRENT_USER_CONTEXT } from "@umbraco-cms/backoffice/current-user";
import {
  UMB_DOCUMENT_CREATE_OPTIONS_MODAL,
  UMB_DOCUMENT_ENTITY_TYPE,
  UMB_EDIT_DOCUMENT_WORKSPACE_PATH_PATTERN,
} from "@umbraco-cms/backoffice/document";
import { umbOpenModal } from "@umbraco-cms/backoffice/modal";
import { UMB_NOTIFICATION_CONTEXT } from "@umbraco-cms/backoffice/notification";
import type {
  UmbTableColumn,
  UmbTableConfig,
  UmbTableElement,
  UmbTableItem,
} from "@umbraco-cms/backoffice/components";

/** Maps a table column alias onto the sort field the API understands. */
const SORT_FIELD_BY_ALIAS: Record<string, OwnedDocumentSortField> = {
  name: "Name",
  updateDate: "UpdateDate",
};

@customElement("content-dashboard-my-content")
export class ContentDashboardMyContentElement extends UmbLitElement {
  @state() private _documents: Array<OwnedDocumentResponseModel> = [];
  @state() private _total = 0;
  @state() private _page = 1;
  @state() private _orderingColumn = "updateDate";
  @state() private _orderingDesc = true;
  @state() private _selection: Array<string> = [];
  @state() private _loading = true;

  /** The owner whose content is listed. Undefined until the current user resolves. */
  @state() private _ownerUnique?: string;
  @state() private _currentUserUnique?: string;
  @state() private _isAdmin = false;
  @state() private _owners: Array<ContentOwnerResponseModel> = [];

  /** The current user's pinned pages - always their own, whatever the owner filter says. */
  @state() private _pins: Array<PinnedDocumentResponseModel> = [];
  @state() private _bulkPinState?: "waiting";

  #notificationContext?: typeof UMB_NOTIFICATION_CONTEXT.TYPE;
  #pinsContext?: ContentDashboardPinsContext;
  #userPicker;
  /** Counts document requests, so a slow response never overwrites a newer one. */
  #request = 0;

  constructor() {
    super();

    this.#userPicker = registerUserPicker(this, "change-owner", (unique) => this.#transferTo(unique));

    this.consumeContext(UMB_NOTIFICATION_CONTEXT, (context) => {
      this.#notificationContext = context;
    });

    this.consumeContext(CONTENT_DASHBOARD_PINS_CONTEXT, (context) => {
      this.#pinsContext = context;
      // Opening the tab is a good moment to pick up renames and publishes made since the last load.
      context?.reload();
      this.observe(context?.pins, (pins) => (this._pins = pins ?? []), "_contentDashboardPins");
    });

    this.consumeContext(UMB_CURRENT_USER_CONTEXT, (context) => {
      this.observe(
        context?.currentUser,
        (currentUser) => {
          if (!currentUser) return;
          this._currentUserUnique = currentUser.unique;
          this._isAdmin = currentUser.isAdmin;
          // Only default the filter the first time - don't stomp on a filter the editor chose.
          this._ownerUnique ??= currentUser.unique;
          this.#loadDocuments();
          if (this._isAdmin) this.#loadOwners();
        },
        "_contentDashboardCurrentUser",
      );
    });
  }

  async #loadDocuments(): Promise<void> {
    if (!this._ownerUnique) return;

    const request = ++this.#request;
    this._loading = true;

    const { data } = await tryExecute(
      this,
      getDocuments({
        query: {
          ownerId: this._ownerUnique,
          skip: (this._page - 1) * PAGE_SIZE,
          take: PAGE_SIZE,
          orderBy: SORT_FIELD_BY_ALIAS[this._orderingColumn] ?? "UpdateDate",
          direction: (this._orderingDesc ? "Descending" : "Ascending") satisfies SortDirection,
        },
      }),
      { disableNotifications: false },
    );

    // A newer request (another page, sort or owner) has started since; its answer wins.
    if (request !== this.#request) return;

    // Handing over every page on the last page leaves it empty: step back to the new last page.
    const lastPage = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE_SIZE));
    if (data && this._page > lastPage) {
      this._page = lastPage;
      return this.#loadDocuments();
    }

    this._documents = data?.items ?? [];
    this._total = data?.total ?? 0;
    this._selection = [];
    this._loading = false;
  }

  async #loadOwners() {
    const { data } = await tryExecute(this, getOwners());
    this._owners = data ?? [];
  }

  async #transferTo(newOwnerId: string) {
    const documentIds = [...this._selection];
    if (!documentIds.length) return;

    const { data } = await tryExecute(
      this,
      postTransfer({ body: { documentIds, newOwnerId } }),
      { disableNotifications: false },
    );

    if (!data) return;

    this.#notificationContext?.peek("positive", {
      data: {
        headline: this.localize.term("contentDashboardShared_transferredHeadline"),
        message: this.localize.term("contentDashboardShared_transferredMessage", data.affectedCount),
      },
    });

    // Ownership counts feed the admin filter, so they are stale too.
    if (this._isAdmin) this.#loadOwners();
    await this.#loadDocuments();
  }

  async #togglePin(unique: string, event?: Event) {
    // The button sits inside a selectable row; a click on it must not also select the row.
    event?.stopPropagation();
    if (!this.#pinsContext) return;

    const pinned = this.#isPinned(unique);
    const ok = pinned ? await this.#pinsContext.unpin(unique) : await this.#pinsContext.pin(unique);
    if (!ok) return;

    this.#notificationContext?.peek("positive", {
      data: {
        message: this.localize.term(
          pinned ? "contentDashboardPins_unpinnedMessage" : "contentDashboardPins_pinnedMessage",
        ),
      },
    });
  }

  #isPinned(unique: string) {
    return this._pins.some((pin) => pin.id === unique);
  }

  async #onCreateChild(pin: PinnedDocumentResponseModel) {
    // Core's own create dialog, opened the way core's Create action opens it, so it offers exactly the
    // document types (and blueprints) allowed under this page. Picking one navigates to the editor.
    await umbOpenModal(this, UMB_DOCUMENT_CREATE_OPTIONS_MODAL, {
      data: {
        parent: { unique: pin.id, entityType: UMB_DOCUMENT_ENTITY_TYPE },
        documentType: { unique: pin.contentTypeId },
      },
    }).catch(() => undefined); // closing the dialog without choosing rejects; nothing to do then
  }

  #onAssignToMe = () => {
    if (this._currentUserUnique) this.#transferTo(this._currentUserUnique);
  };

  #onAssignToOther = () => {
    this.#userPicker.open({});
  };

  #onOwnerFilterChange = (event: Event) => {
    const value = (event.target as HTMLSelectElement).value;
    this._ownerUnique = value || this._currentUserUnique;
    this._page = 1;
    this.#loadDocuments();
  };

  #onOrdered = (event: Event) => {
    const table = event.target as UmbTableElement;
    this._orderingColumn = table.orderingColumn;
    this._orderingDesc = table.orderingDesc;
    this._page = 1;
    this.#loadDocuments();
  };

  #onSelectionChange = (event: Event) => {
    this._selection = [...(event.target as UmbTableElement).selection];
  };

  #onPageChange = (event: Event) => {
    this._page = (event.target as HTMLElement & { current: number }).current;
    this.#loadDocuments();
  };

  get #tableConfig(): UmbTableConfig {
    return { allowSelection: true, allowSelectAll: true };
  }

  get #tableColumns(): Array<UmbTableColumn> {
    return [
      { name: "", alias: "pin", width: "40px" },
      { name: this.localize.term("contentDashboardShared_columnName"), alias: "name", allowSorting: true },
      { name: this.localize.term("contentDashboardMyContent_columnType"), alias: "contentTypeAlias" },
      { name: this.localize.term("contentDashboardMyContent_columnStatus"), alias: "status" },
      {
        name: this.localize.term("contentDashboardMyContent_columnLastEdited"),
        alias: "updateDate",
        allowSorting: true,
      },
    ];
  }

  get #tableItems(): Array<UmbTableItem> {
    return this._documents.map((document) => ({
      id: document.id,
      icon: document.icon ?? "icon-document",
      data: [
        { columnAlias: "pin", value: this.#renderPinToggle(document.id) },
        {
          columnAlias: "name",
          value: html`<uui-button
            compact
            look="default"
            href=${UMB_EDIT_DOCUMENT_WORKSPACE_PATH_PATTERN.generateAbsolute({ unique: document.id })}
            label=${document.name || this.localize.term("contentDashboardShared_untitled")}></uui-button>`,
        },
        { columnAlias: "contentTypeAlias", value: html`<span class="muted">${document.contentTypeAlias}</span>` },
        { columnAlias: "status", value: this.#renderStatus(document) },
        {
          columnAlias: "updateDate",
          value: html`<span title=${formatAbsolute(this.localize, document.updateDate)}>
            ${formatRelative(this.localize, document.updateDate)}
          </span>`,
        },
      ],
    }));
  }

  #renderToolbar() {
    const selected = this._selection.length;

    return html`
      <div class="toolbar">
        ${this._isAdmin ? this.#renderOwnerFilter() : nothing}
        <span class="spacer"></span>
        ${selected
          ? html`<span class="muted count"
                >${this.localize.term("contentDashboardMyContent_selectedCount", selected)}</span
              >
              ${this.#renderPinSelected()}
              <uui-button
                look="secondary"
                label=${this.localize.term("contentDashboardMyContent_assignToMe")}
                @click=${this.#onAssignToMe}></uui-button>
              <uui-button
                look="primary"
                color="positive"
                label=${this.localize.term("contentDashboardMyContent_changeOwner")}
                @click=${this.#onAssignToOther}></uui-button>`
          : html`<span class="muted count"
              >${this.localize.term("contentDashboardMyContent_totalPages", this._total)}</span
            >`}
      </div>
    `;
  }

  /** Pin the selection - or, when every selected page is already pinned, unpin it. */
  #renderPinSelected() {
    const allPinned = this._selection.every((unique) => this.#isPinned(unique));
    const label = this.localize.term(allPinned ? "contentDashboardPins_unpinSelected" : "contentDashboardPins_pinSelected");

    return html`<uui-button
      class="pin-selected"
      look="secondary"
      label=${label}
      .state=${this._bulkPinState}
      ?disabled=${this._bulkPinState === "waiting"}
      @click=${allPinned ? this.#onUnpinSelected : this.#onPinSelected}>
      <uui-icon name=${allPinned ? "icon-wrong" : "icon-pushpin"}></uui-icon>
      ${label}
    </uui-button>`;
  }

  #onPinSelected = async () => {
    if (!this.#pinsContext || !this._selection.length) return;

    this._bulkPinState = "waiting";
    const { pinned, overLimit, failed } = await this.#pinsContext.pinMany(this._selection);
    this._bulkPinState = undefined;
    this._selection = [];

    const message = this.localize.term("contentDashboardPins_pinnedSelectedMessage", pinned);
    if (overLimit || failed) {
      const notPinned = overLimit + failed;
      this.#notificationContext?.peek("warning", {
        data: {
          message: `${message} ${this.localize.term(
            overLimit ? "contentDashboardPins_limitReachedMessage" : "contentDashboardPins_notPinnedMessage",
            notPinned,
            CONTENT_DASHBOARD_MAX_PINS,
          )}`,
        },
      });
    } else {
      this.#notificationContext?.peek("positive", { data: { message } });
    }
  };

  #onUnpinSelected = async () => {
    if (!this.#pinsContext || !this._selection.length) return;

    this._bulkPinState = "waiting";
    const { unpinned, failed } = await this.#pinsContext.unpinMany(this._selection);
    this._bulkPinState = undefined;
    this._selection = [];

    this.#notificationContext?.peek(failed ? "warning" : "positive", {
      data: { message: this.localize.term("contentDashboardPins_unpinnedSelectedMessage", unpinned) },
    });
  };

  #renderOwnerFilter() {
    const options = this._owners.map((owner) => ({
      name: this.localize.term("contentDashboardShared_ownerOption", owner.name, owner.documentCount),
      value: owner.id,
      selected: owner.id === this._ownerUnique,
    }));

    // /owners only lists users who own something, so an admin owning nothing would otherwise
    // have no option matching the filter and the select would show someone else's name.
    if (this._currentUserUnique && !options.some((option) => option.value === this._currentUserUnique)) {
      options.unshift({
        name: this.localize.term(
          "contentDashboardShared_ownerOption",
          this.localize.term("contentDashboardShared_me"),
          0,
        ),
        value: this._currentUserUnique,
        selected: this._ownerUnique === this._currentUserUnique,
      });
    }

    return html`
      <label for="owner-filter">${this.localize.term("contentDashboardShared_owner")}</label>
      <uui-select
        id="owner-filter"
        label=${this.localize.term("contentDashboardShared_filterByOwner")}
        .value=${this._ownerUnique ?? ""}
        .options=${options}
        @change=${this.#onOwnerFilterChange}></uui-select>
    `;
  }

  #renderBody() {
    if (this._loading) {
      return html`<div class="state"><uui-loader></uui-loader></div>`;
    }

    if (!this._documents.length) {
      return html`<div class="state">
        <span>${this.localize.term("contentDashboardMyContent_empty")}</span>
      </div>`;
    }

    return html`
      <div class="table-container">
        <uui-scroll-container>
          <umb-table
            .config=${this.#tableConfig}
            .columns=${this.#tableColumns}
            .items=${this.#tableItems}
            .selection=${this._selection}
            .orderingColumn=${this._orderingColumn}
            .orderingDesc=${this._orderingDesc}
            @ordered=${this.#onOrdered}
            @selected=${this.#onSelectionChange}
            @deselected=${this.#onSelectionChange}></umb-table>
        </uui-scroll-container>
      </div>
    `;
  }

  #renderPagination() {
    const totalPages = Math.ceil(this._total / PAGE_SIZE);
    if (totalPages <= 1) return nothing;

    return html`<div class="footer">
      <uui-pagination
        .current=${this._page}
        .total=${totalPages}
        @change=${this.#onPageChange}></uui-pagination>
    </div>`;
  }

  #renderPinToggle(unique: string) {
    const pinned = this.#isPinned(unique);
    const label = this.localize.term(pinned ? "contentDashboardPins_unpin" : "contentDashboardPins_pin");

    return html`<uui-button
      compact
      look=${pinned ? "secondary" : "default"}
      color=${pinned ? "positive" : "default"}
      class=${pinned ? "pin pinned" : "pin"}
      label=${label}
      title=${label}
      aria-pressed=${pinned ? "true" : "false"}
      @click=${(event: Event) => this.#togglePin(unique, event)}>
      <uui-icon name="icon-pushpin"></uui-icon>
    </uui-button>`;
  }

  get #pinnedTableColumns(): Array<UmbTableColumn> {
    return [
      { name: this.localize.term("contentDashboardShared_columnName"), alias: "name" },
      { name: this.localize.term("contentDashboardMyContent_columnType"), alias: "contentTypeAlias" },
      { name: this.localize.term("contentDashboardMyContent_columnStatus"), alias: "status" },
      { name: this.localize.term("contentDashboardMyContent_columnLastEdited"), alias: "updateDate" },
      { name: "", alias: "actions", align: "right" },
    ];
  }

  get #pinnedTableItems(): Array<UmbTableItem> {
    return this._pins.map((pin) => ({
      id: pin.id,
      icon: pin.icon ?? "icon-document",
      data: [
        {
          columnAlias: "name",
          value: html`<uui-button
            compact
            look="default"
            href=${UMB_EDIT_DOCUMENT_WORKSPACE_PATH_PATTERN.generateAbsolute({ unique: pin.id })}
            label=${pin.name || this.localize.term("contentDashboardShared_untitled")}></uui-button>`,
        },
        { columnAlias: "contentTypeAlias", value: html`<span class="muted">${pin.contentTypeAlias}</span>` },
        { columnAlias: "status", value: this.#renderStatus(pin) },
        {
          columnAlias: "updateDate",
          value: html`<span title=${formatAbsolute(this.localize, pin.updateDate)}>
            ${formatRelative(this.localize, pin.updateDate)}
          </span>`,
        },
        {
          columnAlias: "actions",
          value: html`<div class="pin-actions">
            ${pin.canCreateChild
              ? html`<uui-button
                  compact
                  look="secondary"
                  label=${this.localize.term("contentDashboardPins_createChild")}
                  @click=${() => this.#onCreateChild(pin)}>
                  <uui-icon name="icon-add"></uui-icon>
                  ${this.localize.term("contentDashboardPins_createChild")}
                </uui-button>`
              : nothing}
            <uui-button
              compact
              look="default"
              label=${this.localize.term("contentDashboardPins_unpin")}
              title=${this.localize.term("contentDashboardPins_unpin")}
              @click=${() => this.#togglePin(pin.id)}>
              <uui-icon name="icon-wrong"></uui-icon>
            </uui-button>
          </div>`,
        },
      ],
    }));
  }

  /** Nothing at all when there are no pins: the toggle in each row is how the feature is found. */
  #renderPinned() {
    if (!this._pins.length) return nothing;

    return html`
      <uui-box class="pinned" headline=${this.localize.term("contentDashboardPins_headline")}>
        <div slot="header-actions" class="muted">${this.localize.term("contentDashboardPins_description")}</div>
        <div class="table-container">
          <uui-scroll-container>
            <umb-table
              .config=${{ allowSelection: false }}
              .columns=${this.#pinnedTableColumns}
              .items=${this.#pinnedTableItems}></umb-table>
          </uui-scroll-container>
        </div>
      </uui-box>
    `;
  }

  override render() {
    return html`
      ${this.#renderPinned()}
      <uui-box headline=${this.localize.term("contentDashboardMyContent_label")}>
        <div slot="header-actions" class="muted">
          ${this.localize.term("contentDashboardMyContent_description")}
        </div>
        ${this.#renderToolbar()} ${this.#renderBody()} ${this.#renderPagination()}
      </uui-box>
    `;
  }

  /**
   * A method rather than a module-level function, because a status tag is text and text needs the
   * element's localization controller.
   */
  #renderStatus(document: Pick<OwnedDocumentResponseModel, "published" | "edited">) {
    if (!document.published) {
      return html`<uui-tag color="danger" look="secondary"
        >${this.localize.term("contentDashboardMyContent_statusDraft")}</uui-tag
      >`;
    }

    return document.edited
      ? html`<uui-tag color="warning" look="secondary"
          >${this.localize.term("contentDashboardMyContent_statusPendingChanges")}</uui-tag
        >`
      : html`<uui-tag color="positive" look="secondary"
          >${this.localize.term("contentDashboardMyContent_statusPublished")}</uui-tag
        >`;
  }

  static override styles = [
    UmbTextStyles,
    sharedDashboardStyles,
    css`
      uui-select {
        min-width: 220px;
      }

      uui-box.pinned {
        margin-bottom: var(--uui-size-layout-1);
      }

      .pin-actions {
        display: flex;
        justify-content: flex-end;
        gap: var(--uui-size-space-2);
      }

      .pin:not(.pinned) {
        opacity: 0.45;
      }

      .pin:not(.pinned):hover,
      .pin:not(.pinned):focus-within {
        opacity: 1;
      }
    `,
  ];
}

export default ContentDashboardMyContentElement;

declare global {
  interface HTMLElementTagNameMap {
    "content-dashboard-my-content": ContentDashboardMyContentElement;
  }
}
