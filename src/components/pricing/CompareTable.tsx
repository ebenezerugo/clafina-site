'use client';

import { CONTROLS, EVERY_PLAN } from '@/config/plans';
import type { Locale } from '@/config/locales';
import { signupUrl } from '@/lib/links';
import { LIMIT_ROWS, limitText, type PlanWords } from '@/lib/pricing-page';
import { usePriceList, type PriceSource } from './usePriceList';

const Yes = ({ label }: { label: string }) => <><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" className="mx-auto text-good"><path d="M20 6 9 17l-5-5" /></svg><span className="sr-only">{label}</span></>;
const No = ({ label }: { label: string }) => <><span aria-hidden="true" className="text-muted">—</span><span className="sr-only">{label}</span></>;

export interface CompareLabels extends PlanWords { title: string; limitsGroup: string; featuresGroup: string; included: string; notIncluded: string; feature: string; noPrices: string }

/** The Console's plans for the visitor's country side by side: what each allows and includes. */
export function CompareTable({ labels: c, source, lang, locale }: { labels: CompareLabels; source: PriceSource; lang: string; locale: Locale }) {
  const { country, list } = usePriceList(source);
  const plans = list?.plans ?? [];
  const number = (n: number) => new Intl.NumberFormat(lang).format(n);
  if (!plans.length) return <p className="mt-10 text-lg font-semibold"><a data-testid="no-plans" href={signupUrl({ locale, country })} data-signup="" className="underline underline-offset-4">{c.noPrices}</a></p>;
  const group = (label: string) => <tr><th colSpan={plans.length + 1} scope="colgroup" className="bg-surface px-4 py-2 text-start text-[13px] font-semibold text-muted">{label}</th></tr>;
  return (
    <div className="relative mt-10 max-h-[80vh] overflow-auto rounded-xl border border-line" tabIndex={0} role="region" aria-label={c.title}>
      <table className="w-full min-w-[720px] border-collapse text-sm">
        <caption className="sr-only">{c.title}</caption>
        <thead className="sticky top-0 z-10 bg-raised">
          <tr>
            <th scope="col" className="p-4 text-start font-semibold">{c.feature}</th>
            {plans.map((p) => <th key={p.code} scope="col" className="p-4 text-center text-base font-bold">{p.name}</th>)}
          </tr>
        </thead>
        <tbody>
          {group(c.limitsGroup)}
          {LIMIT_ROWS.map((row) => (
            <tr key={row.key} className="border-t border-line">
              <th scope="row" className="p-4 text-start font-medium">{c.limits[row.key]}</th>
              {plans.map((p) => <td key={p.code} className="p-4 text-center tabular">{limitText(row.of(p), c, number)}</td>)}
            </tr>
          ))}
          {group(c.featuresGroup)}
          {[...EVERY_PLAN, ...CONTROLS].map((f) => (
            <tr key={f} className="border-t border-line">
              <th scope="row" className="p-4 text-start font-medium">{c.features[f]}</th>
              {plans.map((p) => <td key={p.code} className="p-4 text-center">{(EVERY_PLAN as readonly string[]).includes(f) || (p.controls as string[]).includes(f) ? <Yes label={c.included} /> : <No label={c.notIncluded} />}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
