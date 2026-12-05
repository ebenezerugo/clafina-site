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

## Pictures of the screen (owner, 2 December 2026)

The 50 most-used tasks show a picture of the real screen with the spot to press ringed. They are listed in
`content/en/help/pictures.json` (guide step, the page it starts on, the words on the control) and saved as
`public/help/pictures/<name>.png`. Retake them each release, and whenever a listed screen changes:

```bash
HELP_CAPTURE_EMAIL=<test account> HELP_CAPTURE_PASSWORD=<its password> HELP_CAPTURE_ORG="Commerce Test Organisation" \
  npx tsx scripts/capture-pictures.ts            # takes them from the local app (127.0.0.1:4200) in the installed Chrome
npx tsx scripts/capture-pictures.ts --apply      # writes `picture` on the guide steps whose picture was taken
```

Use a test account from `commerce-api/src/database/fixtures/test-accounts.ts` (never the owner one); the sign-in values
stay in the environment and are never written to a file. A control the script cannot find is reported, not guessed:
it means the guide names a button the screen does not show, so fix the guide's words. The content check fails a step
whose picture has no file and a listed picture whose step does not exist.
