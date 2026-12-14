/**
 * Language Alias: nb
 * Language Int Name: Norwegian Bokmål
 * Language Local Name: Norsk bokmål
 * Language Culture: nb
 *
 * Typed as `Translation<ContentDashboardLocalizations>`, so leaving a key out of this file is a
 * build error rather than a silent fall back to English.
 */
import type { UmbLocalizationDictionary } from "@umbraco-cms/backoffice/localization-api";
import type { ContentDashboardLocalizations } from "./en.js";
import type { Translation } from "./types.js";

const nb: Translation<ContentDashboardLocalizations> = {
  contentDashboardShared: {
    untitled: "(Uten navn)",

    owner: "Eier",
    columnName: "Navn",
    filterByOwner: "Filtrer etter eier",

    ownerOption: (name: string, count: number) => `${name} (${count})`,
    me: "Meg",

    transferredHeadline: "Eierskap overført",
    transferredMessage: (count: number) =>
      count === 1
        ? "1 side er flyttet til den nye eieren."
        : `${count} sider er flyttet til den nye eieren.`,
  },

  contentDashboardMyContent: {
    label: "Mitt innhold",
    description: "Sider du eier, sist redigert først",

    columnType: "Type",
    columnStatus: "Status",
    columnLastEdited: "Sist redigert",

    selectedCount: (count: number) => `${count} valgt`,
    assignToMe: "Tildel til meg",
    changeOwner: "Bytt eier…",
    totalPages: (count: number) => (count === 1 ? "1 side" : `${count} sider`),

    empty: "Denne brukeren eier ingen sider.",

    statusDraft: "Utkast",
    statusPendingChanges: "Upubliserte endringer",
    statusPublished: "Publisert",
  },

  contentDashboardScheduled: {
    label: "Planlagt",
    description: "Kommende publiserings- og avpubliseringsdatoer, nærmeste først",

    columnAction: "Hva som skjer",
    columnWhen: "Når",
    columnCulture: "Språk",

    actionPublish: "Publiser",
    actionUnpublish: "Avpubliser",

    allCultures: "Alle",
    everyone: "Alle",

    upcomingChanges: (count: number) =>
      count === 1 ? "1 kommende endring" : `${count} kommende endringer`,

    empty: "Ingenting er planlagt publisert eller avpublisert.",
  },

  contentDashboardOwnership: {
    label: "Eierskap",
    description: "Overfør sidene til en redaktør som slutter, til en annen",
    note: "En overføring gir alle sidene en bruker eier, en ny eier. Det endrer ikke når sidene sist ble redigert.",

    columnEmail: "E-post",
    columnPagesOwned: "Eide sider",

    refresh: "Oppdater",
    transferAll: "Overfør alt…",

    confirmHeadline: "Overføre alt innhold?",
    confirmContent: (count: number, name: string) =>
      count === 1
        ? `Den ene siden ${name} eier, overføres til brukeren du velger i neste steg. Dette kan ikke angres i ett steg.`
        : `Alle de ${count} sidene ${name} eier, overføres til brukeren du velger i neste steg. Dette kan ikke angres i ett steg.`,
    confirmLabel: "Velg ny eier…",

    nothingToDoHeadline: "Ingenting å gjøre",
    nothingToDoMessage: "Det er allerede den nåværende eieren.",

    empty: "Ingen eier noe innhold ennå.",
  },
};

export default nb satisfies UmbLocalizationDictionary;
