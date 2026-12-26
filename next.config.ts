import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  experimental: { globalNotFound: true },
  // Links are drawn again in the visitor's browser, which has no settings of its own: these two public addresses are
  // written into its code at build. Without them a staging page sent people to production's sign-up (26 Dec 2026).
  env: { CLAFINA_APP_URL: process.env.CLAFINA_APP_URL, CLAFINA_SIGNUP_URL: process.env.CLAFINA_SIGNUP_URL },
};

export default withNextIntl(nextConfig);
