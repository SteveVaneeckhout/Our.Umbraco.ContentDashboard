/**
 * Language Alias: it
 * Language Int Name: Italian
 * Language Local Name: Italiano
 * Language Culture: it
 *
 * Typed as `Translation<ContentDashboardLocalizations>`, so leaving a key out of this file is a
 * build error rather than a silent fall back to English.
 */
import type { UmbLocalizationDictionary } from "@umbraco-cms/backoffice/localization-api";
import type { ContentDashboardLocalizations } from "./en.js";
import type { Translation } from "./types.js";

const it: Translation<ContentDashboardLocalizations> = {
  contentDashboardShared: {
    untitled: "(Senza titolo)",

    owner: "Proprietario",
    columnName: "Nome",
    filterByOwner: "Filtra per proprietario",

    ownerOption: (name: string, count: number) => `${name} (${count})`,
    me: "Io",

    transferredHeadline: "Proprietà trasferita",
    transferredMessage: (count: number) =>
      count === 1
        ? "1 pagina è passata al nuovo proprietario."
        : `${count} pagine sono passate al nuovo proprietario.`,
  },

  contentDashboardMyContent: {
    label: "I miei contenuti",
    description: "Pagine di cui sei proprietario, le ultime modificate per prime",

    columnType: "Tipo",
    columnStatus: "Stato",
    columnLastEdited: "Ultima modifica",

    selectedCount: (count: number) => (count === 1 ? "1 selezionata" : `${count} selezionate`),
    assignToMe: "Assegna a me",
    changeOwner: "Cambia proprietario…",
    totalPages: (count: number) => (count === 1 ? "1 pagina" : `${count} pagine`),

    empty: "Questo utente non è proprietario di nessuna pagina.",

    statusDraft: "Bozza",
    statusPendingChanges: "Modifiche in sospeso",
    statusPublished: "Pubblicato",
  },

  contentDashboardPins: {
    pin: "Fissa in I miei contenuti",
    unpin: "Rimuovi da I miei contenuti",

    headline: "Fissate",
    description: "Le pagine a cui torni spesso. Fissa qualsiasi pagina dal suo menu delle azioni.",
    createChild: "Crea pagina figlia",

    pinnedMessage: "Fissata in I miei contenuti.",
    unpinnedMessage: "Rimossa da I miei contenuti.",

    pinSelected: "Fissa",
    unpinSelected: "Rimuovi",
    pinnedSelectedMessage: (count: number) => (count === 1 ? "1 pagina fissata." : `${count} pagine fissate.`),
    unpinnedSelectedMessage: (count: number) => (count === 1 ? "1 pagina rimossa." : `${count} pagine rimosse.`),
    limitReachedMessage: (count: number, max: number) =>
      count === 1
        ? `1 pagina non è stata fissata: puoi fissare al massimo ${max} pagine.`
        : `${count} pagine non sono state fissate: puoi fissare al massimo ${max} pagine.`,
    notPinnedMessage: (count: number) =>
      count === 1 ? "Non è stato possibile fissare 1 pagina." : `Non è stato possibile fissare ${count} pagine.`,
  },

  contentDashboardScheduled: {
    label: "Pianificati",
    description: "Pubblicazioni e annullamenti di pubblicazione in arrivo, i più vicini per primi",

    columnAction: "Cosa succede",
    columnWhen: "Quando",
    columnCulture: "Lingua",

    actionPublish: "Pubblica",
    actionUnpublish: "Annulla pubblicazione",

    allCultures: "Tutte",
    everyone: "Tutti",

    upcomingChanges: (count: number) =>
      count === 1 ? "1 modifica in arrivo" : `${count} modifiche in arrivo`,

    empty: "Non è pianificata nessuna pubblicazione né annullamento di pubblicazione.",
  },

  contentDashboardOwnership: {
    label: "Proprietà",
    description: "Passa le pagine di un redattore che se ne va a qualcun altro",
    note: "Il trasferimento riassegna tutte le pagine di un utente. Non cambia la data dell'ultima modifica di quelle pagine.",

    columnEmail: "Email",
    columnPagesOwned: "Pagine possedute",

    refresh: "Aggiorna",
    transferAll: "Trasferisci tutto…",

    confirmHeadline: "Trasferire tutti i contenuti?",
    confirmContent: (count: number, name: string) =>
      count === 1
        ? `L'unica pagina di ${name} passerà all'utente che sceglierai dopo. L'operazione non si può annullare in un solo passaggio.`
        : `Tutte le ${count} pagine di ${name} passeranno all'utente che sceglierai dopo. L'operazione non si può annullare in un solo passaggio.`,
    confirmLabel: "Scegli il nuovo proprietario…",

    nothingToDoHeadline: "Niente da fare",
    nothingToDoMessage: "È già il proprietario attuale.",

    empty: "Nessuno è ancora proprietario di contenuti.",
  },
};

export default it satisfies UmbLocalizationDictionary;
