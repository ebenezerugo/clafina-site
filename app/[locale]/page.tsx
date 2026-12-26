import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { isLocale, localeInfo, type Locale } from '@/config/locales';
import { NAV, navItemIds } from '@/config/nav';
import { routeById } from '@/config/routes';
import { pageAvailable } from '@/config/routes';
import { HomeContent, StoryContent } from '@/content/schema';
import { loadContent } from '@/content/load';
import { signupUrl } from '@/lib/links';
import { localePath } from '@/lib/paths';
import { alternates, organizationJsonLd, robotsFor, SITE_ORIGIN } from '@/lib/seo';
import { formatMoney } from '@/screens/kit/money';
import { Screen } from '@/screens/Screen';
import { TillShowcase, firstBusiness } from '@/components/till/TillShowcase';
import { PhotoScene } from '@/components/stories/PhotoScene';
import { Tk } from '@/profiles/Tk';
import { resolveText } from '@/profiles/tokens';
import { DayPanels } from '@/components/home/DayPanels';
import { FarmSection } from '@/components/home/FarmSection';
import { AskBand } from '@/components/sections/AskBand';
import { MakingReel } from '@/components/sections/MakingReel';
import { FloatingCards, Mark } from '@/components/sections/FloatingCards';
import { PhoneDevice } from '@/components/devices/Devices';
import { CtaBand, CtaButtons, Eyebrow, Section } from '@/components/sections/ui';
import { IconTile, MODULE_ICONS, POINT_ICONS, SiteIcon, isSiteIcon } from '@/components/icons/SiteIcon';

type Props = { params: Promise<{ locale: string }> };

/** The colour of each screen's notification mark, as on the hero's cards. */
const NOTICE_TONES: Record<string, string> = {
  web: 'bg-[#dcfce7] text-[#15803d]', till: 'bg-[#dcfce7] text-[#15803d]', shop: 'bg-[#ede9fe] text-[#6d28d9]',
  phone: 'bg-[#fef3c7] text-[#b45309]', assistant: 'bg-[#ede9fe] text-[#6d28d9]', meet: 'bg-tint-sky text-primary',
};

/** What each surface's card shows: the product screen drawn on it, whether that is a phone, and the card's tint. */
const SURFACE_LOOKS: Record<string, { screen: string; phone?: boolean; tint: string }> = {
  web: { screen: 'sales-home', tint: 'bg-tint-sky' }, till: { screen: 'till-sell', tint: 'bg-tint-mint' },
  shop: { screen: 'shop-phone', phone: true, tint: 'bg-tint-lilac' }, phone: { screen: 'phone-home', phone: true, tint: 'bg-tint-sand' },
  assistant: { screen: 'assistant-chat', tint: 'bg-tint-lilac' }, meet: { screen: 'communication-meet', tint: 'bg-tint-sky' },
};

/** The soft panels of the product grid, one family each. */
const BENTO_TINTS = ['bg-tint-sky', 'bg-tint-mint', 'bg-tint-lilac', 'bg-tint-sand', 'bg-tint-sky'];

async function localeOf(params: Props['params']): Promise<Locale> {
  const { locale } = await params;
  return isLocale(locale) ? locale : 'en';
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await localeOf(params);
  const content = loadContent(locale, 'home', HomeContent);
  const alt = alternates(locale, '/');
  return {
    metadataBase: new URL(SITE_ORIGIN),
    title: content.meta.title,
    description: content.meta.description,
    alternates: { canonical: alt.canonical, languages: alt.languages },
    robots: robotsFor(locale),
    openGraph: { title: content.meta.title, description: content.meta.description, url: alt.canonical, siteName: 'Clafina', type: 'website' },
    twitter: { card: 'summary_large_image', title: content.meta.title, description: content.meta.description },
  };
}

/** A hero moment ready to draw: its icon checked, its amount written as money. */
function heroMoment(m: { icon: string; title: string; detail: string; amount?: number }, currency: 'NGN' | 'USD', locale: Locale) {
  return { icon: isSiteIcon(m.icon) ? m.icon : 'check' as const, title: m.title, detail: m.detail, amount: m.amount ? formatMoney(m.amount, currency, locale) : undefined };
}

function link(locale: Locale, id: string): string | null {
  return pageAvailable(id) ? localePath(locale, routeById(id)!.path) : null;
}

export default async function Home({ params }: Props) {
  const locale = await localeOf(params);
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const c = loadContent(locale, 'home', HomeContent);
  const org = organizationJsonLd();
  const demo = link(locale, 'demo');
  const start = { href: signupUrl({ locale }), label: c.hero.primaryCta };
  const demoCta = demo ? { href: demo, label: c.hero.secondaryCta } : null;
  const storyHref = link(locale, 'story-quo-0221');
  const makingHref = link(locale, 'industry-manufacturing');
  // The till and the online shop on the surface cards are one business's, with its pictures: the first in the till showcase.
  const business = firstBusiness(locale);
  const product = NAV.menus.find((m) => m.id === 'product')!;
  const industries = navItemIds(NAV.menus.find((m) => m.id === 'industries')!).filter((id) => id !== 'industries');


  return (
    <main data-local-money="">
      {org && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />}

      <section id="hero" aria-labelledby="hero-title" className="band relative isolate overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-x-14 gap-y-16 px-4 pt-14 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pt-20">
          <div className="lg:pb-20">
            <Eyebrow tone="band">{c.hero.eyebrow}</Eyebrow>
            <h1 id="hero-title" className="mt-6 text-5xl font-extrabold leading-[1.02] sm:text-6xl lg:text-[4.25rem]">{c.hero.title}</h1>
            <p className="band-muted mt-6 max-w-xl text-xl">{c.hero.lede}</p>
            <div className="mt-10"><CtaButtons primary={start} secondary={demoCta} tone="colour" /></div>
          </div>
          <div className="relative flex min-w-0 flex-col pb-14 lg:block lg:h-[38rem] lg:pb-0">
            <FloatingCards
              slides={c.hero.slides.map((s) => ({
                a: heroMoment(s.a, c.oneRecord.currency, locale), b: heroMoment(s.b, c.oneRecord.currency, locale),
                c: { ...s.c, icon: isSiteIcon(s.c.icon) ? s.c.icon : 'check' },
                d: { ...s.d, value: typeof s.d.value === 'number' ? formatMoney(s.d.value, c.oneRecord.currency, locale) : s.d.value },
              }))}
            />
            {/* On a small screen the product screen is shown large enough to read: its side menu is tucked out of view and it
                runs off the far edge of the page, so what shows is the working part of the screen. */}
            <div className="-me-4 h-[20rem] overflow-hidden rounded-s-xl bg-surface shadow-[0_0_0_1px_rgb(255_255_255/0.18),0_40px_80px_-30px_rgb(0_0_0/0.6)] sm:me-0 sm:h-auto sm:rounded-xl lg:absolute lg:inset-y-0 lg:start-0 lg:w-[62rem] lg:overflow-visible lg:bg-transparent lg:shadow-none">
              <div className="ms-[-11.2rem] w-[56rem] sm:ms-0 sm:w-auto sm:rounded-xl sm:p-3 lg:mt-14 lg:bg-surface lg:shadow-[0_0_0_1px_rgb(255_255_255/0.18),0_40px_80px_-30px_rgb(0_0_0/0.6)]">
                {/* One screen from each part of the business, shown in turn. */}
                <div className="relative">
                  {c.hero.slides.map((s, i) => (
                    <div key={s.screen} data-i={i} aria-hidden={i > 0 || undefined} style={{ '--i': i } as CSSProperties} className={`hero-slide hero-screen ${i ? 'absolute inset-0' : ''}`}>
                      <Screen id={s.screen} locale={locale} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <PhoneDevice className="!absolute end-4 top-[6.5rem] hidden w-[13.5rem] lg:block xl:end-0">
              <div className="hero-phone relative">
                {c.hero.slides.map((s, i) => (
                  <div key={s.phone} data-i={i} aria-hidden={i > 0 || undefined} style={{ '--i': i, '--o': '1.8s' } as CSSProperties} className={`hero-slide hero-screen ${i ? 'absolute inset-0' : ''}`}>
                    <Screen id={s.phone} locale={locale} phoneHeight={806} />
                  </div>
                ))}
              </div>
            </PhoneDevice>
          </div>
        </div>
      </section>

      <Section id="one-record" eyebrow={c.oneRecord.eyebrow} title={c.oneRecord.title} intro={c.oneRecord.intro} tone="surface" align="center">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <figure className="min-w-0">
            <a href={storyHref ?? undefined} className="group block overflow-hidden rounded-2xl border border-line shadow-[0_30px_60px_-36px_rgb(11_16_32/0.55)] transition-transform hover:-translate-y-0.5">
              {(() => {
                // The deal moment from the story itself: the same picture and the same live, country-aware quote card.
                const agree = loadContent(locale, 'stories/quo-0221', StoryContent).chapters.find((ch) => ch.frame === 'agree')!;
                const last = agree.shots.length - 1;
                return <PhotoScene base="/stories/quo-0221" chapter={agree} shot={last} show={agree.shots[last]!.frame} keep={[agree.shots[last]!.frame]}
                  label={resolveText(c.oneRecord.story.poster)} eager={false} paused={false} chapterKey={0} poster play={c.oneRecord.story.watch} />;
              })()}
            </a>
          </figure>
          <div className="min-w-0">
            <ol className="grid gap-5">
              {c.oneRecord.steps.map((step, i) => (
                <li key={step.id} data-step={step.id} className="grid grid-cols-[auto_1fr] gap-x-4">
                  <span aria-hidden="true" className="dot-river row-span-2 inline-flex size-9 items-center justify-center rounded-full text-sm font-bold text-white">{i + 1}</span>
                  <h3 className="text-lg font-bold"><Tk text={step.title} /></h3>
                  <p className="text-muted"><Tk text={step.body} /></p>
                </li>
              ))}
            </ol>
            {storyHref && (
              <a href={storyHref} className="group mt-8 inline-flex items-center gap-4 rounded-2xl bg-primary py-3 pe-6 ps-3 text-on-primary shadow-[0_18px_40px_-18px_var(--c-primary)] transition hover:-translate-y-0.5 hover:bg-primary-hover">
                <span aria-hidden="true" className="play-pulse inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-white text-primary">
                  <svg width="18" height="20" viewBox="0 0 12 14" className="ms-0.5"><path d="M1 1l10 6-10 6z" fill="currentColor" /></svg>
                </span>
                <span className="grid text-start">
                  <span className="text-lg font-bold leading-tight">{c.oneRecord.story.link}</span>
                  <span className="text-sm opacity-90">{c.oneRecord.story.length}</span>
                </span>
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1 rtl:-scale-x-100"><SiteIcon name="arrow" size={20} /></span>
              </a>
            )}
          </div>
        </div>
      </Section>

      <Section id="surfaces" eyebrow={c.surfaces.eyebrow} title={c.surfaces.title} intro={c.surfaces.intro} tone="band">
        <TillShowcase locale={locale} />
      </Section>
      {/* The six screens, on the light page under the band. Each card opens on the real product screen for that
          surface, running off the card's edge, with one moment from it floating over it as the product's own
          notification (the hero's cards), then says what the surface is for. */}
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {c.surfaces.items.map((s) => {
              const look = SURFACE_LOOKS[s.id];
              return (
                <li key={s.id} className="lift group flex min-w-0 flex-col overflow-hidden rounded-[1.75rem] border border-line bg-raised shadow-sm">
                  <div className={`surface-stage relative h-[19rem] overflow-hidden ${look?.tint ?? 'bg-tint-sky'}`}>
                    {look && (
                      <div aria-hidden="true" className={look.phone ? 'surface-shot absolute inset-x-0 top-6 mx-auto w-[14rem]' : 'surface-shot absolute start-6 top-6 w-[46rem] rounded-[1.25rem] bg-white/65 p-2 shadow-[0_0_0_1px_rgb(11_16_32/0.07),0_30px_60px_-30px_rgb(11_16_32/0.5)]'}>
                        {look.phone ? <PhoneDevice>{s.id === 'shop' ? business.phone : <Screen id={look.screen} locale={locale} phoneHeight={806} />}</PhoneDevice> : s.id === 'till' ? business.till : <Screen id={look.screen} locale={locale} />}
                      </div>
                    )}
                    <div className="absolute inset-x-5 bottom-5 flex items-center gap-3 rounded-2xl bg-raised/95 p-3.5 text-ink shadow-[0_24px_48px_-20px_rgb(11_16_32/0.45)] ring-1 ring-black/5 backdrop-blur">
                      <Mark icon={POINT_ICONS[s.id] ?? 'check'} tone={NOTICE_TONES[s.id] ?? 'bg-tint-sky text-primary'} />
                      <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{s.moment.title}</p><p className="truncate text-xs text-muted">{s.moment.detail}</p></div>
                      {s.moment.amount && <p className="text-sm font-bold tabular">{formatMoney(s.moment.amount, c.oneRecord.currency, locale)}</p>}
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-xl font-bold tracking-tight">{s.title}</h3>
                    <p className="mt-2 text-muted">{s.body}</p>
                  </div>
                </li>
              );
            })}
          </ul>
      </div>

      <Section id="made" eyebrow={c.made.eyebrow} title={c.made.title} intro={c.made.intro} tone="night">
        <MakingReel set="made" scenes={c.made.scenes.map((sc) => ({ id: sc.id, title: resolveText(sc.title), body: resolveText(sc.body) }))} pause={c.made.pause} play={c.made.play} />
        {makingHref && (
          <p className="mt-10">
            <a href={makingHref} className="group inline-flex min-h-12 items-center gap-2 rounded-control bg-white px-6 font-semibold text-[#0b1020] shadow-[0_10px_30px_-10px_rgb(0_0_0/0.45)] transition-transform duration-200 hover:-translate-y-px">
              {c.made.cta}
              <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5 rtl:-scale-x-100"><SiteIcon name="arrow" size={18} /></span>
            </a>
          </p>
        )}
      </Section>

      <DayPanels c={c.day} />
      <FarmSection c={c.farm} href={link(locale, 'industry-farm')} number={(n, digits = 0) => new Intl.NumberFormat(localeInfo(locale).hreflang, { minimumFractionDigits: digits }).format(n)} />

      <Section id="modules" eyebrow={c.modules.eyebrow} title={c.modules.title} intro={c.modules.intro} align="center">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {product.groups.map((g, i) => {
            const items = g.items;
            const wide = i === product.groups.length - 1 && product.groups.length % 3 === 2;
            return (
              <div key={g.id} className={`lift min-w-0 rounded-2xl p-7 ${BENTO_TINTS[i % BENTO_TINTS.length]} ${wide ? 'md:col-span-2' : ''}`}>
                <h3 className="text-[13px] font-semibold text-muted">{t(`nav.groups.${g.id}` as never)}</h3>
                <ul className={`mt-5 grid gap-1 ${wide ? 'sm:grid-cols-2' : ''}`}>
                  {items.map((id) => {
                    const href = link(locale, id);
                    const name = t(`routes.${id}` as never);
                    const inner = (
                      <>
                        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-raised text-primary shadow-sm ring-1 ring-line"><SiteIcon name={MODULE_ICONS[id] ?? 'check'} size={18} /></span>
                        <span className="min-w-0"><span className="block font-semibold">{name}</span><span className="mt-0.5 block text-sm text-muted">{c.modules.items[id]}</span></span>
                      </>
                    );
                    return <li key={id} className="min-w-0">{href ? <a href={href} className="flex gap-3 rounded-xl p-2.5 transition-colors hover:bg-raised/70">{inner}</a> : <span className="flex gap-3 p-2.5">{inner}</span>}</li>;
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </Section>

      <Section id="industries" eyebrow={c.industries.eyebrow} title={c.industries.title} intro={c.industries.intro}>
        <ul className="flex flex-wrap gap-3">
          {industries.map((id) => {
            const href = link(locale, id);
            const name = t(`routes.${id}` as never);
            return <li key={id}>{href ? <a href={href} className="lift group inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-raised px-5 font-medium shadow-sm">{name}<span className="text-muted transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100"><SiteIcon name="arrow" size={16} /></span></a> : <span className="inline-flex min-h-11 items-center rounded-full border border-line bg-raised px-5 font-medium">{name}</span>}</li>;
          })}
        </ul>
      </Section>

      <Section id="works-where-you-work" eyebrow={c.works.eyebrow} title={c.works.title} tone="surface" align="center">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {c.works.items.map((w) => (
            <li key={w.id} className="lift min-w-0 rounded-xl border border-line bg-raised p-6 shadow-sm">
              <IconTile name={POINT_ICONS[w.id] ?? 'check'} />
              <h3 className="mt-5 text-lg font-bold">{w.title}</h3><p className="mt-2 text-muted">{w.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <AskBand {...c.ask} href={link(locale, 'product-assistant')} />

      <Section id="trust" eyebrow={c.trust.eyebrow} title={c.trust.title} tone="night">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {c.trust.items.map((item) => {
            const text = <>{item.text}</>;
            return text ? (
              <li key={item.text} className="flex gap-4 rounded-xl border border-night-line bg-night-raised/70 p-5">
                <IconTile name="shield" tone="night" />
                <span className="pt-2.5">{text}</span>
              </li>
            ) : null;
          })}
        </ul>
      </Section>

      <CtaBand title={c.cta.title} body={c.cta.body} primary={start} secondary={demoCta} />
    </main>
  );
}
