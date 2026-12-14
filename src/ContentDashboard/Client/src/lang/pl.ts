/**
 * Language Alias: pl
 * Language Int Name: Polish
 * Language Local Name: Polski
 * Language Culture: pl
 *
 * Typed as `Translation<ContentDashboardLocalizations>`, so leaving a key out of this file is a
 * build error rather than a silent fall back to English.
 *
 * Polish has three plural forms - 1 strona, 2-4 strony (but 12-14 stron), 5 stron - so the count
 * entries go through `plural` rather than a `count === 1` test.
 */
import type { UmbLocalizationDictionary } from "@umbraco-cms/backoffice/localization-api";
import type { ContentDashboardLocalizations } from "./en.js";
import type { Translation } from "./types.js";

const rules = new Intl.PluralRules("pl");
const plural = (count: number, one: string, few: string, many: string) => {
  switch (rules.select(count)) {
    case "one":
      return one;
    case "few":
      return few;
    default:
      return many;
  }
};

const pl: Translation<ContentDashboardLocalizations> = {
  contentDashboardShared: {
    untitled: "(Bez tytułu)",

    owner: "Właściciel",
    columnName: "Nazwa",
    filterByOwner: "Filtruj według właściciela",

    ownerOption: (name: string, count: number) => `${name} (${count})`,
    me: "Ja",

    transferredHeadline: "Przekazano własność",
    transferredMessage: (count: number) =>
      plural(
        count,
        "1 strona została przekazana nowemu właścicielowi.",
        `${count} strony zostały przekazane nowemu właścicielowi.`,
        `${count} stron zostało przekazanych nowemu właścicielowi.`,
      ),
  },

  contentDashboardMyContent: {
    label: "Moje treści",
    description: "Strony, których jesteś właścicielem, ostatnio edytowane najpierw",

    columnType: "Typ",
    columnStatus: "Status",
    columnLastEdited: "Ostatnia edycja",

    selectedCount: (count: number) =>
      plural(count, `${count} zaznaczona`, `${count} zaznaczone`, `${count} zaznaczonych`),
    assignToMe: "Przypisz do mnie",
    changeOwner: "Zmień właściciela…",
    totalPages: (count: number) => plural(count, "1 strona", `${count} strony`, `${count} stron`),

    empty: "Ten użytkownik nie jest właścicielem żadnej strony.",

    statusDraft: "Wersja robocza",
    statusPendingChanges: "Oczekujące zmiany",
    statusPublished: "Opublikowano",
  },

  contentDashboardPins: {
    pin: "Przypnij do Moich treści",
    unpin: "Odepnij od Moich treści",

    headline: "Przypięte",
    description: "Strony, do których często wracasz. Przypnij dowolną stronę z jej menu akcji.",
    createChild: "Utwórz stronę podrzędną",

    pinnedMessage: "Przypięto do Moich treści.",
    unpinnedMessage: "Odpięto od Moich treści.",

    pinSelected: "Przypnij",
    unpinSelected: "Odepnij",
    pinnedSelectedMessage: (count: number) => `Przypięto ${count} ${plural(count, "stronę", "strony", "stron")}.`,
    unpinnedSelectedMessage: (count: number) => `Odpięto ${count} ${plural(count, "stronę", "strony", "stron")}.`,
    limitReachedMessage: (count: number, max: number) =>
      `Nie przypięto ${count} ${plural(count, "strony", "stron", "stron")}: możesz przypiąć maksymalnie ${max} stron.`,
    notPinnedMessage: (count: number) =>
      `Nie udało się przypiąć ${count} ${plural(count, "strony", "stron", "stron")}.`,
  },

  contentDashboardScheduled: {
    label: "Zaplanowane",
    description: "Nadchodzące daty publikacji i cofnięcia publikacji, najbliższe najpierw",

    columnAction: "Co się stanie",
    columnWhen: "Kiedy",
    columnCulture: "Język",

    actionPublish: "Publikacja",
    actionUnpublish: "Cofnięcie publikacji",

    allCultures: "Wszystkie",
    everyone: "Wszyscy",

    upcomingChanges: (count: number) =>
      plural(
        count,
        "1 nadchodząca zmiana",
        `${count} nadchodzące zmiany`,
        `${count} nadchodzących zmian`,
      ),

    empty: "Nie zaplanowano żadnej publikacji ani cofnięcia publikacji.",
  },

  contentDashboardOwnership: {
    label: "Własność",
    description: "Przekaż strony odchodzącego redaktora komuś innemu",
    note: "Przekazanie przypisuje na nowo każdą stronę, której właścicielem jest użytkownik. Nie zmienia daty ostatniej edycji tych stron.",

    columnEmail: "E-mail",
    columnPagesOwned: "Posiadane strony",

    refresh: "Odśwież",
    transferAll: "Przekaż wszystko…",

    confirmHeadline: "Przekazać całą treść?",
    confirmContent: (count: number, name: string) =>
      plural(
        count,
        `Jedyna strona należąca do ${name} zostanie przekazana użytkownikowi, którego wybierzesz w następnym kroku. Nie można tego cofnąć jednym krokiem.`,
        `Wszystkie ${count} strony należące do ${name} zostaną przekazane użytkownikowi, którego wybierzesz w następnym kroku. Nie można tego cofnąć jednym krokiem.`,
        `Wszystkich ${count} stron należących do ${name} zostanie przekazanych użytkownikowi, którego wybierzesz w następnym kroku. Nie można tego cofnąć jednym krokiem.`,
      ),
    confirmLabel: "Wybierz nowego właściciela…",

    nothingToDoHeadline: "Nic do zrobienia",
    nothingToDoMessage: "To już jest obecny właściciel.",

    empty: "Nikt nie jest jeszcze właścicielem żadnej treści.",
  },
};

export default pl satisfies UmbLocalizationDictionary;
