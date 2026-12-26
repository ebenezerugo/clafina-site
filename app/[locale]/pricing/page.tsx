import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { isLocale, localeInfo, type Locale } from '@/config/locales';
import { pageAvailable, routeById } from '@/config/routes';
import { loadContent } from '@/content/load';
import { PricingContent } from '@/content/pricing';
import { PlanChooser } from '@/components/pricing/PlanChooser';
import { localePath } from '@/lib/paths';
import { priceSource } from '@/lib/built-prices';
import { minorDigits, planPrice, type ListedPlan } from '@/lib/prices';
import { alternates, robotsFor, SITE_ORIGIN } from '@/lib/seo';
import { CtaBand } from '@/components/sections/ui';
import { signupUrl } from '@/lib/links';

type Props = { params: Promise<{ locale: string }> };
const localeOf = async (p: Props['params']): Promise<Locale> => { const { locale } = await p; return isLocale(locale) ? locale : 'en'; };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await localeOf(params);
  const c = loadContent(locale, 'pricing', PricingContent);
  const alt = alternates(locale, '/pricing/');
  return { metadataBase: new URL(SITE_ORIGIN), title: c.meta.title, description: c.meta.description, alternates: { canonical: alt.canonical, languages: alt.languages }, robots: robotsFor(locale) };
}

export default async function Pricing({ params }: Props) {
  const locale = await localeOf(params);
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const { meta: _meta, faq, faqTitle, end, ...words } = loadContent(locale, 'pricing', PricingContent);
  const lang = localeInfo(locale).hreflang;
  const sales = pageAvailable('contact-sales') ? localePath(locale, routeById('contact-sales')!.path) : pageAvailable('contact') ? localePath(locale, routeById('contact')!.path) : null;
  const demo = pageAvailable('demo') ? { href: localePath(locale, routeById('demo')!.path), label: t('routes.demo') } : null;
  const source = await priceSource();
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  // Offers from the default location's list as read at build, a month for the smallest business; none when there is no list.
  const monthly = (p: ListedPlan) => { const price = planPrice(p, 'month'); return price.kind === 'priced' ? price.perMonth : 0; };
  const offerList = source.built[source.defaultCountry] ?? null;
  const offers = (offerList?.plans ?? []).flatMap((p) => (p.fixed ? [{ '@type': 'Offer', name: p.name, price: monthly(p) / 10 ** minorDigits(offerList!.currency), priceCurrency: offerList!.currency }] : []));
  const appLd = { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Clafina', applicationCategory: 'BusinessApplication', offers };

  return (
    <main>
      <PlanChooser words={words} source={source} lang={lang} locale={locale} sales={sales} />

      <section aria-labelledby="faq-title" className="bg-surface">
        <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
          <h2 id="faq-title" className="text-3xl font-extrabold tracking-tight">{faqTitle}</h2>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {faq.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-4 font-semibold">{f.q}<span aria-hidden="true" className="transition-transform group-open:rotate-45">+</span></summary>
                <p className="mt-2 text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <CtaBand title={end.title} body={end.body} primary={{ href: signupUrl({ locale }), label: t('nav.startFree') }} secondary={demo} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd) }} />
    </main>
  );
}
