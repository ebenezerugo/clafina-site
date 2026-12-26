import type { ReactNode } from 'react';
import { Section } from '@/components/sections/ui';
import type { HomeContent } from '@/content/schema';
import { Tk } from '@/profiles/Tk';

const STATES = ['bg-good-fill text-good', 'bg-tint-sky text-primary', 'bg-tint-sky text-primary'];
const Pill = ({ children, tone }: { children: ReactNode; tone: string }) => <span className={`justify-self-start whitespace-nowrap rounded-full px-3 py-1 text-[13px] font-semibold ${tone}`}>{children}</span>;
const Row = ({ children, className = 'flex justify-between' }: { children: ReactNode; className?: string }) => <div className={`items-center gap-3.5 border-t border-line py-3 first:border-t-0 ${className}`}>{children}</div>;
const Amount = ({ text, className = '' }: { text: string; className?: string }) => <span className={`whitespace-nowrap text-end font-semibold tabular ${className}`}><Tk text={text} /></span>;
const Level = ({ percent, short = false }: { percent: number; short?: boolean }) => (
  <span aria-hidden="true" className="mt-2 block h-2 overflow-hidden rounded-full bg-line"><span className={`block h-full rounded-full ${short ? 'bg-warn' : 'bg-accent'}`} style={{ width: `${percent}%` }} /></span>
);

function Panel({ title, body, look, children }: { title: string; body: string; look: string; children: ReactNode }) {
  return (
    <li className={`flex min-w-0 flex-col justify-between gap-6 rounded-3xl p-6 sm:p-8 ${look}`}>
      <div>
        <h3 className="text-2xl font-bold leading-tight tracking-tight sm:text-[1.7rem]">{title}</h3>
        <p className="mt-2 max-w-[44ch] text-muted">{body}</p>
      </div>
      <div className="rounded-2xl bg-raised px-5 py-2 text-[15px] shadow-[0_16px_40px_-18px_rgb(17_21_60/0.28)]">{children}</div>
    </li>
  );
}

/** A day's work in four panels, each with a small piece of the product on it: selling, stock, the books and approvals. */
export function DayPanels({ c }: { c: HomeContent['day'] }) {
  const { sell, stock, books, control } = c;
  return (
    <Section id="day" title={c.title} intro={c.intro} align="center">
      <ul className="grid gap-5 lg:grid-cols-12">
        <Panel title={sell.title} body={sell.body} look="bg-tint-sky lg:col-span-7">
          {sell.rows.map((r, i) => (
            <Row key={r.name} className="grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_auto_6.5rem]">
              <div className="min-w-0">{r.name}<span className="block text-[13px] leading-snug text-muted">{r.detail}</span></div>
              <span className="hidden sm:block"><Pill tone={STATES[i]!}>{r.state}</Pill></span>
              <Amount text={r.amount} />
            </Row>
          ))}
        </Panel>
        <Panel title={stock.title} body={stock.body} look="bg-tint-mint lg:col-span-5">
          <Row><div className="min-w-0 flex-1">{stock.enough.name}<Level percent={72} /></div><span className="whitespace-nowrap font-semibold tabular">{stock.enough.left}</span></Row>
          <Row><div className="min-w-0 flex-1">{stock.short.name}<Level percent={16} short /></div><Pill tone="bg-warn-fill text-warn">{stock.short.action}</Pill></Row>
        </Panel>
        <Panel title={books.title} body={books.body} look="bg-tint-sand lg:col-span-5">
          <Row>{books.sales}<Amount text="⟦x:14820000⟧" /></Row>
          <Row>{books.costs}<Amount text="⟦x:12505200⟧" /></Row>
          <Row className="flex justify-between text-lg font-bold">{books.profit}<Amount text="⟦x:2314800⟧" className="text-good" /></Row>
        </Panel>
        <Panel title={control.title} body={control.body} look="bg-tint-lilac lg:col-span-7">
          <Row><div className="min-w-0">{control.request}<span className="block text-[13px] leading-snug text-muted">{control.by}</span></div><Amount text="⟦x:3200000⟧" /></Row>
          <Row className="flex flex-wrap justify-between">
            <span className="text-sm text-muted">{control.waiting}</span>
            <span className="flex gap-2 text-sm font-semibold">
              <span className="rounded-control bg-ink px-3.5 py-2 text-page">{control.approve}</span>
              <span className="rounded-control border border-line px-3.5 py-2">{control.decline}</span>
            </span>
          </Row>
        </Panel>
      </ul>
    </Section>
  );
}
