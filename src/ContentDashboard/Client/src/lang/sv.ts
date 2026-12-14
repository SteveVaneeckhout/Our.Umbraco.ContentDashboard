/**
 * Language Alias: sv
 * Language Int Name: Swedish
 * Language Local Name: Svenska
 * Language Culture: sv
 *
 * Typed as `Translation<ContentDashboardLocalizations>`, so leaving a key out of this file is a
 * build error rather than a silent fall back to English.
 */
import type { UmbLocalizationDictionary } from "@umbraco-cms/backoffice/localization-api";
import type { ContentDashboardLocalizations } from "./en.js";
import type { Translation } from "./types.js";

const sv: Translation<ContentDashboardLocalizations> = {
  contentDashboardShared: {
    untitled: "(Namnlös)",

    owner: "Ägare",
    columnName: "Namn",
    filterByOwner: "Filtrera efter ägare",

    ownerOption: (name: string, count: number) => `${name} (${count})`,
    me: "Jag",

    transferredHeadline: "Ägarskap överfört",
    transferredMessage: (count: number) =>
      count === 1
        ? "1 sida har flyttats till den nya ägaren."
        : `${count} sidor har flyttats till den nya ägaren.`,
  },

  contentDashboardMyContent: {
    label: "Mitt innehåll",
    description: "Sidor du äger, senast redigerade först",

    columnType: "Typ",
    columnStatus: "Status",
    columnLastEdited: "Senast redigerad",

    selectedCount: (count: number) => (count === 1 ? "1 vald" : `${count} valda`),
    assignToMe: "Tilldela mig",
    changeOwner: "Byt ägare…",
    totalPages: (count: number) => (count === 1 ? "1 sida" : `${count} sidor`),

    empty: "Den här användaren äger inga sidor.",

    statusDraft: "Utkast",
    statusPendingChanges: "Opublicerade ändringar",
    statusPublished: "Publicerad",
  },

  contentDashboardPins: {
    pin: "Fäst i Mitt innehåll",
    unpin: "Lossa från Mitt innehåll",

    headline: "Fästa",
    description: "Sidor du ofta återvänder till. Fäst valfri sida från dess åtgärdsmeny.",
    createChild: "Skapa undersida",

    pinnedMessage: "Fäst i Mitt innehåll.",
    unpinnedMessage: "Lossad från Mitt innehåll.",

    pinSelected: "Fäst",
    unpinSelected: "Lossa",
    pinnedSelectedMessage: (count: number) => (count === 1 ? "1 sida fäst." : `${count} sidor fästa.`),
    unpinnedSelectedMessage: (count: number) => (count === 1 ? "1 sida lossad." : `${count} sidor lossade.`),
    limitReachedMessage: (count: number, max: number) =>
      count === 1
        ? `1 sida fästes inte: du kan fästa högst ${max} sidor.`
        : `${count} sidor fästes inte: du kan fästa högst ${max} sidor.`,
    notPinnedMessage: (count: number) =>
      count === 1 ? "1 sida kunde inte fästas." : `${count} sidor kunde inte fästas.`,
  },

  contentDashboardScheduled: {
    label: "Schemalagt",
    description: "Kommande publicerings- och avpubliceringsdatum, närmast först",

    columnAction: "Vad som händer",
    columnWhen: "När",
    columnCulture: "Språk",

    actionPublish: "Publicera",
    actionUnpublish: "Avpublicera",

    allCultures: "Alla",
    everyone: "Alla",

    upcomingChanges: (count: number) =>
      count === 1 ? "1 kommande ändring" : `${count} kommande ändringar`,

    empty: "Inget är schemalagt att publiceras eller avpubliceras.",
  },

  contentDashboardOwnership: {
    label: "Ägarskap",
    description: "Lämna över en avgående redaktörs sidor till någon annan",
    note: "En överföring ger alla sidor som en användare äger en ny ägare. Den ändrar inte när sidorna senast redigerades.",

    columnEmail: "E-post",
    columnPagesOwned: "Ägda sidor",

    refresh: "Uppdatera",
    transferAll: "Överför allt…",

    confirmHeadline: "Överföra allt innehåll?",
    confirmContent: (count: number, name: string) =>
      count === 1
        ? `Den enda sidan som ${name} äger överförs till den användare du väljer härnäst. Det går inte att ångra i ett steg.`
        : `Alla ${count} sidor som ${name} äger överförs till den användare du väljer härnäst. Det går inte att ångra i ett steg.`,
    confirmLabel: "Välj ny ägare…",

    nothingToDoHeadline: "Inget att göra",
    nothingToDoMessage: "Det är redan den nuvarande ägaren.",

    empty: "Ingen äger något innehåll än.",
  },
};

export default sv satisfies UmbLocalizationDictionary;
