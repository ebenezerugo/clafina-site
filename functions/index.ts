import { READY_LANGUAGES } from '../src/config/locales';
import { pickLocale } from '../src/lib/negotiate';

const enabled = [...READY_LANGUAGES];

/** Cloudflare Pages Function for "/" only: send visitors to their browser's language. */
export const onRequest = ({ request }: { request: Request }): Response => {
  const url = new URL(request.url);
  const locale = pickLocale(request.headers.get('Accept-Language'), enabled);
  return new Response(null, {
    status: 302,
    headers: { Location: `/${locale}/${url.search}`, Vary: 'Accept-Language', 'Cache-Control': 'private, max-age=0' },
  });
};
