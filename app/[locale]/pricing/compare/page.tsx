import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { isLocale, localeInfo, type Locale } from '@/config/locales';
import { loadContent } from '@/content/load';
import { CompareContent, PricingContent } from '@/content/pricing';
import { CompareTable } from '@/components/pricing/CompareTable';
import { priceSource } from '@/lib/built-prices';
import { alternates, robotsFor, SITE_ORIGIN } from '@/lib/seo';
import { notFound } from 'next/navigation';

type Props = { params: Promise<{ locale: string }> };
const localeOf = async (p: Props['params']): Promise<Locale> => { const { locale } = await p; return isLocale(locale) ? locale : 'en'; };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await localeOf(params);
  const c = loadContent(locale, 'pricing-compare', CompareContent);
  const alt = alternates(locale, '/pricing/compare/');
  return { metadataBase: new URL(SITE_ORIGIN), title: c.meta.title, description: c.meta.description, alternates: { canonical: alt.canonical, languages: alt.languages }, robots: robotsFor(locale) };
}

export default async function Compare({ params }: Props) {
  const locale = await localeOf(params);
  setRequestLocale(locale);
  const c = loadContent(locale, 'pricing-compare', CompareContent);
  const p = loadContent(locale, 'pricing', PricingContent);

  return (
    <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{c.title}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">{c.lede}</p>
      <CompareTable
        source={await priceSource()} lang={localeInfo(locale).hreflang} locale={locale}
        labels={{ ...c, noPrices: p.noPrices, limits: p.limits, features: p.features, trial: p.trial, cta: p.cta }}
      />
    </main>
  );
}
