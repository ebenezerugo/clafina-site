'use client';

import { useEffect } from 'react';
import type { Locale } from '@/config/locales';
import { isPlanId } from '@/config/plans';
import { campaignFrom } from '@/lib/campaign';
import { signupUrl } from '@/lib/links';
import { isTerm } from '@/lib/prices';

/**
 * /start/?plan=growth&term=year&pack=restaurant&utm_source=… goes straight on to sign-up with what it was given,
 * nothing else. Enterprise is never signed up, so `plan=enterprise` starts without a plan (Free).
 */
export function StartRedirect({ locale, packs }: { locale: Locale; packs: string[] }) {
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const plan = q.get('plan');
    const term = q.get('term');
    const pack = q.get('pack') ?? undefined;
    window.location.replace(signupUrl({
      locale,
      plan: isPlanId(plan) && plan !== 'enterprise' ? plan : undefined,
      term: isTerm(term) ? term : undefined,
      pack: pack && packs.includes(pack) ? pack : undefined,
      campaign: campaignFrom(window.location.search),
    }));
  }, [locale, packs]);
  return null;
}
