# Sale Animation Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Make the homepage sale illustration explain all four stages with polished artwork and accessible playback.

**Architecture:** Build four SVG fragments at build time using the existing drawing pipeline. A small client component owns visibility, playback and synchronized step selection; the server supplies content and SVGs.

**Tech Stack:** Next.js, React, SVG, CSS, Playwright.

**Spec:** docs/superpowers/specs/2026-11-13-sale-animation-design.md

## Global Constraints

No new runtime dependencies. Retain profile tokens, full-story navigation and all four explanations. Reduced motion uses still scenes.

## Review Focus

Offscreen and hidden-tab playback must stop. Pause must freeze SVG motion as well as stage progression. Keyboard selection must work. Mobile must not overflow. Reduced motion must never start automatically.

### Task 1: Four-stage homepage story

- [x] Add browser tests for stage selection, pause, viewport start and reduced motion; run to confirm the missing controls fail.
- [x] Add dedicated SVG scenes in illustrations/stories/sale-summary.mjs and register them in scripts/draw-illustrations.mjs.
- [x] Add src/components/stories/SaleSummary.tsx accepting four steps and frames, existing play/pause labels, illustrative label and full-story CTA.
- [x] Integrate it in app/[locale]/page.tsx; add scoped motion and responsive styling to illustrations.css.
- [x] Generate frames, run unit tests, typecheck, lint and build; run browser tests and inspect desktop/mobile screenshots.
- [x] Refresh the shared graph in the background. Leave changes available for user review without publishing.

## Verification

Production build passed (2,094 pages). Typecheck, lint, content and logical CSS checks passed. All 154 existing unit tests, the native artwork test and five Chrome browser tests passed. Desktop/mobile screenshots were inspected. Independent review found no actionable issues.

Ruling: used the clean existing checkout on branch improve/sale-animation; no commits or publication requested. Next.js generated AGENTS.md while starting its preview, left intact.
