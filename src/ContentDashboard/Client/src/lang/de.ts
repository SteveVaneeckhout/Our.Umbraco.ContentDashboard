/**
 * Language Alias: de
 * Language Int Name: German
 * Language Local Name: Deutsch
 * Language Culture: de
 *
 * Typed as `Translation<ContentDashboardLocalizations>`, so leaving a key out of this file is a
 * build error rather than a silent fall back to English.
 */
import type { UmbLocalizationDictionary } from "@umbraco-cms/backoffice/localization-api";
import type { ContentDashboardLocalizations } from "./en.js";
import type { Translation } from "./types.js";

const de: Translation<ContentDashboardLocalizations> = {
  contentDashboardShared: {
    untitled: "(Ohne Titel)",

    owner: "Eigentümer",
    columnName: "Name",
    filterByOwner: "Nach Eigentümer filtern",

    ownerOption: (name: string, count: number) => `${name} (${count})`,
    me: "Ich",

    transferredHeadline: "Eigentum übertragen",
    transferredMessage: (count: number) =>
      count === 1
        ? "1 Seite wurde an den neuen Eigentümer übertragen."
        : `${count} Seiten wurden an den neuen Eigentümer übertragen.`,
  },

  contentDashboardMyContent: {
    label: "Meine Inhalte",
    description: "Seiten, die Ihnen gehören, zuletzt bearbeitete zuerst",

    columnType: "Typ",
    columnStatus: "Status",
    columnLastEdited: "Zuletzt bearbeitet",

    selectedCount: (count: number) => `${count} ausgewählt`,
    assignToMe: "Mir zuweisen",
    changeOwner: "Eigentümer ändern…",
    totalPages: (count: number) => (count === 1 ? "1 Seite" : `${count} Seiten`),

    empty: "Diesem Benutzer gehören keine Seiten.",

    statusDraft: "Entwurf",
    statusPendingChanges: "Ausstehende Änderungen",
    statusPublished: "Veröffentlicht",
  },

  contentDashboardPins: {
    pin: "An Meine Inhalte anheften",
    unpin: "Von Meine Inhalte lösen",

    headline: "Angeheftet",
    description: "Seiten, zu denen Sie immer wieder zurückkehren. Heften Sie jede Seite über ihr Aktionsmenü an.",
    createChild: "Unterseite erstellen",

    pinnedMessage: "An Meine Inhalte angeheftet.",
    unpinnedMessage: "Von Meine Inhalte gelöst.",

    pinSelected: "Anheften",
    unpinSelected: "Lösen",
    pinnedSelectedMessage: (count: number) => (count === 1 ? "1 Seite angeheftet." : `${count} Seiten angeheftet.`),
    unpinnedSelectedMessage: (count: number) => (count === 1 ? "1 Seite gelöst." : `${count} Seiten gelöst.`),
    limitReachedMessage: (count: number, max: number) =>
      count === 1
        ? `1 Seite wurde nicht angeheftet: Sie können höchstens ${max} Seiten anheften.`
        : `${count} Seiten wurden nicht angeheftet: Sie können höchstens ${max} Seiten anheften.`,
    notPinnedMessage: (count: number) =>
      count === 1 ? "1 Seite konnte nicht angeheftet werden." : `${count} Seiten konnten nicht angeheftet werden.`,
  },

  contentDashboardScheduled: {
    label: "Geplant",
    description: "Anstehende Veröffentlichungen und Zurücknahmen, nächste zuerst",

    columnAction: "Was passiert",
    columnWhen: "Wann",
    columnCulture: "Sprache",

    actionPublish: "Veröffentlichen",
    actionUnpublish: "Veröffentlichung zurücknehmen",

    allCultures: "Alle",
    everyone: "Alle",

    upcomingChanges: (count: number) =>
      count === 1 ? "1 anstehende Änderung" : `${count} anstehende Änderungen`,

    empty: "Es ist nichts zum Veröffentlichen oder Zurücknehmen geplant.",
  },

  contentDashboardOwnership: {
    label: "Eigentum",
    description: "Die Seiten eines ausscheidenden Redakteurs an jemand anderen übergeben",
    note: "Beim Übertragen wird jede Seite eines Benutzers neu zugewiesen. Wann diese Seiten zuletzt bearbeitet wurden, ändert sich dadurch nicht.",

    columnEmail: "E-Mail",
    columnPagesOwned: "Seiten im Besitz",

    refresh: "Aktualisieren",
    transferAll: "Alle übertragen…",

    confirmHeadline: "Alle Inhalte übertragen?",
    confirmContent: (count: number, name: string) =>
      count === 1
        ? `Die eine Seite von ${name} wird an den Benutzer übertragen, den Sie als Nächstes auswählen. Dies lässt sich nicht in einem Schritt rückgängig machen.`
        : `Alle ${count} Seiten von ${name} werden an den Benutzer übertragen, den Sie als Nächstes auswählen. Dies lässt sich nicht in einem Schritt rückgängig machen.`,
    confirmLabel: "Neuen Eigentümer auswählen…",

    nothingToDoHeadline: "Nichts zu tun",
    nothingToDoMessage: "Das ist bereits der aktuelle Eigentümer.",

    empty: "Noch gehören niemandem Inhalte.",
  },
};

export default de satisfies UmbLocalizationDictionary;
