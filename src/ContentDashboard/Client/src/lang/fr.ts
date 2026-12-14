/**
 * Language Alias: fr
 * Language Int Name: French
 * Language Local Name: Français
 * Language Culture: fr
 *
 * Typed as `Translation<ContentDashboardLocalizations>`, so leaving a key out of this file is a
 * build error rather than a silent fall back to English.
 *
 * French takes the singular for 0 as well as 1, hence `count <= 1` on the labels a zero can reach.
 */
import type { UmbLocalizationDictionary } from "@umbraco-cms/backoffice/localization-api";
import type { ContentDashboardLocalizations } from "./en.js";
import type { Translation } from "./types.js";

const fr: Translation<ContentDashboardLocalizations> = {
  contentDashboardShared: {
    untitled: "(Sans titre)",

    owner: "Propriétaire",
    columnName: "Nom",
    filterByOwner: "Filtrer par propriétaire",

    ownerOption: (name: string, count: number) => `${name} (${count})`,
    me: "Moi",

    transferredHeadline: "Propriété transférée",
    transferredMessage: (count: number) =>
      count === 1
        ? "1 page a été confiée à son nouveau propriétaire."
        : `${count} pages ont été confiées à leur nouveau propriétaire.`,
  },

  contentDashboardMyContent: {
    label: "Mon contenu",
    description: "Les pages dont vous êtes propriétaire, les plus récemment modifiées en premier",

    columnType: "Type",
    columnStatus: "Statut",
    columnLastEdited: "Dernière modification",

    selectedCount: (count: number) => (count <= 1 ? `${count} sélectionnée` : `${count} sélectionnées`),
    assignToMe: "M'attribuer",
    changeOwner: "Changer de propriétaire…",
    totalPages: (count: number) => (count <= 1 ? `${count} page` : `${count} pages`),

    empty: "Cet utilisateur n'est propriétaire d'aucune page.",

    statusDraft: "Brouillon",
    statusPendingChanges: "Modifications en attente",
    statusPublished: "Publié",
  },

  contentDashboardPins: {
    pin: "Épingler dans Mon contenu",
    unpin: "Désépingler de Mon contenu",

    headline: "Épinglées",
    description: "Les pages auxquelles vous revenez souvent. Épinglez n'importe quelle page depuis son menu d'actions.",
    createChild: "Créer une page enfant",

    pinnedMessage: "Épinglée dans Mon contenu.",
    unpinnedMessage: "Désépinglée de Mon contenu.",

    pinSelected: "Épingler",
    unpinSelected: "Désépingler",
    pinnedSelectedMessage: (count: number) => (count <= 1 ? `${count} page épinglée.` : `${count} pages épinglées.`),
    unpinnedSelectedMessage: (count: number) =>
      count <= 1 ? `${count} page désépinglée.` : `${count} pages désépinglées.`,
    limitReachedMessage: (count: number, max: number) =>
      count <= 1
        ? `${count} page n'a pas été épinglée. Vous pouvez épingler au maximum ${max} pages.`
        : `${count} pages n'ont pas été épinglées. Vous pouvez épingler au maximum ${max} pages.`,
    notPinnedMessage: (count: number) =>
      count <= 1 ? `${count} page n'a pas pu être épinglée.` : `${count} pages n'ont pas pu être épinglées.`,
  },

  contentDashboardScheduled: {
    label: "Planifié",
    description: "Publications et dépublications à venir, les plus proches en premier",

    columnAction: "Action",
    columnWhen: "Quand",
    columnCulture: "Langue",

    actionPublish: "Publier",
    actionUnpublish: "Dépublier",

    allCultures: "Toutes",
    everyone: "Tout le monde",

    upcomingChanges: (count: number) =>
      count <= 1 ? `${count} modification à venir` : `${count} modifications à venir`,

    empty: "Aucune publication ni dépublication n'est planifiée.",
  },

  contentDashboardOwnership: {
    label: "Propriété",
    description: "Confier les pages d'un rédacteur qui part à quelqu'un d'autre",
    note: "Le transfert réattribue toutes les pages dont un utilisateur est propriétaire. Il ne change pas la date de leur dernière modification.",

    columnEmail: "E-mail",
    columnPagesOwned: "Pages détenues",

    refresh: "Actualiser",
    transferAll: "Tout transférer…",

    confirmHeadline: "Transférer tout le contenu ?",
    confirmContent: (count: number, name: string) =>
      count === 1
        ? `L'unique page de ${name} sera confiée à l'utilisateur que vous choisirez ensuite. Cette opération ne peut pas être annulée en une seule étape.`
        : `Les ${count} pages de ${name} seront confiées à l'utilisateur que vous choisirez ensuite. Cette opération ne peut pas être annulée en une seule étape.`,
    confirmLabel: "Choisir le nouveau propriétaire…",

    nothingToDoHeadline: "Rien à faire",
    nothingToDoMessage: "C'est déjà le propriétaire actuel.",

    empty: "Personne n'est encore propriétaire de contenu.",
  },
};

export default fr satisfies UmbLocalizationDictionary;
