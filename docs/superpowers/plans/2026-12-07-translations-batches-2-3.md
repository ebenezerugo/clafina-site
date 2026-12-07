# Clafina website, phase 5 batches 2 and 3 (the other 16 languages) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the whole site in the remaining 16 launch languages as drafts, so every language in `src/config/locales.ts` is translated and the "translations follow English" test covers all of them.

**Architecture:** Nothing new in the pipeline. Batch 1 (`docs/superpowers/plans/2026-12-07-translations-batch-1.md`) built the leaves, parity, lock, report, typography and build gate, and its Tasks 4–8 are the method. This plan repeats them per language, in the spec's order: batch 2 is Hausa, Yoruba, Igbo, Nigerian Pidgin; batch 3 is Swahili, Arabic, Chinese (Simplified), Hindi, German, Indonesian, Turkish, Japanese, Russian, Amharic, Zulu, Twi. The only code changes are the lists that name the shipped languages and the e2e tests that used an untranslated language.

**Tech Stack:** as batch 1. No new dependencies.

**Spec:** sections 5 and 13 (phase 5) of `docs/superpowers/specs/2026-11-05-clafina-website-design.md`; batch 1's plan for the method.

## Global Constraints

- Every Global Constraint of batch 1 holds, except the ones naming only `fr`, `es`, `pt`.
- Locale codes exactly as in `src/config/locales.ts`: `ha yo ig pcm sw ar zh hi de id tr ja ru am zu tw`. All stay `status: 'draft'`.
- Language variants (each gets its own section in `docs/translation/style.md`, written in Task 1):
  - `ha` Standard Hausa (Kano), Boko script with ɓ ɗ ƙ ƴ and ʼy.
  - `yo` Standard Yoruba with full tone marks and dots (ẹ ọ ṣ), NFC.
  - `ig` Standard Igbo (Igbo Izugbe), Ọnwụ orthography (ị ọ ụ ṅ); tone marks only where needed to disambiguate.
  - `pcm` Nigerian Pidgin (Naijá) in the spelling of BBC News Pidgin.
  - `sw` Standard Swahili (East Africa).
  - `ar` Modern Standard Arabic, right to left, Western digits.
  - `zh` Simplified Chinese (mainland), full-width punctuation.
  - `hi` Standard Hindi in Devanagari, `आप`.
  - `de` Standard German (Germany), `Sie`.
  - `id` Indonesian, `Anda`.
  - `tr` Turkish, `siz`.
  - `ja` Japanese, です／ます.
  - `ru` Russian, `вы` (lower case).
  - `am` Amharic in Ge'ez script, polite address.
  - `zu` isiZulu (South Africa).
  - `tw` Asante Twi, Akan orthography (ɛ ɔ).
- Figures in prose: German, Turkish and Indonesian `12.400,50`; Russian `12 400,50` (U+00A0); every other new language as English, `12,400.50`. Naira figures are copied byte for byte (batch 1 rule).
- A label in a product screen may not be more than about a third longer than the English (CJK labels are naturally shorter).
- Work on `feat/translations-batch-2` (cut from `feat/translations-batch-1`), then `feat/translations-batch-3` cut from it.

## Review Focus

1. **Right-to-left text** (`ar`): mixed Latin names, tokens and figures inside Arabic sentences must read in the right order and no page may scroll sideways. Test: Task 5 adds `ar` to `e2e/translations.spec.ts` (screens-fit already covers `ar`).
2. **Letters the brand face lacks** (Hausa ɓ ɗ ƙ, Twi ɛ ɔ, Yoruba combining marks): they must render in the page's font, not a fallback box. Test: Task 5 checks that the home page of each of these languages has no `.notdef` boxes by comparing rendered widths of the headline in the page font and in a fallback.
3. **A language with no untranslated sibling left**: batch 1's e2e tests used `sw` as "a language that still reads English". After batch 3 none is left. Expected: the fallback is tested by a page whose English file has no translation (a missing file), not by a whole language. Task 5.
4. **Very long words** (German compounds, Zulu agglutination) in the header at 1024px and on a 390px phone. Test: `e2e/translations.spec.ts` header and phone checks run for every language.
5. **Typography the check cannot see** (Chinese and Japanese line breaks, Arabic punctuation ، ؛ ؟): read by the sampled reviewer of each language.

---

### Task 1: Style section, approved terms, interface strings and catalogue (per language)

One agent per language. It writes, in the workspace, a style section `style-<l>.md` (variant, address form, orthography, quotation marks, figures and dates, calls to action, how loanwords from English are handled, words that need care) and `terms-<l>.json` (the same English keys as `terms.fr`, 407 of them); in the repository, `messages/<l>.json` and `content/<l>/help/catalogue.json`. The controller merges the style sections into `docs/translation/style.md` and the terms into `content/protected-terms.json`, then locks `@messages` and `help/catalogue.json`.

- [ ] Commit per batch: `Hausa, Yoruba, Igbo, Pidgin: style, terms, interface strings`.

### Task 2: Site pages (per language)

As batch 1 Task 6: three shares per language (root files with `why/`, `solutions/`, `stories/`; `product/` with `docs/`; `industries/`).

### Task 3: Product screens (per language)

As batch 1 Task 7: three shares per language (`screens-share-{1,2,3}.txt`).

### Task 4: Help centre (per language)

As batch 1 Task 8: the remaining top-level help files first, then the 18 module batches (`help-batch-01..18.txt`).

### Task 5: Lists and browser checks

- `src/lib/paths.ts` `HELP_LOCALES`: every language.
- `test/content/translations-complete.test.ts` `SHIPPED`: every language.
- `e2e/translations.spec.ts`: every language.
- `e2e/help.spec.ts`, `home.spec.ts`, `campaign.spec.ts`, `not-found.spec.ts`: the English fallback is tested without an untranslated language.
- `test/lib/paths.test.ts`: expectations follow `HELP_LOCALES`.

### Task 6: Review by sample, fix, gate

Per language: one reviewer reads one help batch and one share of site pages in full and a label-consistency pass; one fixer applies the findings. Then the whole gate (batch 1 Task 10 Step 2), docs (`Awaiting a native reviewer` per language), commits per language and area.

## Open points for the owner

- Nobody has been named to review any of these languages. Machine translation quality is lowest for Twi, Amharic, Igbo, Hausa, Yoruba and Zulu; those drafts most need a native reader before they leave draft.
- Whether the app itself ships in these languages (help quotes its labels in translation, as in batch 1).
