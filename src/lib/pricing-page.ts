import { ALL_FEATURES, PLANS, type Limit, type Plan, type PlanId } from '../config/plans';
import type { Locale } from '../config/locales';
import type { PricingContent } from '../content/pricing';
import { signupUrl, type Country } from './links';
import { TERMS, type Term } from './prices';

/** A limit as the page writes it: a number, "No limit", or "By agreement". */
export function limitText(v: Limit, c: PricingContent, number: (n: number) => string): string {
  return v === null ? c.limits.unlimited : v === 'agreement' ? c.limits.byAgreement : number(v);
}

export function limitLines(plan: Plan, c: PricingContent, number: (n: number) => string): string[] {
  const one = (label: string, v: Limit) => `${label}: ${limitText(v, c, number)}`;
  return [one(c.limits.users, plan.limits.people), one(c.limits.locations, plan.limits.places), one(c.limits.tills, plan.limits.tills)];
}

export function featureLines(plan: Plan, c: PricingContent): string[] {
  return ALL_FEATURES.filter((f) => plan.features.includes(f)).map((f) => c.features[f] ?? f);
}

/** Where a plan's button goes: the sales page for Enterprise (never a sign-up link), else sign-up with plan, term and country. */
export type PlanLink = { sales: string | null } | { start: Record<Country, Record<Term, string>> };

/**
 * Every plan's button for every country and term, written once on the server so the browser only picks one.
 * `sales` is the sales page, or null when no sales page is built (the Enterprise card then has no button).
 */
export function planLinks(o: { locale: Locale; countries: readonly Country[]; sales: string | null }): Record<PlanId, PlanLink> {
  return Object.fromEntries(PLANS.map((p) => [p.id, p.id === 'enterprise'
    ? { sales: o.sales }
    : { start: Object.fromEntries(o.countries.map((country) => [country, Object.fromEntries(TERMS.map((term) => [term, signupUrl({ locale: o.locale, plan: p.id, term, country })]))])) }])) as Record<PlanId, PlanLink>;
}

/** The link a plan's button takes for a country and term, or null when it has none. */
export function planHref(link: PlanLink, country: Country, term: Term): string | null {
  return 'sales' in link ? link.sales : link.start[country]?.[term] ?? null;
}

export { PLANS, ALL_FEATURES, type PlanId };
