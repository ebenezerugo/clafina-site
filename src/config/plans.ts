/**
 * Clafina's own plans: their wording, limits and features only. Prices are never held here: they come from the
 * Console's published price list for each country (src/lib/prices.ts). The limits and features follow the pricing
 * model (notes/clafina-pricing-model.md): every plan is priced per place, each place brings an allowance of people,
 * and everything Clafina does is on every plan except a short list of controls for larger firms.
 */
export const PLAN_IDS = ['free', 'starter', 'growth', 'business', 'enterprise'] as const;
export type PlanId = (typeof PLAN_IDS)[number];
export type PlanFeature = 'books' | 'sales' | 'stock' | 'till' | 'shop' | 'payroll' | 'packs' | 'audit' | 'onboarding' | 'approvals' | 'api' | 'sso' | 'multi-company' | 'priority-support';

/** A limit: a number, `null` for no set limit, or `agreement` when it is set in the Enterprise agreement. */
export type Limit = number | null | 'agreement';

export interface Plan {
  id: PlanId;
  /** `people`: people who sign in, per place, pooled across the business. `places`: open places. `tills`: tills. */
  limits: { people: Limit; places: Limit; tills: Limit };
  features: PlanFeature[];
  highlighted?: boolean;
}

/** On every plan, with no charge and no cap (the pricing model's "included on every plan"). */
const EVERY_PLAN: PlanFeature[] = ['books', 'sales', 'stock', 'till', 'shop', 'payroll', 'packs', 'audit', 'onboarding'];
/** The controls for larger firms on Business and Enterprise (a proposal in the pricing model, not yet a decision). */
const CONTROLS: PlanFeature[] = ['approvals', 'api', 'sso', 'multi-company'];

export const PLANS: Plan[] = [
  { id: 'free', limits: { people: 2, places: 1, tills: null }, features: EVERY_PLAN },
  { id: 'starter', limits: { people: 3, places: null, tills: null }, features: EVERY_PLAN },
  { id: 'growth', limits: { people: 7, places: null, tills: null }, features: EVERY_PLAN, highlighted: true },
  { id: 'business', limits: { people: 15, places: null, tills: null }, features: [...EVERY_PLAN, ...CONTROLS] },
  { id: 'enterprise', limits: { people: 'agreement', places: null, tills: null }, features: [...EVERY_PLAN, ...CONTROLS, 'priority-support'] },
];

export const ALL_FEATURES: PlanFeature[] = [...EVERY_PLAN, ...CONTROLS, 'priority-support'];

/** True for a plan id the site knows. */
export const isPlanId = (v: unknown): v is PlanId => typeof v === 'string' && (PLAN_IDS as readonly string[]).includes(v);
