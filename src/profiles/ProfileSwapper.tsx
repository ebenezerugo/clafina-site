'use client';

import { useEffect } from 'react';
import { visitorCountry } from '@/lib/visitor-country';
import type { ProfileId } from './profiles';

/* The names, money and patterns for every country load only once a visitor's country is known, after the page
   has drawn, so they never slow the first view. */
type Kit = typeof import('./profiles') & typeof import('./tokens');
let kit: Promise<Kit> | null = null;
let K: Kit | null = null;
const loadKit = () => (kit ??= Promise.all([import('./profiles'), import('./tokens')]).then(([a, b]) => (K = { ...a, ...b })));

/** Which profile this visitor sees, or null when nothing says where they are: the page then stays as it was built. */
async function findProfile(): Promise<ProfileId | null> {
  const { answered, country } = await visitorCountry();
  return answered ? (await loadKit()).profileFor(country) : null;
}

function swap(root: ParentNode, id: ProfileId) {
  root.querySelectorAll<HTMLElement | SVGElement>('[data-tk]').forEach((el) => {
    const [kind, key] = (el.getAttribute('data-tk') ?? '').split(':');
    if (!kind || !key) return;
    const text = K!.resolve(kind, key, id);
    // Edit React's own text node in place, so later renders keep reaching the node that is on the page.
    const only = el.childNodes.length === 1 ? el.firstChild : null;
    if (only && only.nodeType === Node.TEXT_NODE) { if (only.nodeValue !== text) only.nodeValue = text; }
    else if (el.textContent !== text) el.textContent = text;
  });
}

/** Where names and naira should follow the visitor: app screens and marked parts of pages, never prices. */
const MONEY_SCOPE = '[data-screen], [data-local-money]';
const original = new WeakMap<Text, { from: string; to: string }>();
const labels = new WeakMap<Element, { from: string; to: string }>();

function convertMoney(root: ParentNode, id: ProfileId) {
  const scopes = root instanceof Element && root.closest(MONEY_SCOPE) ? [root] : [...root.querySelectorAll(MONEY_SCOPE)];
  for (const scope of scopes) {
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode() as Text | null; n; n = walker.nextNode() as Text | null) {
      const seen = original.get(n);
      const from = seen && n.nodeValue === seen.to ? seen.from : (n.nodeValue ?? '');
      const to = K!.localiseText(from, id);
      if (to === from && !seen) continue;
      original.set(n, { from, to });
      if (n.nodeValue !== to) n.nodeValue = to;
    }
    for (const el of [scope, ...scope.querySelectorAll('[aria-label]')]) {
      const label = el.getAttribute('aria-label');
      if (!label) continue;
      const seen = labels.get(el);
      const from = seen && label === seen.to ? seen.from : label;
      const to = K!.localiseText(from, id);
      if (to === from && !seen) continue;
      labels.set(el, { from, to });
      if (label !== to) el.setAttribute('aria-label', to);
    }
  }
}

/**
 * Turns every name and money token on the page into the visitor's country's, now and as new parts of the page
 * appear (story frames, scenes that load on scroll). Pages are built with the global profile, so nothing is lost
 * if this never runs.
 */
export function ProfileSwapper() {
  useEffect(() => {
    let id: ProfileId = 'ng';
    let alive = true;
    const observer = new MutationObserver((records) => {
      for (const r of records) {
        const target = r.target instanceof Element ? r.target : r.target.parentElement;
        const tk = target?.closest('[data-tk]');
        if (tk) swap(tk.parentElement ?? document, id);
        r.addedNodes.forEach((n) => { if (n instanceof Element) swap(n.matches('[data-tk]') ? (n.parentElement ?? n) : n, id); });
        const scope = target?.closest(MONEY_SCOPE);
        if (scope) convertMoney(scope, id);
        r.addedNodes.forEach((n) => { if (n instanceof Element) convertMoney(n, id); });
      }
    });
    findProfile().then(async (found) => {
      if (!alive || found === null) return;
      await loadKit();
      if (!alive) return;
      id = found;
      document.documentElement.dataset.profile = id;
      swap(document, id);
      convertMoney(document, id);
      observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['data-tk'] });
    });
    return () => { alive = false; observer.disconnect(); };
  }, []);
  return null;
}
