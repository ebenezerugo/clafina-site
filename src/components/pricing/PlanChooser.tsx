'use client';

import { useId, useState, type CSSProperties, type ReactNode } from 'react';
import type { Locale } from '@/config/locales';
import type { PricingContent } from '@/content/pricing';
import { signupUrl } from '@/lib/links';
import { cardText, counted, fittingPlan, tableOf } from '@/lib/plan-table';
import { planButton } from '@/lib/pricing-page';
import { planSize } from '@/lib/plan-charges';
import { formatMoney, planPrice, taxLine, termSaving, termsOffered, type ListedPlan, type Term } from '@/lib/prices';
import { PlanTable } from './CompareTable';
import { PlanSlider } from './PlanSlider';
import { usePriceList, type PriceSource } from './usePriceList';
import './pricing.css';

export type ChooserWords = Omit<PricingContent, 'meta' | 'faq' | 'faqTitle' | 'end'>;
const MOST_PLACES = 1000, MOST_PEOPLE = 10_000;

/** A sentence with its `{plan}` and `{amount}` filled in. */
const fill = (text: string, parts: Record<string, ReactNode>) =>
  text.split(/(\{\w+\})/).map((s, i) => { const key = /^\{(\w+)\}$/.exec(s)?.[1]; return key && key in parts ? <span key={i}>{parts[key]}</span> : s; });

function Stepper({ label, value, most, fewer, more, onChange }: { label: string; value: number; most: number; fewer: string; more: string; onChange: (n: number) => void }) {
  // What is being typed stands as typed (it may be empty for a moment); the figure used is always a whole one from 1 up.
  const [typed, setTyped] = useState<string | null>(null);
  const step = (n: number) => { setTyped(null); onChange(n); };
  return (
    <div className="pp-step">
      <span>{label}</span>
      <span>
        <button type="button" aria-label={fewer} disabled={value <= 1} onClick={() => step(value - 1)}>−</button>
        <input type="number" inputMode="numeric" min={1} max={most} aria-label={label} value={typed ?? value} onBlur={() => setTyped(null)}
          onChange={(e) => { setTyped(e.target.value); const n = Math.trunc(Number(e.target.value)); if (n >= 1) onChange(Math.min(n, most)); }} />
        <button type="button" aria-label={more} disabled={value >= most} onClick={() => step(value + 1)}>+</button>
      </span>
    </div>
  );
}

/**
 * The pricing page from its first words to the comparison. Everything about a plan is the Console's published list for
 * the country the visitor is in: there may be any number of plans, and with none the page names none and says "See prices
 * in the app". Giving the size of a business shows which plan holds it and what that costs.
 */
export function PlanChooser({ words: c, source, lang, locale, sales }: {
  words: ChooserWords; source: PriceSource; lang: string; locale: Locale;
  /** The sales page, or null when none is built. */
  sales: string | null;
}) {
  const id = useId();
  const { country, list, settled } = usePriceList(source);
  const [chosenTerm, setTerm] = useState<Term>('month');
  const [places, setPlaces] = useState(3);
  const [people, setPeople] = useState(18);
  // The box asks to be used until it is: then its glow stops, and each new answer moves instead.
  const [used, setUsed] = useState(false);
  const use = () => setUsed(true);
  // What the visitor set goes with them into sign-up; the numbers the box opens with are not theirs.
  const [given, setGiven] = useState(false);
  const change = (set: (n: number) => void) => (n: number) => { setGiven(true); set(n); };

  const plans = list?.plans ?? [];
  const offered = termsOffered(list);
  const term: Term = offered.includes(chosenTerm) ? chosenTerm : 'month';
  const money = (minor: number) => <span className="pp-money">{formatMoney(minor, list?.currency ?? 'USD', lang)}</span>;
  const crossed = (amount: ReactNode) => <s className="pp-was"><span className="sr-only">{c.fullPrice} </span>{amount}</s>;
  /** A term's words around an amount ("… a year"), and those words alone, under a price. */
  const each = (t: Term, minor: number) => <span className="pp-money">{c.charges.each[t].replace('{amount}', formatMoney(minor, list?.currency ?? 'USD', lang))}</span>;
  const every = (t: Term) => c.charges.each[t].replace('{amount}', '').trim();
  const less = (t: Term) => { const share = termSaving(list, t); return share >= .005 ? new Intl.NumberFormat(lang, { style: 'percent', signDisplay: 'negative', maximumFractionDigits: 0 }).format(-share) : null; };
  // The longest price sets the size of them all, so a year's total fits its card and the row stays even.
  const longest = Math.max(1, ...plans.map((p) => { const price = planPrice(p, term); return price.kind === 'priced' ? formatMoney(price.total, list!.currency, lang).length : 1; }));
  const tax = taxLine(list?.tax, lang, c.tax);
  const fits = fittingPlan(plans, places, people);
  const described = plans.some((p) => p.description);
  // One discounted plan gives every card the line, so the prices stay level with each other.
  const discounted = plans.some((p) => { const price = planPrice(p, term); return price.kind === 'priced' && price.full !== null; });

  const answer = () => {
    const plan = plans[fits];
    if (!plan) return c.fit.none;
    const price = planPrice(plan, term, { places, people }), name = <b>{plan.name}</b>;
    if (price.kind === 'priced') return fill(c.fit.priced, { plan: name, amount: <b>{each(price.term, price.total)}</b> });
    return fill(price.kind === 'free' ? c.fit.free : c.fit.sales, { plan: name });
  };

  const card = (p: ListedPlan, before: ListedPlan | undefined, isFit: boolean) => {
    const price = planPrice(p, term);
    const button = planButton(p, price, c, { locale, lang, country, sales, size: given ? { places, people } : null });
    const text = cardText(tableOf(list!), p, before, { words: c, lang, currency: list!.currency });
    const size = planSize(p, price.kind === 'priced' ? price.term : 'month', { words: c.charges, money: (n) => formatMoney(n, list!.currency, lang), counted: (w, n) => counted(w, n, lang) });
    return (
      <li key={p.code} className={`pp-card ${isFit ? 'pp-fit' : ''}`} data-testid={`plan-${p.code}`}>
        {isFit && <span className="pp-tag">{c.cards.fits}</span>}
        <h3>{p.name}</h3>
        {described && <p className="pp-about">{p.description}</p>}
        {discounted && <p data-testid={`full-${p.code}`} className="pp-full">{price.kind === 'priced' && price.full !== null && crossed(money(price.full))}</p>}
        <p data-testid={`price-${p.code}`} className={`pp-price ${price.kind === 'priced' ? '' : 'pp-word'}`}>{price.kind === 'sales' ? c.talkToUs : price.kind === 'free' ? c.free : money(price.total)}</p>
        <div className="pp-per">
          <p>{price.kind === 'sales' ? c.salesNote : price.kind === 'free' ? c.freeNote : every(price.term)}</p>
          {price.kind === 'priced' && price.term !== 'month' && price.saving !== null && <p data-testid={`saving-${p.code}`} className="text-good">{fill(c.saving[price.term], { amount: money(price.saving) })}</p>}
        </div>
        {button.href && <a data-testid={`cta-${p.code}`} href={button.href} data-signup={button.signup ? '' : undefined} className="pp-button">{button.label}</a>}
        <div className="pp-in">
          <p className="pp-head">{c.charges.inPrice}</p>
          <ul className="pp-covers" data-testid={`covers-${p.code}`}>{size.included.map((l) => <li key={l.text}>{l.text}</li>)}</ul>
        </div>
        {size.more.length > 0 && (
          <div className="pp-more" data-testid={`more-${p.code}`}>
            <p className="pp-head">{c.charges.more}</p>
            {size.more.map((l) => <p key={l.text} className="pp-money">{l.full && <>{crossed(l.full)} </>}{l.text}{l.note && <small>{l.note}</small>}</p>)}
          </div>
        )}
        {size.other.length > 0 && (
          <ul className="pp-costs" aria-label={c.charges.label} data-testid={`costs-${p.code}`}>
            {size.other.map((l, i) => <li key={i}><span>{l.name}</span><b className="pp-money">{l.full && <>{crossed(l.full)} </>}{l.price}</b>{l.notes.map((n) => <small key={n} className="pp-money">{n}</small>)}</li>)}
          </ul>
        )}
        {(text.lines.length > 0 || text.head === 'moreRoom') && (
          <div className="pp-gets">
            <p className="pp-head">{c.cards[text.head].replace('{plan}', before?.name ?? '')}</p>
            <ul>{text.lines.map((l) => <li key={l}><svg aria-hidden="true" viewBox="0 0 24 24" className="pp-tick"><path d="M20 6 9 17l-5-5" /></svg>{l}</li>)}</ul>
          </div>
        )}
      </li>
    );
  };

  /** How often to pay, above the cards and again below them: one choice, so either changes both. `where` tells them apart. */
  const terms = (where: '' | '-below') => (
    <fieldset className="pp-terms">
      <legend className="sr-only">{c.terms.label}</legend>
      {offered.map((t) => <label key={t}><input type="radio" name={`${id}-term${where}`} checked={t === term} onChange={() => setTerm(t)} data-testid={`term-${t}${where}`} /><span>{c.terms[t]}{less(t) && <small data-testid={`less-${t}${where}`} className="pp-money">{less(t)}</small>}</span></label>)}
    </fieldset>
  );

  return (
    <div className="pp" data-settled={settled} style={{ '--pp-digits': longest } as CSSProperties}>
      <section aria-labelledby="pricing-title" className="band">
        <div className={`pp-hero mx-auto max-w-7xl px-4 sm:px-6 ${plans.length ? '' : 'pp-alone'}`}>
          <div>
            <h1 id="pricing-title">{c.hero.title}</h1>
            <p className="band-muted">{c.hero.lede}</p>
          </div>
          {plans.length > 0 && (
            <div className={`pp-size ${used ? 'pp-used' : ''}`} onPointerDown={use} onFocus={use}>
              <h2>{c.fit.title}</h2>
              <Stepper label={c.fit.places} value={places} most={MOST_PLACES} fewer={c.fit.fewerPlaces} more={c.fit.morePlaces} onChange={change(setPlaces)} />
              <Stepper label={c.fit.people} value={people} most={MOST_PEOPLE} fewer={c.fit.fewerPeople} more={c.fit.morePeople} onChange={change(setPeople)} />
              <p aria-live="polite" data-testid="fits"><span key={`${places}-${people}`} className="pp-answer">{answer()}</span></p>
            </div>
          )}
        </div>
      </section>
      {!list || plans.length === 0 ? (
        <p className="mx-auto max-w-7xl px-4 py-16 text-lg font-semibold sm:px-6">
          <a data-testid="no-plans" href={signupUrl({ locale, country })} data-signup="" className="underline underline-offset-4">{c.noPrices}</a>
        </p>
      ) : (
        <>
          <h2 className="sr-only">{c.cards.label}</h2>
          {offered.length > 1 && <div className="pp-top">{terms('')}</div>}
          <PlanSlider start={Math.max(0, fits)} label={c.cards.label} earlier={c.cards.earlier} more={c.cards.more} names={plans.map((p) => c.cards.show.replace('{plan}', p.name))}>
            {plans.map((p, i) => card(p, plans[i - 1], i === fits && plans.length > 1))}
          </PlanSlider>
          {(offered.length > 1 || tax) && (
            <div className="pp-under mx-auto max-w-7xl px-4 sm:px-6">
              {offered.length > 1 && terms('-below')}
              {tax && <span data-testid="tax-line" className="pp-money">{tax}</span>}
            </div>
          )}
          <section aria-labelledby="compare-title" className="pp-compare mx-auto max-w-7xl px-4 sm:px-6">
            <h2 id="compare-title">{c.compare.title}</h2>
            <PlanTable list={list} term={term} words={c} lang={lang} mark={Math.max(0, fits)} />
          </section>
        </>
      )}
    </div>
  );
}
