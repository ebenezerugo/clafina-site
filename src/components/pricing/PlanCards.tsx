'use client';

import { useId, useState } from 'react';
import type { Locale } from '@/config/locales';
import { setCountry, type CountryCode } from '@/components/switchers/CountrySwitcher';
import { signupUrl } from '@/lib/links';
import { featureLines, limitLines, planButton, type PlanWords } from '@/lib/pricing-page';
import { formatMoney, planPrice, taxLine, termsOffered, type Term } from '@/lib/prices';
import { usePriceList, type PriceSource } from './usePriceList';

export interface PlanCardLabels extends PlanWords {
  pricesFor: string; perMonth: string; free: string; talkToUs: string; noPrices: string;
  notes: Record<CountryCode, string>;
  terms: Record<Term | 'label', string>;
  billed: Record<Term, string>;
  yearlySaving: string;
  tax: { added: string; included: string };
}

/**
 * One card for each plan the Console published for the visitor's country, chosen here or in the footer: its name,
 * description, price, trial, limits and included controls are all the list's. With no list at all the page names no
 * plan: it says "See prices in the app".
 */
export function PlanCards({ labels, countries, source, lang, locale, sales }: {
  labels: PlanCardLabels;
  countries: { code: CountryCode; name: string; currency: string }[];
  source: PriceSource;
  lang: string;
  locale: Locale;
  /** The sales page, or null when none is built. */
  sales: string | null;
}) {
  const id = useId();
  const { country, list } = usePriceList(source);
  const [chosenTerm, setTerm] = useState<Term>('month');
  const offered = termsOffered(list);
  const term: Term = offered.includes(chosenTerm) ? chosenTerm : 'month';
  const tax = taxLine(list?.tax, lang, labels.tax);
  const currency = countries.find((c) => c.code === country)?.currency;
  // The note names the country's currency, so it shows only when the list is in that currency.
  const note = list && list.currency === currency ? labels.notes[country] ?? '' : '';
  const number = (n: number) => new Intl.NumberFormat(lang).format(n);
  const money = (minor: number) => formatMoney(minor, list?.currency ?? 'USD', lang);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor={id} className="font-semibold">{labels.pricesFor}</label>
        <select id={id} value={country} onChange={(e) => setCountry(e.target.value as CountryCode)} className="min-h-11 rounded-md border border-line bg-raised px-3">
          {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
        </select>
        {note && <span className="text-sm text-muted">{note}</span>}
        {tax && <span data-testid="tax-line" className="text-sm text-muted">{tax}</span>}
      </div>
      {offered.length > 1 && (
        <fieldset className="mt-6 flex flex-wrap items-center gap-3">
          <legend className="sr-only">{labels.terms.label}</legend>
          <span aria-hidden="true" className="font-semibold">{labels.terms.label}</span>
          <div className="inline-flex rounded-control border border-line bg-raised p-1">
            {offered.map((t) => (
              <label key={t} className={`inline-flex min-h-10 cursor-pointer items-center rounded-control px-4 text-sm font-semibold ${t === term ? 'bg-primary text-on-primary' : 'text-ink hover:bg-surface'}`}>
                <input type="radio" name={`${id}-term`} value={t} checked={t === term} onChange={() => setTerm(t)} className="sr-only" data-testid={`term-${t}`} />
                {labels.terms[t]}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {!list?.plans.length && (
        <p className="mt-8 rounded-2xl border border-line bg-raised p-6 text-lg font-semibold">
          <a data-testid="no-plans" href={signupUrl({ locale, country })} data-signup="" className="underline underline-offset-4">{labels.noPrices}</a>
        </p>
      )}
      <ul className="mt-8 grid gap-6 sm:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]">
        {(list?.plans ?? []).map((p) => {
          const price = planPrice(p, term);
          const button = planButton(p, price, labels, { locale, country, sales });
          const headline = price.kind === 'sales' ? labels.talkToUs : price.kind === 'free' ? labels.free : money(price.perMonth);
          return (
            <li key={p.code} className="lift relative flex min-w-0 max-w-md flex-col gap-5 rounded-2xl border border-line bg-raised p-6 shadow-sm">
              <div>
                <h2 className="text-xl font-bold">{p.name}</h2>
                {p.description && <p className="mt-1 text-sm text-muted">{p.description}</p>}
              </div>
              <div>
                <p>
                  <span data-testid={`price-${p.code}`} className="text-4xl font-extrabold tracking-tight tabular">{headline}</span>
                  {price.kind === 'priced' ? <span className="ms-1 text-sm text-muted">{labels.perMonth}</span> : null}
                </p>
                {price.kind === 'priced' && (price.term !== 'month' || price.termMissing) && (
                  <p className="mt-1 text-sm text-muted">{price.term === 'month' ? labels.billed.month : labels.billed[price.term].replace('{total}', money(price.total))}</p>
                )}
                {price.kind === 'priced' && price.saving !== null && (
                  <p data-testid={`saving-${p.code}`} className="mt-1 text-sm font-semibold text-good">{labels.yearlySaving.replace('{amount}', money(price.saving))}</p>
                )}
                {price.kind === 'priced' && p.trialDays > 0 && <p data-testid={`trial-${p.code}`} className="mt-1 text-sm font-semibold">{labels.trial.replace('{days}', number(p.trialDays))}</p>}
              </div>
              {button.href && <a data-testid={`cta-${p.code}`} href={button.href} data-signup={button.signup ? '' : undefined} className="inline-flex min-h-12 items-center justify-center rounded-control border border-line px-5 font-semibold hover:bg-surface">{button.label}</a>}
              <ul className="grid gap-1 text-sm text-muted">{limitLines(p, labels, number).map((l) => <li key={l}>{l}</li>)}</ul>
              <ul className="grid gap-2 text-sm">
                {featureLines(p, labels).map((f) => (
                  <li key={f} className="flex gap-2"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-good"><path d="M20 6 9 17l-5-5" /></svg>{f}</li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
