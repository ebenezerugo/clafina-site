import type React from 'react';
import type { Locale } from '@/config/locales';
import { loadContent } from '@/content/load';
import { TillIndustriesScreen } from '@/content/screens';
import { ReceiptPrinter } from '@/components/devices/Devices';
import { SiteIcon } from '@/components/icons/SiteIcon';
import { formatMoney } from '@/screens/kit/money';
import { ShopPhoneView } from '@/screens/ShopPhone';
import { TillSellView } from '@/screens/TillSell';
import { IndustryRotator } from './IndustryRotator';

const NOTICE_TONE = 'bg-[#dcfce7] text-[#15803d]';

export type SlideParts = { notice: React.ReactNode; till: React.ReactNode; printer: React.ReactNode; phone: React.ReactNode };

/** The four parts one business shows: the notice, the till, its receipt and its online shop. */
export function industryParts(locale: Locale, id: string, worldFirst = false): SlideParts {
  const c = loadContent(locale, 'screens/till-industries', TillIndustriesScreen);
  const found = c.industries.find((x) => x.id === id);
  if (!found) throw new Error(`No till content for ${id}`);
  const ind = worldFirst ? { ...found, items: worldDishesFirst(found.items), phone: { ...found.phone, dishes: worldDishesFirst(found.phone.dishes) } } : found;
  const money = (n: number) => formatMoney(n, c.currency, locale);
  const label = c.label.replace('{industry}', ind.headline);
  return {
    notice: (
      <>
        <span className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl ${NOTICE_TONE}`}><SiteIcon name={ind.notice.icon} size={18} /></span>
        <div><p className="text-sm font-semibold">{ind.notice.title}</p><p className="text-xs text-muted">{ind.notice.detail}</p></div>
      </>
    ),
    till: (
      <TillSellView locale={locale} c={{
        illustrative: true, label, currency: c.currency, search: ind.search, online: c.online, cashier: ind.cashier,
        business: { name: ind.phone.shop.name, initials: ind.phone.shop.initials, brand: ind.phone.brand },
        nav: c.nav.map((n) => ({ ...n, label: n.label.replace('{catalogue}', ind.catalogue), active: n.icon === 'till' })), payIcons: c.payIcons,
        categories: ind.categories, items: ind.items, order: { ...ind.order, pay: c.pay, charge: c.charge },
      }} />
    ),
    printer: (
      <ReceiptPrinter title={ind.receipt.title} lines={ind.receipt.lines.map((l) => ({ label: l.label, amount: money(l.amount) }))}
        total={{ label: ind.receipt.total.label, amount: money(ind.receipt.total.amount) }} footer={ind.receipt.footer} />
    ),
    phone: (
      <ShopPhoneView locale={locale} brand={ind.phone.brand} height={806} c={{
        illustrative: true, label, currency: c.currency, shop: ind.phone.shop, pickup: ind.phone.pickup, categories: ind.phone.categories,
        active: ind.phone.active, sectionCount: ind.phone.sectionCount, dishes: ind.phone.dishes, basket: ind.phone.basket,
      }} />
    ),
  };
}

/** Pictures of dishes known in one region. A small card shows only the first few things on a menu, and those should be dishes any country knows. */
const REGIONAL = ['/products/restaurant/jollof.webp', '/products/restaurant/moi-moi.webp'];
/** The same menu with its regional dishes moved to the end, in their own order. */
function worldDishesFirst<T extends { img?: string }>(list: T[]): T[] {
  const regional = (x: T) => !!x.img && REGIONAL.includes(x.img);
  return [...list.filter((x) => !regional(x)), ...list.filter(regional)];
}

/** The first business's till and online shop, with their pictures, for cards that show one screen without the rest of the showcase. */
export function firstBusiness(locale: Locale): Pick<SlideParts, 'till' | 'phone'> {
  const { till, phone } = industryParts(locale, loadContent(locale, 'screens/till-industries', TillIndustriesScreen).industries[0]!.id, true);
  return { till, phone };
}

/**
 * The till, its receipt printer and the business's online shop, shown for one kind of business after another, so
 * nobody reads the till as a restaurant till. Only the first business is in the page; each other one is a small
 * static file (app/(fragments)) fetched just before it is shown, so the page starts as light as before.
 */
export function TillShowcase({ locale }: { locale: Locale }) {
  const c = loadContent(locale, 'screens/till-industries', TillIndustriesScreen);
  const slides = c.industries.map((ind) => ({
    id: ind.id, chip: ind.chip, headline: ind.headline,
    images: [...new Set([...ind.items.map((i) => i.img), ...ind.phone.dishes.map((d) => d.img)])],
  }));
  return <IndustryRotator locale={locale} lead={c.lead} chooser={c.chooser} slides={slides} first={industryParts(locale, c.industries[0]!.id)} />;
}
