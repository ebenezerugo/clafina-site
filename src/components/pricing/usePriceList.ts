'use client';

import { useEffect, useState } from 'react';
import { useCountry, type CountryCode } from '@/components/switchers/CountrySwitcher';
import { chooseList, priceListAsk, readPriceList, type PriceList } from '@/lib/prices';

/** The lists read at build, one per location, and where to read them again. */
export interface PriceSource { built: Record<CountryCode, PriceList | null>; defaultCountry: CountryCode; apiUrl: string | null }

/**
 * The visitor's country and its published list. The copy read at build shows first; the browser then reads the
 * country's list again, so a plan or price saved in the Console shows without a rebuild. A failed read keeps the copy.
 */
export function usePriceList({ built, defaultCountry, apiUrl }: PriceSource): { country: CountryCode; list: PriceList | null } {
  const country = useCountry();
  const [read, setRead] = useState<Record<CountryCode, PriceList | null>>({});

  useEffect(() => {
    if (!apiUrl) return;
    let current = true;
    void readPriceList(apiUrl, priceListAsk(country)).then((list) => {
      if (current) setRead((r) => ({ ...r, [country]: list }));
    });
    return () => { current = false; };
  }, [apiUrl, country]);

  return { country, list: chooseList(read[country], built[country], built[defaultCountry]) };
}
