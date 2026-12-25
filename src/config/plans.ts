/**
 * What Clafina's plans have in common. **No plan is named here**: which plans there are, their names, order, prices,
 * trials, limits and included controls are set up in the Console and read from its published price list
 * (src/lib/prices.ts). This file only knows the features the site has words for (`features` in `pricing.json`).
 */

/** On every plan, with no charge and no cap. */
export const EVERY_PLAN = ['books', 'sales', 'stock', 'till', 'shop', 'payroll', 'packs', 'audit', 'onboarding'] as const;
/** What a plan may leave out, by the Console's own codes. */
export const CONTROLS = ['approvals', 'api', 'sso', 'multi-company'] as const;

export type PlanControl = (typeof CONTROLS)[number];
export type PlanFeature = (typeof EVERY_PLAN)[number] | PlanControl;

/** True for text shaped like a plan code; whether the plan exists is the app's to say, from the Console's list. */
export const isPlanCode = (v: unknown): v is string => typeof v === 'string' && /^[a-z][a-z0-9-]{0,31}$/.test(v);
