'use client';

import { useEffect, useState } from 'react';
import type { LocationCode } from '@/console/data';
import { chooseList, priceListAsk, readPriceList, type PriceList } from '@/lib/prices';
import { visitorCountry } from '@/lib/visitor-country';

/** The lists read at build, one per location, and where to read them again. */
export interface PriceSource { built: Record<LocationCode, PriceList | null>; defaultCountry: LocationCode; apiUrl: string | null }

/**
 * The price list for where the visitor is. The browser reads it afresh, so a plan or price saved in the Console shows
 * without a rebuild; a failed read keeps the copy read at build. `settled` is false until the currency is certain, so the
 * page never shows one country's money and then swaps it for another's.
 */
export function usePriceList({ built, defaultCountry, apiUrl }: PriceSource): { country: string | null; list: PriceList | null; settled: boolean } {
  // undefined: not known yet.
  const [country, setCountry] = useState<string | null | undefined>(undefined);
  const [read, setRead] = useState<PriceList | null | undefined>(undefined);

  useEffect(() => {
    let current = true;
    void (async () => {
      const at = (await visitorCountry()).country;
      if (!current) return;
      setCountry(at);
      const list = await readPriceList(apiUrl, priceListAsk(at ?? defaultCountry), 4000);
      if (current) setRead(list);
    })();
    return () => { current = false; };
  }, [apiUrl, defaultCountry]);

  const own = built[country?.toLowerCase() ?? defaultCountry];
  const settled = country !== undefined && (read !== undefined || !!own);
  return { country: country ?? null, list: chooseList(read, own, built[defaultCountry]), settled };
}
