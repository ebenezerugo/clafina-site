import { z } from 'zod';
import { PageMeta } from './schema';

const plan = z.object({ name: z.string(), tagline: z.string(), cta: z.string() });

export const PricingContent = z.object({
  meta: PageMeta,
  hero: z.object({ eyebrow: z.string(), title: z.string(), lede: z.string() }),
  pricesFor: z.string(), perMonth: z.string(), free: z.string(), talkToUs: z.string(), mostChosen: z.string(),
  /** Shown in place of a price when the page could not read one from the Console. */
  noPrices: z.string(),
  /** The term switch, and the line under a price billed by quarter or year. `{total}` is the term's price per place. */
  terms: z.object({ label: z.string(), month: z.string(), quarter: z.string(), year: z.string() }),
  billed: z.object({ month: z.string(), quarter: z.string(), year: z.string() }),
  /** `{amount}`: the yearly saving per place against twelve months, only when the prices give one. */
  yearlySaving: z.string(),
  /** The country's tax beside the prices: `{label}` (VAT) and `{rate}` (7.5%). */
  tax: z.object({ added: z.string(), included: z.string() }),
  /** A short note per location code, beside the prices. */
  editionNote: z.record(z.string(), z.string()),
  plans: z.object({ free: plan, starter: plan, growth: plan, business: plan, enterprise: plan }),
  limits: z.object({ users: z.string(), locations: z.string(), tills: z.string(), unlimited: z.string(), byAgreement: z.string() }),
  features: z.record(z.string(), z.string()),
  compareLink: z.string(), faqTitle: z.string(),
  faq: z.array(z.object({ q: z.string(), a: z.string() })),
});
export type PricingContent = z.infer<typeof PricingContent>;

export const CompareContent = z.object({
  meta: PageMeta, title: z.string(), lede: z.string(), limitsGroup: z.string(), featuresGroup: z.string(),
  included: z.string(), notIncluded: z.string(), feature: z.string(),
});
