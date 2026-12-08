import { NAIRA, TOKEN } from '../../src/profiles/tokens';
import { type FixedRule, isFixed, tokens, tokensWellFormed } from './leaves';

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
/**
 * Regular plurals that change the end of a word, on folded text: [singular ending, plural ending].
 * Plurals that only add letters (-r → -res, -z → -zes, -s → -ses, -ción → -ciones, -eau → -eaux, +s, +es)
 * need no entry: the pattern already lets a word take an ending.
 */
const PLURAL_ENDINGS: readonly (readonly [string, string])[] = [
  ['ao', 'oes'], // pt solução → soluções, aprovação → aprovações
  ['el', 'eis'], // pt imóvel → imóveis
  ['al', 'ais'], // pt canal → canais
  ['al', 'aux'], // fr journal → journaux
  ['il', 'is'], // pt perfil → perfis
  ['m', 'ns'], // pt item → itens
  ['z', 'ces'], // es luz → luces
];
/** One folded word as a pattern: the word itself, or its plural where the plural changes the ending. */
const wordForms = (word: string) => {
  const plurals = PLURAL_ENDINGS.filter(([one]) => word.length > one.length && word.endsWith(one))
    .map(([one, many]) => escape(word.slice(0, -one.length) + many));
  return plurals.length ? `(?:${[escape(word), ...plurals].join('|')})` : escape(word);
};
/** The approved word as a pattern for folded text, each of its words free to take an ending (factures, bons de commande, soluções). */
const approvedPattern = (approved: string) => new RegExp(fold(approved).trim().split(/\s+/).map(wordForms).join(String.raw`\p{L}*\s+`), 'u');

/** `stem` is the first English word without a final y: text without it cannot have the term, so the pattern is skipped. */
interface Term { english: string; forms: string[]; stem: string; en: RegExp; tr: RegExp[] }
/** Each term list compiled once, longest English first. */
const compiled = new WeakMap<Record<string, string>, Term[]>();
function compile(terms: Record<string, string>): Term[] {
  let list = compiled.get(terms);
  if (!list) {
    list = Object.entries(terms).sort(([a], [b]) => b.length - a.length).map(([english, approved]) => {
      // "فاتورة|فواتير": any one of the forms will do.
      const forms = approved.split('|').map((f) => f.trim()).filter(Boolean);
      return { english, forms, stem: english.toLowerCase().split(/\s+/)[0]!.replace(/y$/, ''), en: termPattern(english), tr: forms.map(approvedPattern) };
    });
    compiled.set(terms, list);
  }
  return list;
}

/**
 * The naira amounts in a string as the browser reads them for conversion (sign, figure, scale), sorted. A comma that
 * ends a clause after the figure ("₦200,000, the") is punctuation, not part of the amount.
 */
const nairaFigures = (text: string) =>
  [...text.matchAll(NAIRA)].map((m) => `${m[1] ? '-' : ''}₦${m[2]!.replace(/,+$/, '')}${(m[3] ?? '').toLowerCase()}`).sort();

/** A token followed directly by a letter, or by an apostrophe and a letter (⟦n:hotel⟧'de, ⟦n:hotel⟧da). */
const ENDING_ON_TOKEN = new RegExp(String.raw`${TOKEN.source}['’]?\p{L}`, 'u');

/** A whole value that is one identifier (industry-retail, sales.order:open): it holds no terms. */
const IDENTIFIER = /^[a-z0-9]+(?:[-_.:/][a-z0-9]+)+$/;

/**
 * Approved terms the English has but the translation does not. Longest first: "bank transfer" has its own word, so its
 * "transfer" is not checked again. Text inside a token is not prose (⟦n:sales⟧ is not the word "sales").
 */
function missingTerms(en: string, tr: string, terms: Record<string, string>): Term[] {
  if (IDENTIFIER.test(en)) return [];
  let rest = en.replace(new RegExp(TOKEN.source, 'g'), (m) => ' '.repeat(m.length));
  const lower = rest.toLowerCase();
  const folded = fold(tr);
  const out: Term[] = [];
  for (const term of compile(terms)) {
    if (!lower.includes(term.stem) || rest.search(term.en) === -1) continue;
    rest = rest.replace(term.en, (m) => ' '.repeat(m.length));
    if (!term.tr.some((re) => re.test(folded))) out.push(term);
  }
  return out;
}

/** Compare a translated tree with its English tree. */
export function parity(en: unknown, tr: unknown, where: string, neverTranslate: readonly string[],
  opts: { terms?: Record<string, string>; fixed?: FixedRule; locale?: string } = {}): Parity {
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
      else if (!tokensWellFormed(t)) errors.push(at(path, 'has a broken token'));
      // The browser converts these into the visitor's money, so they must read exactly as the English writes them.
      const naira = nairaFigures(e);
      if (naira.join(' ') !== nairaFigures(t).join(' ')) errors.push(at(path, `changes the naira figures (English: ${naira.join(', ')})`));
      for (const term of neverTranslate) {
        if (count(t, term) < count(e, term)) (STRICT.has(term) ? errors : warnings).push(at(path, `drops "${term}"`));
      }
      // A warning, never an error: inflection and rephrasing make the check inexact.
      for (const { english, forms } of missingTerms(e, t, opts.terms ?? {})) warnings.push(at(path, `has "${english}" but not "${forms.join('" or "')}"`));
      // Turkish suffixes cannot sit on a token: the browser fills it in, so the ending would attach to the wrong word.
      if (opts.locale === 'tr' && ENDING_ON_TOKEN.test(t)) warnings.push(at(path, 'puts an ending on ⟦…⟧'));
      if (t === e && e.trim().split(/\s+/).length >= 4) warnings.push(at(path, 'is still English'));
    } else if (Array.isArray(e)) {
      if (!Array.isArray(t)) { errors.push(at(path, t === undefined ? 'is missing' : `must stay ${JSON.stringify(e)}`)); return; }
      if (t.length !== e.length) errors.push(at(path, `has ${t.length} items, English has ${e.length}`));
      e.slice(0, t.length).forEach((v, i) => compare(v, t[i], `${path}.${i}`, key));
    } else if (isObject(e)) {
      if (!isObject(t)) { errors.push(at(path, t === undefined ? 'is missing' : `must stay ${JSON.stringify(e)}`)); return; }
      for (const [k, v] of Object.entries(e)) compare(v, t[k], path ? `${path}.${k}` : k, k);
      for (const k of Object.keys(t)) if (!Object.hasOwn(e, k)) errors.push(at(path ? `${path}.${k}` : k, 'is not in the English file'));
    } else if (t !== e) {
      errors.push(at(path, t === undefined ? 'is missing' : `must stay "${String(e)}"`));
    }
  };
  compare(en, tr, '', '');
  return { errors, warnings };
}
