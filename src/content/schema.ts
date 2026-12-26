import { z } from 'zod';

/** A sentence of copy. */
export const Claim = z.object({
  text: z.string().min(1),
});

/** The made-up business in an industry story: always labelled as illustrative. */
export const IllustrativeBusiness = z.object({
  name: z.string().min(1),
  place: z.string().min(1),
  label: z.literal(true),
});

export const PageMeta = z.object({ title: z.string().min(1), description: z.string().min(1).max(170) });

const Item = z.object({ id: z.string(), title: z.string().min(1), body: z.string().min(1) });
const Section = { eyebrow: z.string().min(1), title: z.string().min(1) };

/** One moment on a floating hero card: an icon from SiteIcon, two short lines and, for money, an amount. */
const HeroMoment = z.object({ icon: z.string().min(1), title: z.string().min(1), detail: z.string().min(1), amount: z.number().int().positive().optional() });
const HeroTask = z.object({ icon: z.string().min(1), title: z.string().min(1), detail: z.string().min(1), action: z.string().min(1) });
/** A small chart: a month of daily figures, the total (money when a number, else as written) and one line about it. */
const HeroTrend = z.object({ title: z.string().min(1), value: z.union([z.number().int().positive(), z.string().min(1)]), note: z.string().min(1), points: z.array(z.number().nonnegative()).min(5), from: z.string().min(1), to: z.string().min(1) });

export const HomeContent = z.object({
  meta: PageMeta,
  hero: z.object({
    eyebrow: z.string().min(1),
    title: z.string().min(1),
    lede: z.string().min(1),
    primaryCta: z.string().min(1),
    secondaryCta: z.string().min(1),
    /**
     * What the hero shows in turn: one web screen and one phone screen from each part of the business, with four
     * moments from it on the cards floating over them (a and b: a line each; c: something to act on; d: a small chart).
     * Six of them, because the timing in globals.css (hero-screen, hero-card) is cut for six.
     */
    slides: z.array(z.object({ screen: z.string().min(1), phone: z.string().endsWith('-phone'), a: HeroMoment, b: HeroMoment, c: HeroTask, d: HeroTrend })).length(6),
  }),
  oneRecord: z.object({ ...Section, intro: z.string(), currency: z.enum(['NGN', 'USD']), story: z.object({ link: z.string().min(1), watch: z.string().min(1), length: z.string().min(1), poster: z.string().min(1) }), steps: z.array(Item.extend({ visual: z.array(z.object({ label: z.string(), value: z.string() })) })).length(4) }),
  /** The film of things being made: a scene for each trade (public/stories/made/<id>-640.avif and -1280.avif, with -b and -c frames). */
  made: z.object({ ...Section, intro: z.string().min(1), cta: z.string().min(1), pause: z.string().min(1), play: z.string().min(1), scenes: z.array(Item).min(2) }),
  surfaces: z.object({
    ...Section, intro: z.string(),
    /** Each screen, with one small moment from it shown as a notification: two short lines and, for money, an amount. */
    items: z.array(Item.extend({ moment: z.object({ title: z.string().min(1), detail: z.string().min(1), amount: z.number().int().positive().optional() }) })).min(1),
    /** The receipt the till's printer is printing: the same order as on the till screen. Amounts in minor-less units. */
    receipt: z.object({ title: z.string().min(1), lines: z.array(z.object({ label: z.string().min(1), amount: z.number().int().nonnegative() })).min(1), total: z.object({ label: z.string().min(1), amount: z.number().int().positive() }), footer: z.string().min(1) }),
    /** A moment floating over the till. */
    moment: z.object({ title: z.string().min(1), detail: z.string().min(1) }),
  }),
  /** A day's work in four panels, each with a small piece of the product drawn on it. Amounts are ⟦x:…⟧ tokens. */
  day: z.object({
    title: z.string().min(1), intro: z.string().min(1),
    sell: z.object({ title: z.string().min(1), body: z.string().min(1), rows: z.array(z.object({ name: z.string().min(1), detail: z.string().min(1), state: z.string().min(1), amount: z.string().includes('⟦x:') })).length(3) }),
    stock: z.object({ title: z.string().min(1), body: z.string().min(1), enough: z.object({ name: z.string().min(1), left: z.string().min(1) }), short: z.object({ name: z.string().min(1), action: z.string().min(1) }) }),
    books: z.object({ title: z.string().min(1), body: z.string().min(1), sales: z.string().min(1), costs: z.string().min(1), profit: z.string().min(1) }),
    control: z.object({ title: z.string().min(1), body: z.string().min(1), request: z.string().min(1), by: z.string().min(1), waiting: z.string().min(1), approve: z.string().min(1), decline: z.string().min(1) }),
  }),
  /** The farm section: one picture (public/home/farm-*.avif) with the farm page's figures drawn over it as text. */
  farm: z.object({
    title: z.string().min(1), intro: z.string().min(1), cta: z.string().min(1), alt: z.string().min(1), label: z.string().min(1),
    weather: z.string().min(1), land: z.string().min(1), cost: z.string().min(1), costNote: z.string().min(1), harvest: z.string().min(1), eggs: z.string().min(1),
    attention: z.string().min(1), alerts: z.array(z.object({ title: z.string().min(1), detail: z.string().min(1), action: z.string().min(1) })).length(3),
  }),
  modules: z.object({ ...Section, intro: z.string(), items: z.record(z.string(), z.string()) }),
  industries: z.object({ ...Section, intro: z.string() }),
  works: z.object({ ...Section, items: z.array(Item).min(1) }),
  trust: z.object({ ...Section, items: z.array(Claim).min(1) }),
  /** The assistant band: a question box and suggested questions, all leading to the assistant's page. */
  ask: z.object({ ...Section, intro: z.string().min(1), placeholder: z.string().min(1), suggestions: z.array(z.string().min(1)).min(2).max(4) }),
  cta: z.object({ title: z.string().min(1), body: z.string().min(1) }),
});
export type HomeContent = z.infer<typeof HomeContent>;

/** An illustrated story: chapters drawn by scripts/draw-illustrations.mjs, a paper trail that fills as it plays. */
const StoryPaper = z.enum(['quote', 'invoice', 'order', 'waybill', 'payment', 'receipt']);
/** A picture of the story (public/stories/<story>/<frame>-640.avif and -1280.avif). */
const StoryFrame = z.string().regex(/^[a-z]+(-[a-z]+)*$/);
/** The paperwork drawn beside a scene. Every name and amount is a token, so it follows the visitor's country. */
const StoryCard = z.object({
  kicker: z.string().min(1), number: z.string().min(1),
  rows: z.array(z.object({ label: z.string().min(1), value: z.string().min(1), was: z.string().optional(), big: z.literal(true).optional(), count: z.tuple([z.number(), z.number()]).optional() })).min(1),
  note: z.object({ tone: z.enum(['info', 'ok', 'warn']), text: z.string().min(1) }).optional(),
  stamp: z.string().optional(), button: z.string().optional(),
});
export type StoryCard = z.infer<typeof StoryCard>;
export const StoryContent = z.object({
  kind: z.literal('story'),
  meta: PageMeta,
  hero: z.object({ eyebrow: z.string().min(1), title: z.string().min(1), lede: z.string().min(1) }),
  cast: z.array(z.object({ id: z.string().min(1), name: z.string().min(1), role: z.string().min(1) })).min(1),
  trailTitle: z.string().min(1),
  papers: z.array(z.object({ id: StoryPaper, name: z.string().min(1), number: z.string().min(1), stamp: z.string().min(1) })).min(1),
  /** Amounts are money tokens, worked out per country from the story's ledger, so they always add up. */
  totals: z.object({ lines: z.array(z.object({ label: z.string().min(1), amount: z.string().includes('⟦m:') })).min(1), totalLabel: z.string().min(1), total: z.string().includes('⟦m:') }),
  didLabel: z.string().min(1),
  controls: z.object({ list: z.string().min(1), play: z.string().min(1), pause: z.string().min(1), prev: z.string().min(1), next: z.string().min(1), chapter: z.string().includes('{n}') }),
  chapters: z.array(z.object({
    frame: z.string().regex(/^[a-z-]+$/), time: z.string().regex(/^\S.* \d{2}:\d{2}$/, 'time must be a day, a space and a clock time (Mon 09:02, lun. 09:02)'), place: z.string().min(1), short: z.string().min(1),
    paper: StoryPaper, done: z.array(StoryPaper), title: z.string().min(1), text: z.string().min(1),
    did: z.array(z.object({ kind: z.enum(['record', 'books', 'stock', 'people']), text: z.string().min(1) })).min(1),
    /** Where the paperwork card sits on the picture: left, top and width, in percent. */
    cardAt: z.tuple([z.number(), z.number(), z.number()]),
    /** Camera push for shots marked zoom: the point it moves towards (percent) and how far. */
    zoom: z.tuple([z.number(), z.number(), z.number().min(1)]).optional(),
    cards: z.array(StoryCard).min(1),
    shots: z.array(z.object({
      frame: StoryFrame, ms: z.number().int().min(800).max(12000), card: z.number().int().min(0).optional(), blink: StoryFrame.optional(),
      fx: z.enum(['envelope', 'van']).optional(), chip: z.string().min(1).optional(), zoom: z.literal(true).optional(),
    })).min(1),
  })).min(2),
  cta: z.object({ title: z.string().min(1), body: z.string().min(1) }),
});
export type StoryContent = z.infer<typeof StoryContent>;
