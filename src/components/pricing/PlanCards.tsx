'use client';

import { useEffect, useId, useState } from 'react';
import type { Plan, PlanId } from '@/config/plans';
import { setCountry, useCountry, type CountryCode } from '@/components/switchers/CountrySwitcher';
import { planHref, type PlanLink } from '@/lib/pricing-page';
import { chooseList, formatMoney, planPrice, priceListAsk, readPriceList, taxLine, termsOffered, type PriceList, type Term } from '@/lib/prices';

export interface PlanCardText { name: string; tagline: string; cta: string; features: string[]; limits: string[] }

export interface PlanCardLabels {
  pricesFor: string; perMonth: string; free: string; talkToUs: string; noPrices: string; mostChosen: string;
  notes: Record<CountryCode, string>;
  terms: Record<Term | 'label', string>;
  billed: Record<Term, string>;
  yearlySaving: string;
  tax: { added: string; included: string };
}

/**
 * Plan cards priced from the Console's published list for the visitor's country, chosen here or in the footer.
 * The lists read at build come in as `built`; the browser then reads the visitor's country again, so a price saved in
 * the Console shows without a rebuild. A failed read keeps the built copy; no list at all shows "See prices in the app".
 * Buttons are written on the server for every country and term (`links`), so the browser only picks one.
 */
export function PlanCards({ plans, text, labels, countries, built, defaultCountry, consoleUrl, lang, links }: {
  plans: Plan[];
  text: Record<PlanId, PlanCardText>;
  labels: PlanCardLabels;
  countries: { code: CountryCode; name: string; currency: string }[];
  built: Record<CountryCode, PriceList | null>;
  defaultCountry: CountryCode;
  consoleUrl: string | null;
  lang: string;
  links: Record<PlanId, PlanLink>;
}) {
  const id = useId();
  const country = useCountry();
  const [read, setRead] = useState<Record<CountryCode, PriceList | null>>({});
  const [chosenTerm, setTerm] = useState<Term>('month');

  useEffect(() => {
    if (!consoleUrl) return;
    let live = true;
    void readPriceList(consoleUrl, priceListAsk(country)).then((list) => {
      if (live) setRead((r) => ({ ...r, [country]: list }));
    });
    return () => { live = false; };
  }, [consoleUrl, country]);

  const list = chooseList(read[country], built[country], built[defaultCountry]);
  const offered = termsOffered(list);
  const term: Term = offered.includes(chosenTerm) ? chosenTerm : 'month';
  const tax = taxLine(list?.tax, lang, labels.tax);
  const currency = countries.find((c) => c.code === country)?.currency;
  // The note names the country's currency, so it shows only when the list is in that currency.
  const note = list && list.currency === currency ? labels.notes[country] ?? '' : '';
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
      <ul className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-5">
        {plans.map((p) => {
          const t = text[p.id];
          const price = planPrice(p.id, list, term);
          const href = planHref(links[p.id], country, price.kind === 'priced' ? price.term : 'month');
          const headline = price.kind === 'sales' ? labels.talkToUs : price.kind === 'free' ? labels.free : price.kind === 'unknown' ? labels.noPrices : money(price.perMonth);
          return (
            <li key={p.id} className={`relative flex min-w-0 flex-col gap-5 rounded-2xl border bg-raised p-6 ${p.highlighted ? 'lit-frame border-transparent' : 'lift border-line shadow-sm'}`}>
              {p.highlighted && <span className="absolute -top-3 start-6 rounded-full bg-primary px-3 py-1 text-xs font-bold text-on-primary shadow-[0_6px_16px_-6px_var(--c-primary)]">{labels.mostChosen}</span>}
              <div>
                <h2 className="text-xl font-bold">{t.name}</h2>
                <p className="mt-1 text-sm text-muted">{t.tagline}</p>
              </div>
              <div>
                <p>
                  <span data-testid={`price-${p.id}`} className={price.kind === 'unknown' ? 'text-lg font-semibold' : 'text-4xl font-extrabold tracking-tight tabular'}>{headline}</span>
                  {price.kind === 'priced' ? <span className="ms-1 text-sm text-muted">{labels.perMonth}</span> : null}
                </p>
                {price.kind === 'priced' && (price.term !== 'month' || price.termMissing) && (
                  <p className="mt-1 text-sm text-muted">{price.term === 'month' ? labels.billed.month : labels.billed[price.term].replace('{total}', money(price.total))}</p>
                )}
                {price.kind === 'priced' && price.saving !== null && (
                  <p data-testid={`saving-${p.id}`} className="mt-1 text-sm font-semibold text-good">{labels.yearlySaving.replace('{amount}', money(price.saving))}</p>
                )}
              </div>
              {href && <a data-testid={`cta-${p.id}`} href={href} data-signup={p.id === 'enterprise' ? undefined : ''} className={`inline-flex min-h-12 items-center justify-center rounded-control px-5 font-semibold ${p.highlighted ? 'bg-primary text-on-primary hover:bg-primary-hover' : 'border border-line hover:bg-surface'}`}>{t.cta}</a>}
              <ul className="grid gap-1 text-sm text-muted">{t.limits.map((l) => <li key={l}>{l}</li>)}</ul>
              <ul className="grid gap-2 text-sm">
                {t.features.map((f) => (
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
