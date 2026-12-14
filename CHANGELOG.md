# Changelog

All notable changes to this project are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [19.1.0] - 2026-12-14

Everything below is in 18.1.0 and 17.1.0 as well.

### Added

- Pinned pages. Any editor can pin pages they return to often - their own or anyone else's - from a
  page's actions menu, the pin in each My Content row, or **Pin** / **Unpin** on a selection of
  rows. Pinned pages appear in a box at the top of
  My Content with a **Create child** button. Pins are per user, are stored in Umbraco's own user
  data table (no migration), are capped at 50, only show pages the user may still browse, and are
  removed when a page is deleted for good. New API routes: `GET pins`, `PUT pins/{documentId}`,
  `DELETE pins/{documentId}`.
- Danish, French, German, Italian, Norwegian (Bokmål), Polish, Spanish and Swedish translations.

### Fixed

- The Dutch translation loads for a backoffice language of plain `nl`, not only `nl-NL`. Before, a
  user on `nl` saw the dashboards in English.

## [19.0.0] - 2026-12-10

The Umbraco 19 line, built from `main` and pinned to `[19.0.0,20.0.0)`. Umbraco 18 carries on as the
18.x line on the new `v18/main` branch, and the Umbraco 17 LTS as the 17.x line on `v17/main`. The
fixes below are in 18.0.1 and 17.0.1 as well.

### Changed

- Targets Umbraco 19 and .NET 11.

### Security

- The API now enforces what the dashboard's UI already showed: only administrators can list another
  user's pages or schedules, list the owners (with their email addresses), or move pages they do not
  own. Before, any user with Content section access could do all of that by calling the API
  directly - including taking over anyone's pages.

### Fixed

- *My Content* no longer lists pages in the recycle bin, so its total matches the *Ownership* count.
- Transferring to or from an unknown user is a `400` instead of a `500`.
- *Scheduled* pages through schedules with the same date in a stable order.
- Handing over every page on the last page no longer leaves an empty page behind, and a slow response
  can no longer overwrite a newer one when paging, sorting or filtering quickly.

## [18.0.0] - 2026-09-25

Versioning now follows the Umbraco major: 18.x targets Umbraco 18, and a 17.x line on the
`v17/main` branch targets the Umbraco 17 LTS. No functional change from 1.0.0.

## [1.0.0] - 2026-09-19

First release. Targets Umbraco 18 deliberately, ahead of the v21 LTS, for teams happy to be early.

### Added

- My Content, Scheduled and Ownership tabs in the Content section.
- Ownership is Umbraco's built-in creator field; transfers do not stamp the last-edited date.
- Administrator-only bulk hand-over of everything a departing editor owned.
- English and Dutch translations.
