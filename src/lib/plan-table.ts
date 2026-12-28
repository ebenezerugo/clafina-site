/**
 * What the pricing page says about the Console's plans side by side. Which rows there are, and what each plan includes
 * of each, are the Console's (`table` in its price list); this only puts them into the page's words.
 */
import type { PricingContent } from '../content/pricing';
import { formatMoney, planPrice, type ListedPlan, type PlanArea, type PlanBox, type PlanRow, type PriceList } from './prices';

export type TableWords = Pick<PricingContent, 'compare' | 'areas' | 'rows' | 'units'>;
/** How the page writes: its words, its language, and the list's currency. */
export interface Writing { words: TableWords; lang: string; currency: string }

const NONE: PlanBox = { included: 'no' };
export const boxOf = (row: PlanRow, plan: string): PlanBox => row.plans[plan] ?? NONE;

const limitBox = (n: number | null): PlanBox => (n === null ? { included: 'any' } : { included: 'some', amount: n });

/** The table of a list. One published before lists carried a table says only what its plans do: their limits and controls. */
export function tableOf(list: PriceList): PlanArea[] {
  if (list.table.length) return list.table;
  const row = (key: string, kind: PlanRow['kind'], of: (p: ListedPlan) => PlanBox): PlanRow => ({ key, name: '', kind, held: false, plans: Object.fromEntries(list.plans.map((p) => [p.code, of(p)])) });
  const control = (key: string, code: ListedPlan['controls'][number]) => row(key, 'feature', (p) => ({ included: p.controls.includes(code) ? 'any' : 'no' }));
  return [
    { key: 'size', name: '', rows: [row('people', 'limit', (p) => limitBox(p.limits.peoplePerPlace)), row('places', 'limit', (p) => limitBox(p.limits.places))] },
    { key: 'tools', name: '', rows: [control('approvals', 'approvals'), control('api', 'api'), control('sso', 'sso'), control('companies', 'multi-company'), row('devices', 'limit', (p) => limitBox(p.limits.signIns))] },
  ];
}

const english = (lang: string) => lang.toLowerCase().startsWith('en');
/** A name of the Console's in the page's language. In English the Console's own name stands, so renaming there shows here. */
const named = (own: string, translated: string | undefined, lang: string) => (english(lang) && own ? own : translated ?? own);
export const areaName = (a: PlanArea, w: Writing) => named(a.name, w.words.areas[a.key], w.lang);
export const rowName = (r: PlanRow, w: Writing) => named(r.name, w.words.rows[r.key], w.lang);

const count = (n: number, lang: string) => new Intl.NumberFormat(lang).format(n);
export const counted = (words: { one: string; other: string }, n: number, lang: string) =>
  (new Intl.PluralRules(lang).select(n) === 'one' ? words.one : words.other).replace('{n}', count(n, lang));

/** What is counted, after its number. The Console names it in English; elsewhere only what the row's name does not already say is written. */
function withUnit(row: PlanRow, n: number, w: Writing): string {
  const unit = row.kind === 'limit' || !row.unit ? undefined : w.words.units[row.unit] ?? (english(w.lang) && n !== 1 ? row.unit : undefined);
  return unit ? `${count(n, w.lang)} ${unit}` : count(n, w.lang);
}

export interface BoxText { text: string; more?: string }
/** One box in words: "Yes", "No", "No limit", "20 invoices a month", and what more costs when more is charged for. */
export function boxText(row: PlanRow, box: PlanBox, w: Writing): BoxText {
  const c = w.words.compare;
  if (box.included === 'no') return { text: c.no };
  if (box.included === 'any' || box.amount === undefined) return { text: row.kind === 'feature' ? c.yes : c.noLimit };
  const n = withUnit(row, box.amount, w);
  const text = row.kind === 'limit' ? n : box.every ? c.every[box.every].replace('{n}', n) : c.upTo.replace('{n}', n);
  if (box.then !== 'charge' || !box.price) return { text };
  const { minor, per } = box.price;
  const amount = formatMoney(minor, w.currency, w.lang);
  return { text, more: per === 1 ? c.extraEach.replace('{amount}', amount) : c.extraPer.replace('{amount}', amount).replace('{n}', count(per, w.lang)) };
}

const A_MONTH = { day: 30, week: 30 / 7, month: 1, quarter: 1 / 3, year: 1 / 12 } as const;
/** How much a box gives, to compare two of the same row: nothing, so many a month, or everything. */
const worth = (b: PlanBox) => (b.included === 'no' ? 0 : b.included === 'any' ? Infinity : (b.amount ?? 0) * (b.every ? A_MONTH[b.every] : 1));

const sameBox = (a: PlanBox, b: PlanBox) => a.included === b.included && a.amount === b.amount && a.every === b.every && a.then === b.then && a.price?.minor === b.price?.minor && a.price?.per === b.price?.per;
/** True when every plan has the whole area, on the same terms. */
export const sameOnAll = (area: PlanArea, plans: ListedPlan[]) =>
  area.rows.every((r) => { const first = boxOf(r, plans[0]!.code); return first.included !== 'no' && plans.every((p) => sameBox(first, boxOf(r, p.code))); });

/** What most businesses look for first, when a card has room for only a few. */
const FIRST = ['invoices', 'books', 'payments', 'stock', 'crm', 'wallets', 'payroll', 'online-shop', 'workspaces', 'storage'];
const place = (key: string) => { const i = FIRST.indexOf(key); return i < 0 ? FIRST.length : i; };
const CARD_LINES = 5;

export interface CardText { head: 'includes' | 'adds' | 'moreRoom'; lines: string[] }
/**
 * The few lines of a plan's card. When the plan has all the one before it has, they are what it adds; otherwise they are
 * the plan's own first features, so a card never claims "everything in" a plan it does not cover.
 */
export function cardText(table: PlanArea[], plan: ListedPlan, before: ListedPlan | undefined, w: Writing): CardText {
  const rows = table.flatMap((a) => a.rows);
  const features = rows.filter((r) => r.kind !== 'limit');
  const line = (r: PlanRow) => { const box = boxOf(r, plan.code); return box.included === 'some' ? `${rowName(r, w)}: ${boxText(r, box, w).text}` : rowName(r, w); };
  const covers = !!before && rows.every((r) => worth(boxOf(r, plan.code)) >= worth(boxOf(r, before.code)));
  if (!covers) return { head: 'includes', lines: features.filter((r) => boxOf(r, plan.code).included !== 'no').sort((a, b) => place(a.key) - place(b.key)).slice(0, CARD_LINES).map(line) };
  const lines = features.filter((r) => worth(boxOf(r, plan.code)) > worth(boxOf(r, before.code))).slice(0, CARD_LINES).map(line);
  return { head: lines.length ? 'adds' : 'moreRoom', lines };
}

/** The most people a plan has room for, and the most places. */
const room = ({ limits: l }: ListedPlan) => ({ people: l.places === null || l.peoplePerPlace === null ? Infinity : l.places * l.peoplePerPlace, places: l.places ?? Infinity });
const roomier = (a: ListedPlan, b: ListedPlan) => { const x = room(a), y = room(b); return x.people === y.people ? x.places > y.places : x.people > y.people; };

/**
 * The plan to suggest to a business of so many places and so many people in all (its places share their room), or -1 when
 * none holds it: the smallest that does, wherever it stands in the list and whether or not it shows a price. When a priced
 * plan with more room costs such a business less a month, it is that one.
 */
export function fittingPlan(plans: ListedPlan[], places: number, people: number): number {
  const holds = plans.filter(({ limits: l }) => (l.places === null || l.places >= places) && (l.peoplePerPlace === null || l.peoplePerPlace * places >= people));
  const smallest = holds.reduce<ListedPlan | undefined>((best, p) => (best && !roomier(best, p) ? best : p), undefined);
  if (!smallest) return -1;
  const cost = (p: ListedPlan) => { const price = planPrice(p, 'month', { places, people }); return price.kind === 'priced' ? price.perMonth : price.kind === 'free' ? 0 : Infinity; };
  const best = holds.reduce((a, p) => (cost(p) < cost(a) || (cost(p) === cost(a) && roomier(a, p)) ? p : a), smallest);
  return plans.indexOf(cost(smallest) === Infinity ? smallest : best);
}
