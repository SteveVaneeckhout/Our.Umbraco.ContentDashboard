/**
 * Language Alias: es
 * Language Int Name: Spanish
 * Language Local Name: Español
 * Language Culture: es
 *
 * Typed as `Translation<ContentDashboardLocalizations>`, so leaving a key out of this file is a
 * build error rather than a silent fall back to English.
 */
import type { UmbLocalizationDictionary } from "@umbraco-cms/backoffice/localization-api";
import type { ContentDashboardLocalizations } from "./en.js";
import type { Translation } from "./types.js";

const es: Translation<ContentDashboardLocalizations> = {
  contentDashboardShared: {
    untitled: "(Sin título)",

    owner: "Propietario",
    columnName: "Nombre",
    filterByOwner: "Filtrar por propietario",

    ownerOption: (name: string, count: number) => `${name} (${count})`,
    me: "Yo",

    transferredHeadline: "Propiedad transferida",
    transferredMessage: (count: number) =>
      count === 1
        ? "1 página ha pasado a su nuevo propietario."
        : `${count} páginas han pasado a su nuevo propietario.`,
  },

  contentDashboardMyContent: {
    label: "Mi contenido",
    description: "Páginas de las que eres propietario, las editadas más recientemente primero",

    columnType: "Tipo",
    columnStatus: "Estado",
    columnLastEdited: "Última edición",

    selectedCount: (count: number) => (count === 1 ? "1 seleccionada" : `${count} seleccionadas`),
    assignToMe: "Asignarme",
    changeOwner: "Cambiar propietario…",
    totalPages: (count: number) => (count === 1 ? "1 página" : `${count} páginas`),

    empty: "Este usuario no es propietario de ninguna página.",

    statusDraft: "Borrador",
    statusPendingChanges: "Cambios pendientes",
    statusPublished: "Publicado",
  },

  contentDashboardScheduled: {
    label: "Programado",
    description: "Fechas pendientes de publicación y retirada, las más próximas primero",

    columnAction: "Qué ocurre",
    columnWhen: "Cuándo",
    columnCulture: "Idioma",

    actionPublish: "Publicar",
    actionUnpublish: "Retirar publicación",

    allCultures: "Todos",
    everyone: "Todos",

    upcomingChanges: (count: number) =>
      count === 1 ? "1 cambio próximo" : `${count} cambios próximos`,

    empty: "No hay nada programado para publicar o retirar.",
  },

  contentDashboardOwnership: {
    label: "Propiedad",
    description: "Pasa las páginas de un editor que se va a otra persona",
    note: "Al transferir se reasignan todas las páginas de las que un usuario es propietario. No cambia cuándo se editaron por última vez.",

    columnEmail: "Correo electrónico",
    columnPagesOwned: "Páginas en propiedad",

    refresh: "Actualizar",
    transferAll: "Transferir todo…",

    confirmHeadline: "¿Transferir todo el contenido?",
    confirmContent: (count: number, name: string) =>
      count === 1
        ? `La única página de ${name} pasará al usuario que elijas a continuación. Esto no se puede deshacer en un solo paso.`
        : `Las ${count} páginas de ${name} pasarán al usuario que elijas a continuación. Esto no se puede deshacer en un solo paso.`,
    confirmLabel: "Elegir nuevo propietario…",

    nothingToDoHeadline: "Nada que hacer",
    nothingToDoMessage: "Ese ya es el propietario actual.",

    empty: "Todavía nadie es propietario de ningún contenido.",
  },
};

export default es satisfies UmbLocalizationDictionary;
