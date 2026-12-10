import { ALL_FEATURES, PLANS, type Plan, type PlanId } from '../config/plans';
import type { PricingContent } from '../content/pricing';


export function limitLines(plan: Plan, c: PricingContent, number: (n: number) => string): string[] {
  const one = (label: string, v: number | null) => `${label}: ${v === null ? c.limits.unlimited : number(v)}`;
  return [one(c.limits.users, plan.limits.users), one(c.limits.locations, plan.limits.locations), one(c.limits.tills, plan.limits.tills)];
}

export function featureLines(plan: Plan, c: PricingContent): string[] {
  return ALL_FEATURES.filter((f) => plan.features.includes(f)).map((f) => c.features[f] ?? f);
}

export { PLANS, ALL_FEATURES, type PlanId };
