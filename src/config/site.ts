
/** A checkable fact: either its real value or a note on what to put there. */
export type Fact<T> = { value: T } | { placeholder: string };

export function fact<T>(f: Fact<T>): T | undefined {
  return 'value' in f ? f.value : undefined;
}

const todo = <T>(placeholder: string): Fact<T> => ({ placeholder });
/**
 * The addresses the browser needs too. Each is read by its full name, which is what the build replaces with the value
 * (`env` in next.config.ts); `process.env[name]` is always empty in the browser.
 */
const IN_BROWSER: Record<string, string | undefined> = {
  CLAFINA_APP_URL: process.env.CLAFINA_APP_URL,
  CLAFINA_SIGNUP_URL: process.env.CLAFINA_SIGNUP_URL,
};
/** A fact set per environment at build time (GitHub environment variables), else still to fill in. */
const fromEnv = (name: string, placeholder: string): Fact<string> => {
  const value = (process.env[name] ?? IN_BROWSER[name])?.trim();
  return value ? { value } : { placeholder: `${placeholder} (or set ${name} for the environment)` };
};
/**
 * A web address set per environment. Accepts it with or without https:// (a bare "app.example.com" is common in
 * settings forms), and fails the build with a clear message when it is not an address at all.
 */
const urlFromEnv = (name: string, placeholder: string, { folder = false } = {}): Fact<string> => {
  const set = fromEnv(name, placeholder);
  if (!('value' in set)) return set;
  const raw = /^[a-z][a-z0-9+.-]*:\/\//i.test(set.value) ? set.value : `https://${set.value}`;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(`${name} must be a web address such as https://app.example.com/, got "${set.value}"`);
  }
  // Links are built relative to the app address, so it must end in "/" or its last part would be replaced.
  if (folder && !url.pathname.endsWith('/')) url.pathname += '/';
  return { value: url.toString() };
};

/**
 * Facts someone can check and act on. Fill these in before go-live; production refuses placeholders.
 * Moves into the CMS later.
 */
export const SITE = {
  legalName: todo<string>('Registered company name, e.g. "Clafina Technologies Ltd"'),
  address: todo<string>('Registered office address, one line'),
  emails: {
    hello: todo<string>('General enquiries inbox'),
    sales: todo<string>('Sales inbox'),
    support: todo<string>('Support inbox'),
    privacy: todo<string>('Privacy and data-protection inbox'),
    security: todo<string>('Security reports inbox'),
    press: todo<string>('Press inbox'),
  },
  appUrl: urlFromEnv('CLAFINA_APP_URL', 'Web app address, e.g. https://app.clafina.com/', { folder: true }),
  signupUrl: urlFromEnv('CLAFINA_SIGNUP_URL', 'Sign-up address, e.g. https://app.clafina.com/signup'),
  /**
   * The API's public address, where the pricing page reads each country's published prices
   * (`api/v1/reference/countries/{CC}/prices`, the API's copy of the Console's lists; the Console is never on the internet) at build
   * and in the visitor's browser. Public, no secret. Unset, the page shows the plans with "See prices in the app".
   */
  apiUrl: urlFromEnv('CLAFINA_API_URL', 'API public address, e.g. https://api.clafina.com/', { folder: true }),
  stores: {
    appStore: todo<string>('App Store listing URL'),
    googlePlay: todo<string>('Google Play listing URL'),
    tillDesktop: todo<string>('Desktop till download URL'),
    tillAndroid: todo<string>('Android till download URL'),
    tillWeb: todo<string>('Browser till address'),
  },
  ios: {
    teamId: todo<string>('Apple developer team ID'),
    bundleId: todo<string>('iOS bundle ID, e.g. com.clafina.app'),
  },
  android: {
    packageName: todo<string>('Android package name'),
    sha256Fingerprints: todo<string[]>('Release signing certificate SHA-256 fingerprints'),
  },
  socials: {
    x: todo<string>('X profile URL'),
    linkedin: todo<string>('LinkedIn page URL'),
    instagram: todo<string>('Instagram profile URL'),
    facebook: todo<string>('Facebook page URL'),
    youtube: todo<string>('YouTube channel URL'),
    tiktok: todo<string>('TikTok profile URL'),
  },
  /** Open roles on Careers. Empty or a placeholder: the page says there are none open. */
  openRoles: todo<{ title: string; place: string; href: string }[]>('Open roles: title, place and the application link'),
  crmEndpoint: todo<string>('Where form leads are sent (CRM endpoint or webhook)'),
  turnstileSiteKey: todo<string>('Bot-check site key for the lead form'),
};

/** Fallbacks preview builds use while the app addresses are placeholders. */
export const PREVIEW_APP_URL = 'https://app.clafina.com/';
export const PREVIEW_SIGNUP_URL = 'https://app.clafina.com/signup';

function placeholders(prefix: string, node: unknown): string[] {
  if (node && typeof node === 'object' && 'placeholder' in node) return [`${prefix} is a placeholder`];
  if (node && typeof node === 'object' && !('value' in node)) {
    return Object.entries(node).flatMap(([k, v]) => placeholders(`${prefix}.${k}`, v));
  }
  return [];
}

/**
 * Settings a production build should have but ships without: each is a warning, not a stop, so an unset one never
 * blocks the next deploy. Without the API's address the pricing page builds with no prices, its paid plans say
 * "See prices in the app", and neither the browser read nor its connect-src is added.
 */
export function settingsWarnings(): string[] {
  return placeholders('SITE.apiUrl', SITE.apiUrl).map((p) => `${p}: the pricing page ships without prices`);
}

/** Placeholders a production build cannot ship with. */
export function settingsProblems(): string[] {
  const required: [string, unknown][] = [
    ['SITE.legalName', SITE.legalName],
    ['SITE.address', SITE.address],
    ['SITE.emails', SITE.emails],
    ['SITE.appUrl', SITE.appUrl],
    ['SITE.signupUrl', SITE.signupUrl],
  ];
  required.push(['SITE.stores', SITE.stores], ['SITE.ios', SITE.ios], ['SITE.android', SITE.android]);
  required.push(['SITE.crmEndpoint', SITE.crmEndpoint], ['SITE.turnstileSiteKey', SITE.turnstileSiteKey]);
  return required.flatMap(([name, node]) => placeholders(name, node));
}
