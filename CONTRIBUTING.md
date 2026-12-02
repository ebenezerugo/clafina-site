# Contributing to clafina-site

## The user manual is part of every change (owner, 2 December 2026)

> "It is like a user manual, so it contains all features as it is. Updates to the application must document, and
> update the help section with its manual."

Help is Clafina's complete user manual, and this repository is its one source. The web app, the phone app, the API's
search and the Assistant all read the files written here. A change to the product is finished only when its manual
entry is written here and synced into the product.

What lives where, under `content/en/help/`:

| File | What it holds |
| --- | --- |
| `manual/<module>.json` | Each page: what it is for, the screens it covers (records, tabs, drawers), its words and numbers, the questions people ask there, problems by what you see. |
| `guides/<module>.json` | How-tos, one task each, with steps that say what you'll see. |
| `use-cases/<module>.json` | Why the feature matters, told for each kind of business and country. |
| `errors.json` | Every refusal the app gives, by its code: its reference, what it means, how to fix it. |
| `permissions.json` | Every permission, in one plain line. |
| `synonyms.json` | Other words people use for the same thing, so search reads them. |
| `hints.json` | The "Why?" beside a status or empty state that blocks a task: the cause the product found, in one short line, and the link to the screen that fixes it. |
| `inventory/*.json` | What exists in the product, synced by `npm run sync:inventory`. Never edited by hand. |

When you add or change a screen, a route, a permission, a refusal or a status that blocks a task in the product:

1. Run `npm run sync:inventory` here (with `COMMERCE_WEB`, `COMMERCE_API`, `COMMERCE_PHONE` pointing at your
   checkouts) so the manual knows it exists.
2. Write its entry: a page in `manual/` (or the screen under its page's `covers`), a how-to in `guides/` for each task,
   a line in `permissions.json`, a fix in `errors.json`, a hint in `hints.json` for a blocking status (the product
   reports the cause it found by the hint's key; the hint never guesses), with its problem entry in the page's `troubles`.
3. `npm run check:content` must pass; `npm run manual:coverage` updates `docs/manual-coverage.md`.
4. Merge here first, then sync into the product (`npm run sync:manual` in commerce-web). The product's own gate fails
   on a screen, permission or refusal that has no entry.

Write in plain words, outcome first, one task per article. Every step names the exact words on the screen and says what
you will see after it. Never name another company's product. Name outside services only in a refusal's or a country
rule's own fields; this site shows them by role.
