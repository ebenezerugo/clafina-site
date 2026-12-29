/**
 * What the pricing page says about the Console's plans side by side. Which rows there are, and what each plan includes
 * of each, are the Console's (`table` in its price list); this only puts them into the page's words.
 */
import type { PricingContent } from '../content/pricing';
import { formatMoney, offersTerm, planPrice, type ListedPlan, type PlanArea, type PlanBox, type PlanRow, type PriceList, type Term } from './prices';

export type TableWords = Pick<PricingContent, 'compare' | 'areas' | 'rows' | 'units' | 'charges'>;
/** How the page writes: its words, its language, and the list's currency. */
export interface Writing { words: TableWords; lang: string; currency: string }

const NONE: PlanBox = { included: 'no' };
export const boxOf = (row: PlanRow, plan: string): PlanBox => row.plans[plan] ?? NONE;

const limitBox = (n: number | null): PlanBox => (n === null ? { included: 'any' } : { included: 'some', amount: n });

/** What a plan charges each term for more of a thing: each person who signs in (`seats`) or each place (`places`). */
const extra = (p: ListedPlan, per: 'seats' | 'places') => p.charges.find((c) => c.when === 'term' && c.per === per);
/** How many of it the price covers before more is paid for: every business has one of each. */
const covered = (c: { included: number }) => Math.max(1, c.included);

/** A box for a plan that sells more: how many are included, then what each extra one costs for the term, or a month when the plan is not sold for it. */
function soldBox(p: ListedPlan, per: 'seats' | 'places', chosen: Term): PlanBox | undefined {
  const c = extra(p, per);
  if (!c) return undefined;
  const term: Term = offersTerm(p, chosen) ? chosen : 'month';
  const minor = c.bands[0]?.prices[term];
  return { included: 'some', amount: covered(c), ...(minor ? { then: 'charge' as const, price: { minor, per: 1, term } } : {}) };
}

/**
 * The rows for people and places as totals for the whole business, once any plan sells more of either: how many each plan
 * includes and what an extra one costs. A person counts once however many places they work in.
 */
function totals(row: PlanRow, plans: ListedPlan[], term: Term): PlanRow {
  if (row.key === 'people' && plans.some((p) => extra(p, 'seats')))
    return { ...row, total: true, plans: Object.fromEntries(plans.map((p) => { const most = room(p).people; return [p.code, soldBox(p, 'seats', term) ?? limitBox(most === Infinity ? null : most)]; })) };
  if (row.key === 'places' && plans.some((p) => extra(p, 'places')))
    return { ...row, plans: Object.fromEntries(plans.map((p) => [p.code, soldBox(p, 'places', term) ?? boxOf(row, p.code)])) };
  return row;
}

/** The table of a list, with what more people and places cost for a term. One published before lists carried a table says only what its plans do: their limits and controls. */
export function tableOf(list: PriceList, term: Term = 'month'): PlanArea[] {
  return areasOf(list).map((a) => ({ ...a, rows: a.rows.map((r) => (r.kind === 'limit' ? totals(r, list.plans, term) : r)) }));
}

function areasOf(list: PriceList): PlanArea[] {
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
/** A row of totals for people is called "People", as the page already says it; the Console's name is for its limit in each place. */
export const rowName = (r: PlanRow, w: Writing) => (r.total ? w.words.areas[r.key] : undefined) ?? named(r.name, w.words.rows[r.key], w.lang);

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
  const { minor, per, term } = box.price;
  const money = formatMoney(minor, w.currency, w.lang);
  const amount = term ? w.words.charges.each[term].replace('{amount}', money) : money;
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
 *
 * A plan that sells more holds any size, so what it includes says whom it is made for: a business that already fills what a
 * plan includes, in people or in places, is suggested the largest such plan. Being the cheapest for a crowd does not make a
 * small plan the right one.
 */
export function fittingPlan(plans: ListedPlan[], places: number, people: number): number {
  const holds = plans.filter(({ limits: l }) => (l.places === null || l.places >= places) && (l.peoplePerPlace === null || l.peoplePerPlace * places >= people));
  const smallest = holds.reduce<ListedPlan | undefined>((best, p) => (best && !roomier(best, p) ? best : p), undefined);
  if (!smallest) return -1;
  const includes = (p: ListedPlan) => { const s = extra(p, 'seats'), l = extra(p, 'places'); return { people: s ? covered(s) : 0, places: l ? covered(l) : 0 }; };
  const filled = holds.filter((p) => { const i = includes(p); return (i.people > 1 && people >= i.people) || (i.places > 1 && places >= i.places); });
  if (filled.length) return plans.indexOf(filled.reduce((a, p) => { const x = includes(a), y = includes(p); return y.people > x.people || (y.people === x.people && y.places > x.places) ? p : a; }));
  const cost = (p: ListedPlan) => { const price = planPrice(p, 'month', { places, people }); return price.kind === 'priced' ? price.total : price.kind === 'free' ? 0 : Infinity; };
  const best = holds.reduce((a, p) => (cost(p) < cost(a) || (cost(p) === cost(a) && roomier(a, p)) ? p : a), smallest);
  return plans.indexOf(cost(smallest) === Infinity ? smallest : best);
}
