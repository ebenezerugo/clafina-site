import { z } from 'zod';
import { CONTROLS, EVERY_PLAN } from '../config/plans';
import { PageMeta } from './schema';

export const PricingContent = z.object({
  meta: PageMeta,
  hero: z.object({ eyebrow: z.string(), title: z.string(), lede: z.string() }),
  pricesFor: z.string(), perMonth: z.string(), free: z.string(), talkToUs: z.string(),
  /** Shown in place of a price when the page could not read one from the Console. */
  noPrices: z.string(),
  /** `{days}`: the trial a plan starts with, when the Console gives it one. */
  trial: z.string(),
  /** A plan's button: the default plan, another plan (`{plan}` is its name), one with no price here. */
  cta: z.object({ free: z.string(), start: z.string().includes('{plan}'), sales: z.string() }),
  /** The term switch, and the line under a price billed by quarter or year. `{total}` is the term's price per place. */
  terms: z.object({ label: z.string(), month: z.string(), quarter: z.string(), year: z.string() }),
  billed: z.object({ month: z.string(), quarter: z.string(), year: z.string() }),
  /** `{amount}`: the yearly saving per place against twelve months, only when the prices give one. */
  yearlySaving: z.string(),
  /** The country's tax beside the prices: `{label}` (VAT) and `{rate}` (7.5%). */
  tax: z.object({ added: z.string(), included: z.string() }),
  /** A short note per location code, beside the prices. */
  editionNote: z.record(z.string(), z.string()),
  limits: z.object({ users: z.string(), locations: z.string(), signIns: z.string(), tills: z.string(), unlimited: z.string() }),
  /** The words for each of EVERY_PLAN and CONTROLS (src/config/plans.ts). */
  features: z.record(z.enum([...EVERY_PLAN, ...CONTROLS]), z.string()),
  compareLink: z.string(), faqTitle: z.string(),
  faq: z.array(z.object({ q: z.string(), a: z.string() })),
});
export type PricingContent = z.infer<typeof PricingContent>;

export const CompareContent = z.object({
  meta: PageMeta, title: z.string(), lede: z.string(), limitsGroup: z.string(), featuresGroup: z.string(),
  included: z.string(), notIncluded: z.string(), feature: z.string(),
});
