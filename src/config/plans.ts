/** Clafina's own plans: what each includes. Prices per location come from the console app (src/console/data.ts). */
export const PLAN_IDS = ['free', 'growth', 'business', 'enterprise'] as const;
export type PlanId = (typeof PLAN_IDS)[number];
export type PlanFeature = 'books' | 'sales' | 'stock' | 'till' | 'shop' | 'payroll' | 'packs' | 'approvals' | 'api' | 'sso' | 'audit' | 'priority-support' | 'onboarding';

export interface Plan {
  id: PlanId;
  limits: { users: number | null; locations: number | null; tills: number | null };
  features: PlanFeature[];
  highlighted?: boolean;
}

export const PLANS: Plan[] = [
  { id: 'free', limits: { users: 2, locations: 1, tills: 1 }, features: ['books', 'sales', 'stock', 'till'] },
  { id: 'growth', limits: { users: 10, locations: 3, tills: 3 }, features: ['books', 'sales', 'stock', 'till', 'shop', 'payroll', 'packs'], highlighted: true },
  { id: 'business', limits: { users: 50, locations: 10, tills: null }, features: ['books', 'sales', 'stock', 'till', 'shop', 'payroll', 'packs', 'approvals', 'api', 'audit'] },
  { id: 'enterprise', limits: { users: null, locations: null, tills: null }, features: ['books', 'sales', 'stock', 'till', 'shop', 'payroll', 'packs', 'approvals', 'api', 'audit', 'sso', 'priority-support', 'onboarding'] },
];

export const ALL_FEATURES: PlanFeature[] = ['books', 'sales', 'stock', 'till', 'shop', 'payroll', 'packs', 'approvals', 'api', 'audit', 'sso', 'priority-support', 'onboarding'];
