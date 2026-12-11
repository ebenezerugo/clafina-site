/**
 * The pricing page reads the Console's published prices from the visitor's browser, so the built site's
 * Content-Security-Policy must let the page connect to the Console's address, and to nothing else new.
 * Adds the origin (scheme, host and port only) to every `connect-src`; no address leaves the headers as they are.
 */
export function allowConnectTo(headers: string, address: string | null | undefined): string {
  if (!address) return headers;
  const origin = new URL(address).origin;
  if (!/^(https:\/\/[a-z0-9.-]+|http:\/\/(localhost|127\.0\.0\.1))(:\d+)?$/i.test(origin)) throw new Error(`The Console address must be https (http only on this computer), got ${origin}`);
  return headers.replace(/connect-src ([^;\n]*)/g, (all, sources: string) => (sources.split(/\s+/).includes(origin) ? all : `connect-src ${sources} ${origin}`));
}
