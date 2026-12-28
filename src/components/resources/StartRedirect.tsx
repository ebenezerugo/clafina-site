'use client';

import { useEffect } from 'react';
import type { Locale } from '@/config/locales';
import { isPlanCode } from '@/config/plans';
import { campaignFrom } from '@/lib/campaign';
import { signupUrl, sizeFrom } from '@/lib/links';
import { isTerm } from '@/lib/prices';

/**
 * /start/?plan=growth&term=year&pack=restaurant&utm_source=… goes straight on to sign-up with what it was given,
 * nothing else. The app takes the plan only if the Console offers it.
 */
export function StartRedirect({ locale, packs }: { locale: Locale; packs: string[] }) {
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const plan = q.get('plan');
    const term = q.get('term');
    const pack = q.get('pack') ?? undefined;
    window.location.replace(signupUrl({
      locale,
      plan: isPlanCode(plan) ? plan : undefined,
      term: isTerm(term) ? term : undefined,
      size: sizeFrom(q),
      pack: pack && packs.includes(pack) ? pack : undefined,
      campaign: campaignFrom(window.location.search),
    }));
  }, [locale, packs]);
  return null;
}
