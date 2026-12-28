import type { Locale } from '../config/locales';
import type { PricingContent } from '../content/pricing';
import { signupUrl } from './links';
import { counted } from './plan-table';
import type { Size } from './plan-charges';
import type { ListedPlan, PlanPrice, Term } from './prices';

/** The plan's button: its words, and where it goes. A plan with no price here goes to sales, never to sign-up. */
export function planButton(plan: ListedPlan, price: PlanPrice, c: Pick<PricingContent, 'cta'>, o: { locale: Locale; lang: string; country: string | null; sales: string | null; size?: Size | null }): { label: string; href: string | null; signup: boolean } {
  if (price.kind === 'sales') return { label: c.cta.sales, href: o.sales, signup: false };
  const term: Term = price.kind === 'priced' ? price.term : 'month';
  return {
    label: price.kind === 'free' ? c.cta.free : plan.trialDays > 0 ? counted(c.cta.trial, plan.trialDays, o.lang) : c.cta.start.replace('{plan}', plan.name),
    href: signupUrl({ locale: o.locale, plan: plan.code, term, size: o.size, country: o.country }),
    signup: true,
  };
}
