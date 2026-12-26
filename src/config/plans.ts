/**
 * What the site knows about Clafina's plans before it has read them, which is almost nothing. **No plan is named here**:
 * which plans there are, their names, order, prices, trials, limits and what each includes are set up in the Console and
 * read from its published price list (src/lib/prices.ts).
 */

/** The controls a list from before lists carried a comparison table may name, by the Console's own codes. */
export const CONTROLS = ['approvals', 'api', 'sso', 'multi-company'] as const;
export type PlanControl = (typeof CONTROLS)[number];

/** True for text shaped like a plan code; whether the plan exists is the app's to say, from the Console's list. */
export const isPlanCode = (v: unknown): v is string => typeof v === 'string' && /^[a-z][a-z0-9-]{0,31}$/.test(v);
