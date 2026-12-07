import { type FixedRule, isFixed, tokens } from './leaves';

export interface Parity { errors: string[]; warnings: string[] }

/** Names whose loss is an error; the other never-translate names are ordinary words too, so only warn. */
const STRICT = new Set(['Clafina', 'Storefront Studio']);

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const count = (text: string, term: string) =>
  text.match(new RegExp(String.raw`(?<![\p{L}\p{N}_])${escape(term)}(?![\p{L}\p{N}_])`, 'gu'))?.length ?? 0;
/**
 * Each English term as a pattern for a whole phrase in any case, each word singular or plural (bills of materials),
 * its words apart or joined by hyphens (point-of-sale).
 */
const termPattern = (term: string) => new RegExp(String.raw`(?<![\p{L}\p{N}_])${term.split(/\s+/)
  .map((w) => (w.endsWith('y') ? `${escape(w.slice(0, -1))}(?:y|ies)` : `${escape(w)}(?:s|es)?`)).join(String.raw`(?:\s+|-)`)}(?![\p{L}\p{N}_])`, 'giu');
/** Lower case, without accents, one kind of apostrophe. */
const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/[’ʼ]/g, "'").toLocaleLowerCase();
/** The approved word as a pattern for folded text, each of its words free to take an ending (factures, bons de commande). */
const approvedPattern = (approved: string) => new RegExp(fold(approved).trim().split(/\s+/).map(escape).join(String.raw`\p{L}*\s+`), 'u');

/** `stem` is the first English word without a final y: text without it cannot have the term, so the pattern is skipped. */
interface Term { english: string; approved: string; stem: string; en: RegExp; tr: RegExp }
/** Each term list compiled once, longest English first. */
const compiled = new WeakMap<Record<string, string>, Term[]>();
function compile(terms: Record<string, string>): Term[] {
  let list = compiled.get(terms);
  if (!list) {
    list = Object.entries(terms).sort(([a], [b]) => b.length - a.length).map(([english, approved]) => ({
      english, approved, stem: english.toLowerCase().split(/\s+/)[0]!.replace(/y$/, ''), en: termPattern(english), tr: approvedPattern(approved),
    }));
    compiled.set(terms, list);
  }
  return list;
}

/** Approved terms the English has but the translation does not. Longest first: "bank transfer" has its own word, so its "transfer" is not checked again. */
function missingTerms(en: string, tr: string, terms: Record<string, string>): Term[] {
  let rest = en;
  const lower = en.toLowerCase();
  const folded = fold(tr);
  const out: Term[] = [];
  for (const term of compile(terms)) {
    if (!lower.includes(term.stem) || rest.search(term.en) === -1) continue;
    rest = rest.replace(term.en, (m) => ' '.repeat(m.length));
    if (!term.tr.test(folded)) out.push(term);
  }
  return out;
}

/** Compare a translated tree with its English tree. */
export function parity(en: unknown, tr: unknown, where: string, neverTranslate: readonly string[],
  opts: { terms?: Record<string, string>; fixed?: FixedRule } = {}): Parity {
  const fixed = opts.fixed ?? isFixed;
  const errors: string[] = [];
  const warnings: string[] = [];
  const at = (path: string, msg: string) => `${where} ${path} ${msg}`;

  const compare = (e: unknown, t: unknown, path: string, key: string) => {
    if (typeof e === 'string') {
      if (typeof t !== 'string') {
        errors.push(at(path, t === undefined ? 'is missing' : `must stay "${e}"`));
        return;
      }
      if (fixed({ path, key, value: e })) {
        if (t !== e) errors.push(at(path, `must stay "${e}"`));
        return;
      }
      if (tokens(e).join('\n') !== tokens(t).join('\n')) errors.push(at(path, 'tokens differ from English'));
      for (const term of neverTranslate) {
        if (count(t, term) < count(e, term)) (STRICT.has(term) ? errors : warnings).push(at(path, `drops "${term}"`));
      }
      // A warning, never an error: inflection and rephrasing make the check inexact.
      for (const { english, approved } of missingTerms(e, t, opts.terms ?? {})) warnings.push(at(path, `has "${english}" but not "${approved}"`));
      if (t === e && e.trim().split(/\s+/).length >= 4) warnings.push(at(path, 'is still English'));
    } else if (Array.isArray(e)) {
      if (!Array.isArray(t)) { errors.push(at(path, t === undefined ? 'is missing' : `must stay ${JSON.stringify(e)}`)); return; }
      if (t.length !== e.length) errors.push(at(path, `has ${t.length} items, English has ${e.length}`));
      e.slice(0, t.length).forEach((v, i) => compare(v, t[i], `${path}.${i}`, key));
    } else if (isObject(e)) {
      if (!isObject(t)) { errors.push(at(path, t === undefined ? 'is missing' : `must stay ${JSON.stringify(e)}`)); return; }
      for (const [k, v] of Object.entries(e)) compare(v, t[k], path ? `${path}.${k}` : k, k);
      for (const k of Object.keys(t)) if (!(k in e)) errors.push(at(path ? `${path}.${k}` : k, 'is not in the English file'));
    } else if (t !== e) {
      errors.push(at(path, t === undefined ? 'is missing' : `must stay "${String(e)}"`));
    }
  };
  compare(en, tr, '', '');
  return { errors, warnings };
}
