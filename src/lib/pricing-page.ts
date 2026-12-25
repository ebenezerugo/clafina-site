import { CONTROLS, EVERY_PLAN } from '../config/plans';
import type { Locale } from '../config/locales';
import type { PricingContent } from '../content/pricing';
import { signupUrl, type Country } from './links';
import type { ListedPlan, PlanPrice, Term } from './prices';

/** The page's own words for a plan's conditions and button. The plan's name and description are the Console's. */
export type PlanWords = Pick<PricingContent, 'limits' | 'features' | 'trial' | 'cta'>;

/** A limit as the page writes it: a number, or "No limit". */
export const limitText = (v: number | null, c: PlanWords, number: (n: number) => string): string => (v === null ? c.limits.unlimited : number(v));

/** Each limit a plan can have, with its words and its value; tills are never limited. */
export const LIMIT_ROWS: { key: keyof PricingContent['limits']; of: (p: ListedPlan) => number | null }[] = [
  { key: 'users', of: (p) => p.limits.peoplePerPlace },
  { key: 'locations', of: (p) => p.limits.places },
  { key: 'signIns', of: (p) => p.limits.signIns },
  { key: 'tills', of: () => null },
];

export const limitLines = (plan: ListedPlan, c: PlanWords, number: (n: number) => string): string[] => LIMIT_ROWS.map((r) => `${c.limits[r.key]}: ${limitText(r.of(plan), c, number)}`);

export const featureLines = (plan: ListedPlan, c: PlanWords): string[] => [...EVERY_PLAN, ...CONTROLS.filter((f) => plan.controls.includes(f))].map((f) => c.features[f]);

/** The plan's button: its words, and where it goes. A plan with no price here goes to sales, never to sign-up. */
export function planButton(plan: ListedPlan, price: PlanPrice, c: PlanWords, o: { locale: Locale; country: Country; sales: string | null }): { label: string; href: string | null; signup: boolean } {
  if (price.kind === 'sales') return { label: c.cta.sales, href: o.sales, signup: false };
  const term: Term = price.kind === 'priced' ? price.term : 'month';
  return {
    label: plan.default && price.kind === 'free' ? c.cta.free : c.cta.start.replace('{plan}', plan.name),
    href: signupUrl({ locale: o.locale, plan: plan.code, term, country: o.country }),
    signup: true,
  };
}
