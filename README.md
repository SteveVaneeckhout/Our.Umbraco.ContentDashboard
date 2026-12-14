# Content Dashboard for Umbraco

[![NuGet](https://img.shields.io/nuget/v/Our.Umbraco.ContentDashboard?logo=nuget)](https://www.nuget.org/packages/Our.Umbraco.ContentDashboard)
[![Downloads](https://img.shields.io/nuget/dt/Our.Umbraco.ContentDashboard?logo=nuget)](https://www.nuget.org/packages/Our.Umbraco.ContentDashboard)
[![Umbraco 18](https://img.shields.io/badge/Umbraco-18-3544B1?logo=umbraco)](https://umbraco.com)
[![MIT](https://img.shields.io/badge/license-MIT-green)](https://github.com/SteveVaneeckhout/Our.Umbraco.ContentDashboard/blob/main/LICENSE)

**Who is responsible for which pages, and what is about to change.**

On a site with more than a couple of editors, two questions come up constantly and Umbraco answers
neither directly: *which pages am I responsible for?* and *who looked after all of this before they
left?* Content Dashboard adds three tabs to the **Content** section that answer both.

![The My Content tab: your pinned pages with Create child buttons, then every page you own, with its type, publish status and how long since it was edited](https://raw.githubusercontent.com/SteveVaneeckhout/Our.Umbraco.ContentDashboard/main/docs/img/my-content.png)

*The pages you pinned on top, then every page you own, newest edits first. Administrators get the
**Owner** filter as well, so they can look at anyone's list — or select rows and hand them over.*

![The Scheduled tab: pending publish and unpublish dates, soonest first](https://raw.githubusercontent.com/SteveVaneeckhout/Our.Umbraco.ContentDashboard/main/docs/img/scheduled.png)

*Anything with a pending publish or unpublish date, soonest first, so a release never arrives
unnoticed.*

## Requirements

- Umbraco **19.x** (this package is deliberately pinned to `[19.0.0,20.0.0)`)
- .NET 11

## Versions

The package major follows the Umbraco major, so the version tells you which one you need.

| Umbraco | Package | Branch |
| --- | --- | --- |
| 19 | 19.x | [`main`](https://github.com/SteveVaneeckhout/Our.Umbraco.ContentDashboard/tree/main) |
| 18 | 18.x | [`v18/main`](https://github.com/SteveVaneeckhout/Our.Umbraco.ContentDashboard/tree/v18/main) |
| 17 LTS | 17.x | [`v17/main`](https://github.com/SteveVaneeckhout/Our.Umbraco.ContentDashboard/tree/v17/main) |

1.0.0 was the first Umbraco 18 release, before this scheme; 18.0.0 is the same package.

## Install

```bash
dotnet add package Our.Umbraco.ContentDashboard
```

On Umbraco 18 or 17, ask for that line explicitly - a plain install picks the newest version, which
targets Umbraco 19:

```bash
dotnet add package Our.Umbraco.ContentDashboard --version "18.*"
dotnet add package Our.Umbraco.ContentDashboard --version "17.*"
```

No configuration and nothing to register. Build, run, and open the Content section.

## What you get

| Tab | Who sees it | What it does |
| --- | --- | --- |
| **My Content** | everyone with Content access | Every page you own, sortable by name or last-edited date, with each page's publish status. Select rows to claim them, or hand them to someone else. |
| **Scheduled** | everyone with Content access | Your pages with a pending publish or unpublish date, soonest first — so a release date never arrives unnoticed. |
| **Ownership** | administrators only | Every user who owns content, with counts, and a one-click hand-over of everything a departing editor owned. |

Administrators also get an **Owner** filter on the first two tabs, so they can look at anyone's list.

**Pinned pages.** Every editor can pin the pages they keep coming back to — a News overview they add
articles under, say — whoever owns them. Pin from the page's actions menu in the content tree, with
the pin in each My Content row, or select several rows and choose **Pin**. Pinned pages sit in their own box at the top of My Content,
each with a **Create child** button that opens Umbraco's own create dialog. Pins are personal, and
pinning never changes the page itself.

## What "owner" means

Umbraco has no separate owner concept, so this package treats the built-in **creator** — the
*Created by* field on a page's Info tab — as the owner. Transferring ownership rewrites that field,
and the change is immediately visible in the standard Umbraco UI. There is no parallel bookkeeping
to drift out of step.

Transfers deliberately **do not** touch the page's *last edited* date or its writer. Going through
Umbraco's normal save would stamp both, which would make every transferred page look freshly edited
and destroy the "how stale is this page?" signal that the My Content tab exists to show. So a
transfer changes ownership and nothing else.

Every transfer is written to the Umbraco audit log.

## Known limitations

- **Load balancing.** After a transfer, the cache clear is local to the server that handled the
  request. Other servers keep showing the previous owner until their cache expires or the app
  recycles.
- **Ownership is the creator field.** If your editorial process already means something different by
  "created by", this package will mean that too.
- The package is **consume-only** — it has no configuration and no extension points.

## Localization

The whole UI is localized and ships with English, Danish, Dutch, French, German, Italian, Norwegian
(Bokmål), Polish, Spanish and Swedish. Adding a language is one TypeScript file: see
[docs/architecture.md](https://github.com/SteveVaneeckhout/Our.Umbraco.ContentDashboard/blob/main/docs/architecture.md#translating).
Dates and counts follow the *backoffice* language, not the browser's.

## Documentation

- [Development setup](https://github.com/SteveVaneeckhout/Our.Umbraco.ContentDashboard/blob/main/docs/development.md) — clone, run, and work on the package
- [How it works](https://github.com/SteveVaneeckhout/Our.Umbraco.ContentDashboard/blob/main/docs/architecture.md) — the design decisions behind it
- [Changelog](https://github.com/SteveVaneeckhout/Our.Umbraco.ContentDashboard/blob/main/CHANGELOG.md)

## License

MIT. See [LICENSE](https://github.com/SteveVaneeckhout/Our.Umbraco.ContentDashboard/blob/main/LICENSE).
