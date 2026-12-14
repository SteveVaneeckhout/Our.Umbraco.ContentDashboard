/**
 * Language Alias: da
 * Language Int Name: Danish
 * Language Local Name: Dansk
 * Language Culture: da
 *
 * Typed as `Translation<ContentDashboardLocalizations>`, so leaving a key out of this file is a
 * build error rather than a silent fall back to English.
 */
import type { UmbLocalizationDictionary } from "@umbraco-cms/backoffice/localization-api";
import type { ContentDashboardLocalizations } from "./en.js";
import type { Translation } from "./types.js";

const da: Translation<ContentDashboardLocalizations> = {
  contentDashboardShared: {
    untitled: "(Uden navn)",

    owner: "Ejer",
    columnName: "Navn",
    filterByOwner: "Filtrer efter ejer",

    ownerOption: (name: string, count: number) => `${name} (${count})`,
    me: "Mig",

    transferredHeadline: "Ejerskab overdraget",
    transferredMessage: (count: number) =>
      count === 1 ? "1 side er flyttet til den nye ejer." : `${count} sider er flyttet til den nye ejer.`,
  },

  contentDashboardMyContent: {
    label: "Mit indhold",
    description: "Sider du ejer, senest redigeret først",

    columnType: "Type",
    columnStatus: "Status",
    columnLastEdited: "Sidst redigeret",

    selectedCount: (count: number) => `${count} valgt`,
    assignToMe: "Tildel til mig",
    changeOwner: "Skift ejer…",
    totalPages: (count: number) => (count === 1 ? "1 side" : `${count} sider`),

    empty: "Denne bruger ejer ingen sider.",

    statusDraft: "Kladde",
    statusPendingChanges: "Ikke-udgivne ændringer",
    statusPublished: "Udgivet",
  },

  contentDashboardPins: {
    pin: "Fastgør til Mit indhold",
    unpin: "Frigør fra Mit indhold",

    headline: "Fastgjort",
    description: "Sider, du ofte vender tilbage til. Fastgør enhver side fra dens handlingsmenu.",
    createChild: "Opret underside",

    pinnedMessage: "Fastgjort til Mit indhold.",
    unpinnedMessage: "Frigjort fra Mit indhold.",

    pinSelected: "Fastgør",
    unpinSelected: "Frigør",
    pinnedSelectedMessage: (count: number) => (count === 1 ? "1 side fastgjort." : `${count} sider fastgjort.`),
    unpinnedSelectedMessage: (count: number) => (count === 1 ? "1 side frigjort." : `${count} sider frigjort.`),
    limitReachedMessage: (count: number, max: number) =>
      count === 1
        ? `1 side blev ikke fastgjort: du kan højst fastgøre ${max} sider.`
        : `${count} sider blev ikke fastgjort: du kan højst fastgøre ${max} sider.`,
    notPinnedMessage: (count: number) =>
      count === 1 ? "1 side kunne ikke fastgøres." : `${count} sider kunne ikke fastgøres.`,
  },

  contentDashboardScheduled: {
    label: "Planlagt",
    description: "Kommende udgivelses- og afpubliceringsdatoer, førstkommende først",

    columnAction: "Hvad der sker",
    columnWhen: "Hvornår",
    columnCulture: "Sprog",

    actionPublish: "Udgiv",
    actionUnpublish: "Afpublicér",

    allCultures: "Alle",
    everyone: "Alle",

    upcomingChanges: (count: number) =>
      count === 1 ? "1 kommende ændring" : `${count} kommende ændringer`,

    empty: "Intet er planlagt til udgivelse eller afpublicering.",
  },

  contentDashboardOwnership: {
    label: "Ejerskab",
    description: "Overdrag en fratrædende redaktørs sider til en anden",
    note: "En overdragelse giver alle sider, som en bruger ejer, en ny ejer. Det ændrer ikke, hvornår siderne sidst blev redigeret.",

    columnEmail: "E-mail",
    columnPagesOwned: "Ejede sider",

    refresh: "Opdater",
    transferAll: "Overdrag alt…",

    confirmHeadline: "Overdrag alt indhold?",
    confirmContent: (count: number, name: string) =>
      count === 1
        ? `Den ene side, som ${name} ejer, overdrages til den bruger, du vælger i næste trin. Det kan ikke fortrydes i ét trin.`
        : `Alle ${count} sider, som ${name} ejer, overdrages til den bruger, du vælger i næste trin. Det kan ikke fortrydes i ét trin.`,
    confirmLabel: "Vælg ny ejer…",

    nothingToDoHeadline: "Intet at gøre",
    nothingToDoMessage: "Det er allerede den nuværende ejer.",

    empty: "Ingen ejer noget indhold endnu.",
  },
};

export default da satisfies UmbLocalizationDictionary;
