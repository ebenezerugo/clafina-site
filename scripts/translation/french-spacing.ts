import { type FixedRule, type Leaf, leaves } from './leaves';

/** No-break space, before `:`. */
const NBSP = ' ';
/** Narrow no-break space, before `;` `?` `%` `»` and after `«`. */
const NNBSP = ' ';
const BEFORE: Readonly<Record<string, string>> = { ':': NBSP, ';': NNBSP, '?': NNBSP, '%': NNBSP, '»': NNBSP };
/** An ordinary space or a no-break space of any kind: the one to replace. */
const SPACE = /[    ]/;
/** What may end a word before a mark, so the space goes in: a letter, a figure, a closing bracket, quote, token or argument, an ellipsis. */
const ENDS_WORD = /[\p{L}\p{N}_)\]⟧}»"…]/u;
/** What continues an identifier, a path, a clock time or a ratio after a mark (sales:till-no-price, /aide?x, 10:50, 1:1). */
const CONTINUES = /[\p{L}\p{N}_/\\]/u;

/** One change to a string: at `at`, remove one character or none, then insert `insert`. */
interface Edit { at: number; remove: 0 | 1; insert: string }

/** True for each character inside a token ⟦…⟧, an ICU argument {…}, a URL or an e-mail address. */
function shielded(text: string): boolean[] {
  const mask: boolean[] = new Array<boolean>(text.length).fill(false);
  const cover = (start: number, end: number) => { for (let i = start; i < end; i++) mask[i] = true; };
  for (const m of text.matchAll(/⟦[^⟧]*⟧/g)) cover(m.index, m.index + m[0].length);
  let depth = 0;
  let open = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '{') { if (depth++ === 0) open = i; } else if (text[i] === '}' && depth > 0 && --depth === 0) cover(open, i + 1);
  }
  for (const m of text.matchAll(/(?:https?:\/\/|www\.)[^\s<>"«»]+/giu)) {
    let end = m.index + m[0].length;
    while (end > m.index && /[.,;:?!)]/.test(text[end - 1]!)) end--; // the sentence's own punctuation
    cover(m.index, end);
  }
  for (const m of text.matchAll(/[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu)) cover(m.index, m.index + m[0].length);
  return mask;
}

/** The edits French spacing needs, in order. */
function edits(text: string): Edit[] {
  const mask = shielded(text);
  const out: Edit[] = [];
  const add = (e: Edit) => { if (!out.some((o) => o.at === e.at && o.remove === e.remove)) out.push(e); };
  const put = (spaceAt: number, insertAt: number, want: string, insert: boolean) => {
    const s = text[spaceAt];
    if (s !== undefined && SPACE.test(s) && !mask[spaceAt]) { if (s !== want) add({ at: spaceAt, remove: 1, insert: want }); } else if (insert) add({ at: insertAt, remove: 0, insert: want });
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (mask[i]) continue;
    const prev = text[i - 1];
    const next = text[i + 1];
    if (c === '«') {
      if (next !== undefined) put(i + 1, i + 1, NNBSP, !/\s/.test(next));
    } else if (BEFORE[c] && prev !== undefined) {
      const identifier = c !== '»' && !/\s/.test(prev) && next !== undefined && CONTINUES.test(next);
      if (identifier) continue;
      const insert = !/\s/.test(prev) && (c === '»' || ENDS_WORD.test(prev));
      put(i - 1, i, BEFORE[c]!, insert);
    }
  }
  return out.sort((a, b) => a.at - b.at);
}

/**
 * The text with the no-break spaces French typography requires: U+00A0 before `:`, U+202F before `;` `?` `%` `»` and after `«`.
 * Replaces a space of the wrong kind and inserts one where the mark follows a word, but never inside a token, an ICU
 * argument, a URL or an e-mail address, nor in a clock time, a ratio or an identifier (10:50, 1:1, sales:till-no-price).
 */
export function frenchSpacing(text: string): string {
  let out = '';
  let from = 0;
  for (const e of edits(text)) {
    out += text.slice(from, e.at) + e.insert;
    from = e.at + e.remove;
  }
  return out + text.slice(from);
}

/** Copy leaves of the translation, as English decides what is copy. */
function copyPairs(en: unknown, tr: unknown, fixed: FixedRule): Leaf[] {
  const english = new Map(leaves(en).map((l) => [l.path, l]));
  return leaves(tr).filter((l) => { const e = english.get(l.path); return !!e && !fixed(e); });
}

/** A line for each copy leaf of a French file that French spacing would change. */
export function frenchSpacingProblems(en: unknown, tr: unknown, where: string, fixed: FixedRule): string[] {
  return copyPairs(en, tr, fixed).filter((l) => frenchSpacing(l.value) !== l.value)
    .map((l) => `${where} ${l.path} needs French spacing (run npm run translations:typography -- fr)`);
}

/** Each string value of a JSON text: its leaf path and the offsets of its literal, quotes included. */
function stringLiterals(raw: string): { path: string; start: number; end: number }[] {
  const out: { path: string; start: number; end: number }[] = [];
  let i = 0;
  const ws = () => { while (i < raw.length && /[\s﻿]/.test(raw[i]!)) i++; };
  const str = (): [number, number] => {
    const start = i++;
    while (raw[i] !== '"') i += raw[i] === '\\' ? 2 : 1;
    return [start, ++i];
  };
  const join = (path: string, k: string | number) => (path ? `${path}.${k}` : String(k));
  const value = (path: string): void => {
    ws();
    const c = raw[i];
    if (c === '{') {
      i++; ws();
      if (raw[i] === '}') { i++; return; }
      for (;;) {
        ws();
        const [s, e] = str();
        const key = JSON.parse(raw.slice(s, e)) as string;
        ws(); i++; // the colon
        value(join(path, key));
        ws();
        if (raw[i++] === '}') return;
      }
    } else if (c === '[') {
      i++; ws();
      if (raw[i] === ']') { i++; return; }
      for (let n = 0; ; n++) {
        value(join(path, n));
        ws();
        if (raw[i++] === ']') return;
      }
    } else if (c === '"') {
      const [start, end] = str();
      out.push({ path, start, end });
    } else {
      while (i < raw.length && !/[\s,\]}]/.test(raw[i]!)) i++;
    }
  };
  value('');
  return out;
}

/** A literal's text and, for each of its UTF-16 units, the offset in `raw` it starts at (one more entry: the closing quote). */
function decode(raw: string, start: number, end: number): { text: string; at: number[] } {
  let text = '';
  const at: number[] = [];
  for (let i = start + 1; i < end - 1;) {
    at.push(i);
    if (raw[i] === '\\') {
      const n = raw[i + 1] === 'u' ? 6 : 2;
      text += JSON.parse(`"${raw.slice(i, i + n)}"`) as string;
      i += n;
    } else {
      text += raw[i];
      i++;
    }
  }
  at.push(end - 1);
  return { text, at };
}

/**
 * A JSON text with every copy leaf respaced, changing only the spaces French spacing adds or replaces: key order, layout,
 * escapes, line endings and the final newline stay as they were. `changed` counts the strings that changed.
 */
export function respaceJson(raw: string, en: unknown, fixed: FixedRule): { text: string; changed: number } {
  JSON.parse(raw); // a broken file is named by the caller, never half rewritten
  const english = new Map(leaves(en).map((l) => [l.path, l]));
  const cuts: { from: number; to: number; insert: string }[] = [];
  let changed = 0;
  for (const lit of stringLiterals(raw)) {
    const e = english.get(lit.path);
    if (!e || fixed(e)) continue;
    const { text, at } = decode(raw, lit.start, lit.end);
    const list = edits(text);
    if (!list.length) continue;
    changed++;
    for (const ed of list) cuts.push({ from: at[ed.at]!, to: ed.remove ? at[ed.at + 1]! : at[ed.at]!, insert: ed.insert });
  }
  let text = raw;
  for (const c of cuts.sort((a, b) => b.from - a.from || b.to - a.to)) text = text.slice(0, c.from) + c.insert + text.slice(c.to);
  return { text, changed };
}
