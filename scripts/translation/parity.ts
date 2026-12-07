import { type FixedRule, isFixed, tokens } from './leaves';

export interface Parity { errors: string[]; warnings: string[] }

/** Names whose loss is an error; the other never-translate names are ordinary words too, so only warn. */
const STRICT = new Set(['Clafina', 'Storefront Studio']);

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const count = (text: string, term: string) =>
  text.match(new RegExp(String.raw`(?<![\p{L}\p{N}_])${escape(term)}(?![\p{L}\p{N}_])`, 'gu'))?.length ?? 0;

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
