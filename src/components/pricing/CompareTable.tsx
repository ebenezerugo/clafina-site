'use client';

import { useId, useState } from 'react';
import type { Locale } from '@/config/locales';
import { signupUrl } from '@/lib/links';
import { areaName, boxOf, boxText, counted, rowName, sameOnAll, tableOf, type TableWords, type Writing } from '@/lib/plan-table';
import type { PriceList, Term } from '@/lib/prices';
import { usePriceList, type PriceSource } from './usePriceList';
import './pricing.css';

/** More plans than this do not fit side by side in readable columns: the table then scrolls sideways in its own box. */
const FIT_COLUMNS = 6;
const Tick = () => <svg aria-hidden="true" viewBox="0 0 24 24" className="pp-tick"><path d="M20 6 9 17l-5-5" /></svg>;

/**
 * Every plan side by side, in areas that open and close: which rows there are and what each plan has of them are the
 * Console's, and what more people and places cost is for `term`. On a narrow page one plan shows at a time and the visitor picks which. `mark` is the plan that fits.
 */
export function PlanTable({ list, term, words, lang, mark }: { list: PriceList; term?: Term; words: TableWords; lang: string; mark: number }) {
  const id = useId();
  const [picked, setPicked] = useState<string | null>(null);
  const { plans } = list;
  const c = words.compare;
  const on = Math.max(0, picked === null ? mark : plans.findIndex((p) => p.code === picked));
  const w: Writing = { words, lang, currency: list.currency };
  const at = (i: number) => (i === on ? 'on' : undefined);
  const heads = plans.map((p, i) => <th key={p.code} scope="col" className={at(i)}>{p.name}</th>);
  // The names and each area are tables of their own, so they share their column widths here.
  const columns = <colgroup><col />{plans.map((p) => <col key={p.code} />)}</colgroup>;
  const table = (
    <div className="pp-table" style={{ '--n': plans.length, '--first': `${Math.round(140 / (1.4 + plans.length))}%` } as React.CSSProperties}>
      <table aria-hidden="true" className="pp-heads">{columns}<thead><tr><td />{heads}</tr></thead></table>
      {tableOf(list, term).map((area, k) => {
        const name = areaName(area, w);
        const limits = area.rows.every((r) => r.kind === 'limit');
        return (
          <details key={area.key} open={k < 2} className="pp-area" data-testid={`area-${area.key}`}>
            <summary>
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg>
              <b>{name}</b>
              <span>{counted(limits ? c.limits : c.features, area.rows.length, lang)}{plans.length > 1 && ` · ${sameOnAll(area, plans) ? c.same : c.differs}`}</span>
            </summary>
            <table>
              <caption className="sr-only">{name}</caption>
              {columns}
              <thead className="sr-only"><tr><th scope="col">{c.feature}</th>{heads}</tr></thead>
              <tbody>
                {area.rows.map((r) => (
                  <tr key={r.key}>
                    <th scope="row">{rowName(r, w)}</th>
                    {plans.map((p, i) => {
                      const box = boxOf(r, p.code);
                      const { text, more } = boxText(r, box, w);
                      const yes = r.kind === 'feature' && box.included === 'any';
                      return <td key={p.code} className={`${at(i) ?? ''}${box.included === 'no' ? ' pp-no' : ''}`}>{yes && <Tick />}{text}{more && <small className="pp-money">{more}</small>}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        );
      })}
    </div>
  );
  return (
    <>
      {plans.length > 1 && (
        <fieldset className="pp-pick">
          <legend className="sr-only">{c.pick}</legend>
          {plans.map((p, i) => <label key={p.code}><input type="radio" name={id} checked={i === on} onChange={() => setPicked(p.code)} /><span>{p.name}</span></label>)}
        </fieldset>
      )}
      {plans.length > FIT_COLUMNS ? <div className="pp-wide" role="region" aria-label={c.title} tabIndex={0}>{table}</div> : table}
    </>
  );
}

/** The comparison on a page of its own. */
export function CompareTable({ words, noPrices, source, lang, locale }: { words: TableWords; noPrices: string; source: PriceSource; lang: string; locale: Locale }) {
  const { country, list, settled } = usePriceList(source);
  if (!list?.plans.length) return <p className="mt-10 text-lg font-semibold"><a data-testid="no-plans" href={signupUrl({ locale, country })} data-signup="" className="underline underline-offset-4">{noPrices}</a></p>;
  return <div className="pp mt-10" data-settled={settled}><PlanTable list={list} words={words} lang={lang} mark={0} /></div>;
}
