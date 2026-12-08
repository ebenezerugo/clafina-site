# Clafina website, phase 5 batch 1 (French, Spanish, Portuguese) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the whole site in French, Spanish and Portuguese as drafts, with checks that stop a translation from breaking a page or silently going out of date.

**Architecture:** English stays the master. A translation is a full copy of an English file at `content/<locale>/<same path>` (or `messages/<locale>.json`) in which only the copy strings differ. Three small modules under `scripts/translation/` decide which strings are copy, compare a translation with its English file, and record which English text each translation was made from. `check:content` runs them on every build. The translating itself is done by agents working one language and one area at a time, each writing only its own locale's files.

**Tech Stack:** TypeScript, tsx, vitest, zod (existing schemas), Playwright, next-intl. No new dependencies.

**Spec:** sections 5 and 13 (phase 5) of `docs/superpowers/specs/2026-11-05-clafina-website-design.md`. Later batches (Hausa, Yoruba, Igbo, Pidgin; then the other 12) reuse Tasks 4–8 of this plan with a new style section each; they are not planned here.

## Global Constraints

- All earlier Global Constraints hold. The ones that matter most here: no exclamation marks in any language (so no `¡…!` in Spanish); the banned words and dropped taglines; claims stay in `claim` objects; the word is Clafina, never Commerce.
- Locale codes are exactly `fr`, `es`, `pt`. Their `status` stays `draft` in `src/config/locales.ts`: published, noindexed, absent from sitemaps, no visible banner. Nobody sets `reviewed` in this plan.
- URL slugs, route ids, screen ids, anchors and every other identifier stay English and byte-identical.
- Tokens (`⟦n:hotel⟧`, `⟦m:story.amount⟧`, `⟦c:symbol⟧`, `⟦t:rate⟧`, `⟦x:23400⟧` …) and ICU arguments (`{year}`) are never translated, added or dropped. `⟦n:…⟧`, `⟦k:…⟧` and `⟦u:…⟧` may be swapped for one another when the name moves to or from the start of a sentence.
- `content/protected-terms.json` `neverTranslate` names stay as written: `Clafina`, `Storefront Studio`, `Meet`, `Capture`.
- Language variants:
  - `fr`: international French, `vous`.
  - `es`: neutral Latin American Spanish, `usted`.
  - `pt`: Brazilian Portuguese, `você`.
- Headings use sentence case in all three languages.
- A translated file is complete: same keys, same array lengths as its English file. Missing files are allowed (the page falls back to English); half-translated files are not.
- `content/en/help/inventory/**` is data synced from the app and is never translated.
- Work on a branch named `feat/translations-batch-1` cut from `main`.

## Review Focus

1. **A token is altered or dropped** (`⟦m:story.amount⟧` typed as `⟦m:story.montant⟧`): the page would show the raw token. Expected: the build fails naming the file and key. Test in Task 1.
2. **English is edited after a file was translated:** the translated page would keep the old meaning with no sign of it. Expected: `check:content` fails for that file until it is retranslated and relocked. Test in Task 2.
3. **An identifier is translated** (`"surface": "téléphone"`, a slug, an `href`): links and screens break. Expected: the build fails naming the key. Test in Task 1.
4. **Translated text is longer than English** (roughly a quarter longer in these languages): the header, buttons or a screen row overflow on a 390px phone. Expected: no sideways scroll and every screen holds its content. Tests in Task 9.
5. **A key is added to an English file later:** the translated file, read whole, would drop that section. Expected: the build fails for the translated file in every build mode, not only production. Test in Task 3.

---

## File structure

| File | Responsibility |
|---|---|
| `scripts/translation/leaves.ts` | Walk a JSON value; say which string leaves are copy and which are fixed; pull tokens out of a string |
| `scripts/translation/parity.ts` | Compare one translated value with its English value |
| `scripts/translation/lock.ts` | Record and compare hashes of the English text a translation was made from |
| `scripts/check-translations.ts` | CLI: report, check, lock |
| `translations/<locale>.lock.json` | The recorded hashes, one file per language |
| `docs/translation/style.md` | Translator brief and per-language style |
| `content/protected-terms.json` | Approved terms per language (`terms`) |
| `e2e/translations.spec.ts` | Browser checks on the three languages |

---

### Task 1: Copy leaves and parity

**Files:**
- Create: `scripts/translation/leaves.ts`, `scripts/translation/parity.ts`, `test/scripts/translation-parity.test.ts`

**Interfaces:**
- Produces, from `leaves.ts`:
  - `interface Leaf { path: string; key: string; value: string }`. `path` is dotted with array indices as numbers (`tour.0.points.2`); `key` is the nearest object key above the leaf.
  - `leaves(node: unknown): Leaf[]`: every string leaf, in document order.
  - `FIXED_KEYS: ReadonlySet<string>` = `kind claim prelaunch sources id slug screen surface href icon tone initials currency routes module article anchor related picture trouble lastChecked for phone story scene route modules surfaces industries frame type pill dir payIcons paper blink fx done key covers`.
  - `isFixed(leaf: Leaf): boolean`: true when `leaf.key` is in `FIXED_KEYS`; or the value has no letter in it (`/\p{L}/u` fails); or the value is an ISO date (`2026-11-06`) or a clock time (`03:00`); or `key === 'status'` and the value is `draft` or `final`.
  - `tokens(text: string): string[]`: sorted list of `kind:key` for each `⟦kind:key⟧` (kinds `k` and `u` written as `n`) plus `{name}` for each ICU argument.
- Produces, from `parity.ts`:
  - `interface Parity { errors: string[]; warnings: string[] }`
  - `parity(en: unknown, tr: unknown, where: string, neverTranslate: readonly string[]): Parity`
  - Errors, each prefixed `${where} ${path}`: `is missing`; `is not in the English file`; `has ${n} items, English has ${m}`; `must stay "${english}"` (fixed leaf or any non-string value that differs); `tokens differ from English`; `drops "${term}"` (case-sensitive whole-word count of a `neverTranslate` term is lower than in English) for `Clafina` and `Storefront Studio`.
  - Warnings: `drops "${term}"` for `Meet` and `Capture` (ordinary words too); `is still English` for a copy leaf of four or more words identical to English.

- [ ] **Step 1: Write the failing tests**

```ts
const en = { kind: 'product', hero: { title: 'Know what you own.', screen: 'assets-overview' },
  jobs: [{ title: 'A day at ⟦n:hotel⟧', body: 'Clafina posts ⟦m:story.total⟧ each month.' }], core: false, time: '03:00' };
const fr = { kind: 'product', hero: { title: 'Sachez ce que vous possédez.', screen: 'assets-overview' },
  jobs: [{ title: 'Une journée à ⟦n:hotel⟧', body: 'Clafina comptabilise ⟦m:story.total⟧ chaque mois.' }], core: false, time: '03:00' };
const nt = ['Clafina', 'Storefront Studio', 'Meet', 'Capture'];

expect(leaves(en).map((l) => l.path)).toEqual(['kind', 'hero.title', 'hero.screen', 'jobs.0.title', 'jobs.0.body', 'time']);
expect(leaves(en).filter(isFixed).map((l) => l.path)).toEqual(['kind', 'hero.screen', 'time']);
expect(isFixed({ path: 'x.status', key: 'status', value: 'draft' })).toBe(true);
expect(isFixed({ path: 'x.status', key: 'status', value: 'Not for sale' })).toBe(false);
expect(isFixed({ path: 'x.badge', key: 'badge', value: '6' })).toBe(true);
expect(tokens('⟦k:hotel⟧ owes ⟦m:story.total⟧ in {year}')).toEqual(['m:story.total', 'n:hotel', '{year}']);

expect(parity(en, fr, 'fr/product/assets.json', nt)).toEqual({ errors: [], warnings: [] });
const bad = (change: (c: typeof fr) => void) => { const c = structuredClone(fr); change(c); return parity(en, c, 'fr/p.json', nt).errors; };
expect(bad((c) => { c.hero.screen = 'apercu'; })).toEqual(['fr/p.json hero.screen must stay "assets-overview"']);
expect(bad((c) => { c.jobs[0].body = 'Clafina comptabilise ⟦m:story.montant⟧.'; })).toEqual(['fr/p.json jobs.0.body tokens differ from English']);
expect(bad((c) => { c.jobs[0].title = 'À ⟦k:hotel⟧, une journée'; })).toEqual([]);
expect(bad((c) => { c.jobs[0].body = 'Le logiciel comptabilise ⟦m:story.total⟧.'; })).toEqual(['fr/p.json jobs.0.body drops "Clafina"']);
expect(bad((c) => { delete (c.hero as Partial<typeof c.hero>).title; })).toEqual(['fr/p.json hero.title is missing']);
expect(bad((c) => { c.jobs.push(c.jobs[0]!); })).toEqual(['fr/p.json jobs has 2 items, English has 1']);
expect(bad((c) => { (c as { core: boolean }).core = true; })).toEqual(['fr/p.json core must stay "false"']);
expect(parity(en, en, 'fr/p.json', nt).warnings).toContain('fr/p.json hero.title is still English');
```

- [ ] **Step 2: Run** `npx vitest run test/scripts/translation-parity.test.ts`. Expected: FAIL, modules not found.
- [ ] **Step 3: Implement** both modules to the interfaces above.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Run `leaves` over all of `content/en`** with a throwaway script and read the fixed/copy split for each distinct key. A key that holds identifiers but is not in `FIXED_KEYS` gets added, with a test line. Expected at the time of writing: no additions.
- [ ] **Step 6: Commit** `Translations: tell copy from identifiers and compare a file with its English`.

### Task 2: The lock (stale translations)

**Files:**
- Create: `scripts/translation/lock.ts`, `test/scripts/translation-lock.test.ts`, `test/fixtures/translations/` (a small `content/en`, `content/fr`, `messages/` tree)

**Interfaces:**
- Consumes: `leaves`, `isFixed` (Task 1).
- Produces:
  - `MESSAGES = '@messages'`: the file name the lock uses for `messages/<locale>.json`.
  - `sourceFiles(contentRoot: string): string[]`: every `.json` under `<contentRoot>/en`, recursive, forward slashes, relative to `en/`, sorted; without `help/inventory/**` and without files that have no copy leaf.
  - `type Lock = Record<string, Record<string, string>>` (file → leaf path → hash).
  - `hash(text: string): string`: first 8 hex characters of the SHA-256 of the text.
  - `readLock(dir: string, locale: Locale): Lock` (`{}` when the file is absent); file path `<dir>/<locale>.lock.json`.
  - `lockFiles(opts: { contentRoot: string; messagesRoot: string; lockDir: string; locale: Locale; files?: string[] }): void`: for each named file (default: every translated file that exists, and `MESSAGES` when `messages/<locale>.json` is not `{}`), stores the hash of every English copy leaf. Keys sorted, two-space JSON, trailing newline.
  - `stale(opts: { contentRoot: string; messagesRoot: string; lockDir: string; locale: Locale }): string[]`: for each translated file that exists, `"${locale}/${file} ${path} changed in English"` when the hash differs, `"${locale}/${file} is not locked"` when the file has no lock entry. A lock entry for a file that no longer exists is ignored.

- [ ] **Step 1: Write the failing tests** against a copy of the fixture tree in a temp folder:

```ts
expect(sourceFiles(content)).toEqual(['home.json', 'product/assets.json']);   // help/inventory/screens.json and ids-only.json left out
expect(hash('Know what you own.')).toMatch(/^[0-9a-f]{8}$/);
expect(stale(o)).toEqual(['fr/home.json is not locked', 'fr/product/assets.json is not locked']);
lockFiles(o);
expect(stale(o)).toEqual([]);
edit('en/product/assets.json', (j) => { j.hero.title = 'Know what you own, today.'; });
expect(stale(o)).toEqual(['fr/product/assets.json hero.title changed in English']);
edit('en/product/assets.json', (j) => { j.hero.screen = 'assets-new'; });   // a fixed leaf: parity's business, not the lock's
expect(stale(o)).toHaveLength(1);
lockFiles({ ...o, files: ['product/assets.json'] });
expect(stale(o)).toEqual([]);
expect(stale({ ...o, locale: 'es' })).toEqual([]);                            // nothing translated yet
```

- [ ] **Step 2: Run** `npx vitest run test/scripts/translation-lock.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** again. Expected: PASS.
- [ ] **Step 5: Commit** `Translations: record the English a translation was made from`.

### Task 3: The report, and the build gate

**Files:**
- Create: `scripts/check-translations.ts`, `test/scripts/check-translations.test.ts`
- Modify: `scripts/check-content.ts` (`translationGaps`, `checkContent`, the CLI tail), `test/scripts/check-content.test.ts`, `scripts/check-production.ts` or `productionProblems()` in `src/config/switches.ts` (whichever holds the locale rules today), `package.json`, `src/lib/glossary.ts`

**Interfaces:**
- Consumes: `parity` (Task 1), `sourceFiles`, `stale`, `lockFiles`, `MESSAGES` (Task 2).
- Produces:
  - `interface LocaleReport { locale: Locale; total: number; translated: number; missing: string[]; errors: string[]; stale: string[]; warnings: string[] }`
  - `translationReport(opts?: { contentRoot?: string; messagesRoot?: string; lockDir?: string; locales?: Locale[] }): LocaleReport[]` (defaults `content`, `messages`, `translations`, every locale but `en`). `total` counts `sourceFiles` plus one for messages.
  - `translationProblems(report: LocaleReport[]): string[]` = every `errors` and `stale` line.
  - npm scripts: `"check:translations": "tsx scripts/check-translations.ts"` and `"translations:lock": "tsx scripts/check-translations.ts --lock"`.
  - CLI: `npm run check:translations -- fr es` prints, per language, `fr: 212/415 files, 0 errors, 0 stale, 3 to check by eye`, then the error, stale and warning lines; `--missing` also lists missing files; exit 1 when any error or stale line exists. `npm run translations:lock -- fr product/assets.json` locks the named files (all of the language's translated files when none are named).
- Changes:
  - `translationGaps(root)` lists missing files from `sourceFiles` (recursive) and no longer lists missing keys (parity owns those).
  - `checkContent` adds `translationProblems(translationReport({ contentRoot: root, … }))` in every build mode. In production it still adds the gaps of indexed languages.
  - The production check gains two rules: a language other than `en` with `status: 'reviewed'` needs `reviewer` and `reviewedAt`; and it needs an empty `missing` list.
  - `glossaryTerms(locale, …)` reads `helpCatalogue(locale)` and `helpManual(locale, …)` instead of the `'en'` ones.

- [ ] **Step 1: Write the failing tests** on the Task 2 fixture tree:

```ts
const [fr] = translationReport({ ...roots, locales: ['fr'] });
expect(fr).toMatchObject({ locale: 'fr', total: 3, translated: 2, missing: ['@messages'], errors: [], stale: [] });
edit('fr/product/assets.json', (j) => { delete j.hero.lede; });
expect(translationProblems(translationReport({ ...roots, locales: ['fr'] }))).toEqual(['fr/product/assets.json hero.lede is missing']);
// check-content.test.ts
expect(checkContent(fixtureRoot, 'preview')).toContain('fr/product/assets.json hero.lede is missing');   // every mode, Review Focus 5
expect(translationGaps(fixtureRoot)).toContain('es/product/assets.json is missing');                      // recursive
// production rules
expect(reviewedProblems([{ code: 'fr', status: 'reviewed' }])).toEqual(['fr is marked reviewed without a reviewer and a date']);
```

  Name the production helper `reviewedProblems(locales: readonly Pick<LocaleInfo, 'code' | 'status' | 'reviewer' | 'reviewedAt'>[]): string[]` and call it from the production check with `LOCALES`.
- [ ] **Step 2: Run** `npx vitest run test/scripts`. Expected: the new assertions FAIL.
- [ ] **Step 3: Implement.** Update any existing `translationGaps` assertion that expected a missing-key line.
- [ ] **Step 4: Run** `npm test && npm run check:content && npm run check:translations`. Expected: PASS; the report prints `0/… files` for all 19 languages.
- [ ] **Step 5: Commit** `Translations: report per language; a broken or stale translation fails the build`.

### Task 4: Translator brief, style and approved terms

**Files:**
- Create: `docs/translation/style.md`
- Modify: `content/protected-terms.json` (`terms`), `scripts/translation/parity.ts`, `test/scripts/translation-parity.test.ts`

**Interfaces:**
- Produces:
  - `terms` shape: `{ "fr": { "invoice": "facture", … }, "es": { … }, "pt": { … } }`, keys the English term in lower case.
  - `parity(en, tr, where, neverTranslate, terms?: Record<string, string>)`: a warning `${where} ${path} has "${english}" but not "${approved}"` when the English leaf has the term as a whole word and the translation does not contain the approved word (case-insensitive substring, so plurals pass). A warning, never an error: inflection makes it inexact.
  - `translationReport` passes the language's terms.

- [ ] **Step 1: Write `docs/translation/style.md`** with these sections.
  - **Brief (all languages).** Translate meaning, not words; plain, calm, concrete, like the English. Copy the English file, change only copy strings. Never touch a key, an identifier, a number, a token or a `neverTranslate` name. No exclamation marks. Sentence case. Illustrative people keep their names; honorifics are translated. Literal dates in copy are written the local way (`6 November 2026` → `6 novembre 2026`); short dates in screens use the local abbreviations. Words quoted from the app's own screens (`Settings › Industry packs`) use the same translation everywhere, taken from `terms` and from the language's translated `help/catalogue.json`. Carry regional detail without stereotypes.
  - **French.** International French, `vous`. Guillemets `« »`. U+202F before `;` and `?`, after `«` and before `»`; U+00A0 before `:`. `e-mail`, not `courriel`.
  - **Spanish.** Neutral Latin American, `usted`. Opening `¿`. No `vosotros`. `computadora`, `celular`.
  - **Portuguese.** Brazilian, `você`. Post-1990 spelling. `celular`, `usuário`.
  - **How a translator works.** For each file: read `content/en/<file>`, write `content/<locale>/<file>`, run `npm run check:translations -- <locale>`, fix every error, read every warning, then `npm run translations:lock -- <locale> <file>`. Split a file over 60 KB into passes by top-level array, but write it once, whole.
- [ ] **Step 2: Fill `terms`** for the three languages: every word in `content/en/glossary.json`, every module title in `content/en/help/catalogue.json`, and the nav groups and route names in `messages/en.json`. One agent per language; each returns its list for a consistency read across the three before it is saved.
- [ ] **Step 3: Write the failing test** for the terms warning:

```ts
expect(parity({ a: 'Send the invoice today.' }, { a: 'Envoyez la note aujourd’hui.' }, 'fr/x.json', nt, { invoice: 'facture' }).warnings)
  .toEqual(['fr/x.json a has "invoice" but not "facture"']);
expect(parity({ a: 'Send the invoices.' }, { a: 'Envoyez les factures.' }, 'fr/x.json', nt, { invoice: 'facture' }).warnings).toEqual([]);
```

- [ ] **Step 4: Run, implement, run.** `npx vitest run test/scripts/translation-parity.test.ts`. Expected: FAIL, then PASS.
- [ ] **Step 5: Commit** `Translations: the brief, the style of each language and its approved terms`.

### Task 5: Interface strings

**Files:**
- Modify: `messages/fr.json`, `messages/es.json`, `messages/pt.json`, `translations/{fr,es,pt}.lock.json`
- Test: `test/i18n/messages.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
it.each(['fr', 'es', 'pt'] as const)('%s has every interface string', (l) => { expect(missingKeys(l)).toEqual([]); });
```

- [ ] **Step 2: Run** `npx vitest run test/i18n`. Expected: FAIL for the three languages.
- [ ] **Step 3: Translate** `messages/en.json` into the three files (one agent per language, following `docs/translation/style.md`), then `npm run translations:lock -- <locale> @messages`.
- [ ] **Step 4: Run** `npx vitest run test/i18n && npm run check:translations -- fr es pt`. Expected: PASS, `0 errors, 0 stale`.
- [ ] **Step 5: Commit** `French, Spanish and Portuguese: interface strings`.

### Task 6: Site pages

The 87 files outside `screens/` and `help/`: the 17 files in `content/en/` itself, `docs/` (17), `industries/` (17), `product/` (22), `solutions/` (9), `stories/` (1), `why/` (4). About 600 KB of English.

- [ ] **Step 1: Translate.** Nine agents: three languages × three shares (root files with `why/`, `solutions/` and `stories/`; `product/` with `docs/`; `industries/`). Each writes only under `content/<its locale>/` and follows "How a translator works".
- [ ] **Step 2: Run** `npm run check:translations -- fr es pt --missing`. Expected: `0 errors, 0 stale`; the only missing files are under `screens/` and `help/`.
- [ ] **Step 3: Read every warning line.** Each is either fixed or is a true exception (a brand line left in English on purpose). Record none; the report stays the record.
- [ ] **Step 4: Run** `npm run check:content && npm run build && npm run check:output && npm run check:links`. Expected: PASS.
- [ ] **Step 5: Commit** per language: `French: site pages`, `Spanish: site pages`, `Portuguese: site pages`. Open the first pull request after this task (Tasks 1–6 and the Task 9 checks that already pass).

### Task 7: Product screens

The 152 files in `content/en/screens/`, about 515 KB. Screen text sits in fixed-width rows, so length matters more here than anywhere.

- [ ] **Step 1: Translate.** Three agents per language, the files split alphabetically in thirds. Extra rule for this task: a label may not be more than a third longer than the English one; choose the shorter everyday word.
- [ ] **Step 2: Run** `npm run check:content`. Expected: PASS. The existing `checkScreenSpec` row-width check runs on every locale folder; shorten whatever it rejects.
- [ ] **Step 3: Run** `npm run build && npx playwright test e2e/screens-fit.spec.ts` after the Task 9 change to that file. Expected: PASS for `en`, `ar`, `fr`, `es`, `pt`.
- [ ] **Step 4: Commit** per language: `French: product screens` and so on. Second pull request.

### Task 8: Help centre

`content/en/help/`: `catalogue.json`, `errors.json`, `hints.json`, `permissions.json`, `pictures.json`, `synonyms.json`, and the `guides/` (60), `manual/` (63) and `use-cases/` (63) folders. About 3.1 MB of English. `inventory/` is left alone.

- [ ] **Step 1: Translate the six top-level files first**, one agent per language. `catalogue.json` fixes each page's title for everything after it; add those titles to the language's `terms`. `synonyms.json` is not translated word for word: give the words a speaker of that language would type to find each page.
- [ ] **Step 2: Run** `npm run check:content`. Expected: PASS (`checkHelp`, `checkManual` and `checkUseCases` already run per locale).
- [ ] **Step 3: Translate the three folders**, one module at a time so a module's guide, manual and use cases agree. Per language, split the 63 modules across four agents by the catalogue's sections.
- [ ] **Step 4: Run** `npm run check:translations -- fr es pt --missing && npm run check:content && npm run build && npm run check:links`. Expected: `0 errors, 0 stale`, no missing files, PASS.
- [ ] **Step 5: Commit** per language and per folder (`French: help guides`, …). Third pull request.

### Task 9: Browser checks

**Files:**
- Create: `e2e/translations.spec.ts`
- Modify: `e2e/screens-fit.spec.ts:7` (the locale list becomes `['en', 'ar', 'fr', 'es', 'pt']`), `e2e/a11y.spec.ts` (add `/fr/` to the pages it scans)

Written straight after Task 5 so it guards Tasks 6–8; pages still in English then pass the checks that do not compare text.

- [ ] **Step 1: Write the tests.** For each of `fr`, `es`, `pt`:

```ts
const PAGES = ['', 'pricing/', 'platform/', 'product/finance/', 'industries/accommodation/', 'help/'];
test(`${l}: the page says its language and is a draft`, async ({ page }) => {
  await page.goto(`/${l}/`);
  await expect(page.locator('html')).toHaveAttribute('lang', l);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});
test(`${l}: the home headline is not the English one`, async ({ page }) => { /* h1 text of /${l}/ !== h1 text of /en/ */ });
test(`${l}: no raw token reaches a reader`, async ({ page }) => { for (const p of PAGES) { await page.goto(`/${l}/${p}`); await expect(page.locator('body')).not.toContainText('⟦'); } });
test(`${l}: nothing scrolls sideways on a phone`, async ({ page }) => { /* 390×844; for each of PAGES: document.documentElement.scrollWidth <= clientWidth */ });
test(`${l}: the header fits at 1024px`, async ({ page }) => { /* 1024×768; header scrollWidth <= clientWidth, and no nav link wraps to a second line */ });
test(`${l}: the language switcher keeps the page`, async ({ page }) => { /* on /en/pricing/, choose the language, expect the URL /${l}/pricing/ */ });
```

  Take the real slugs for `product/…` and `industries/…` from `content/en/product/` and `content/en/industries/` if these two do not exist.
- [ ] **Step 2: Run** `npm run build && npx playwright test e2e/translations.spec.ts e2e/screens-fit.spec.ts e2e/a11y.spec.ts`. Expected after Task 5: the headline test FAILS (home is still English), the rest pass. After Task 6: all PASS.
- [ ] **Step 3: Fix what overflows** by shortening the translation first; change a component only when the English would overflow with a quarter more text too.
- [ ] **Step 4: Commit** `e2e: French, Spanish and Portuguese pages fit, and show no raw tokens`.

No new visual baselines and no new Lighthouse pages: drafts are noindexed, and the spec does not budget them.

### Task 10: Hand-over for review

**Files:**
- Modify: `docs/translation/style.md` (a "Review" section)

- [ ] **Step 1: Write the "Review" section:** what a native reviewer gets (the preview URL of their language and the `check:translations` warnings), what they send back, and the change that marks a language reviewed: in `src/config/locales.ts`, `draft('fr', 'Français', 'French', 'latin', { status: 'reviewed', reviewer: '<name>', reviewedAt: '<YYYY-MM-DD>' })`. From then on the language is indexed, enters the sitemaps, and a missing file fails the production build.
- [ ] **Step 2: Run** the whole suite: `npm run typecheck && npm run lint && npm test && npm run check:css && npm run check:content && npm run build && npm run check:output && npm run check:links && npx playwright test`. Expected: PASS.
- [ ] **Step 3: Commit** `Translations: how a language is reviewed and released`.

## Open points for the owner

- **Words quoted from the app.** The help centre quotes menu and button names. This plan translates them, on the understanding that the app itself ships in these languages. If the app is English-only for now, Task 8 should keep quoted labels in English with the translation in brackets.
- **Reviewers.** No language leaves `draft` until a named native speaker has read it. Who reviews each of the three is not decided here.
