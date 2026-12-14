import { describe, expect, it } from 'vitest';
import { allowConnectTo } from '@/lib/csp';

const headers = "/*\n  Content-Security-Policy: default-src 'self'; connect-src 'self' https://cloudflareinsights.com; frame-ancestors 'none'\n";

describe('the API in connect-src', () => {
  it('adds the API origin, and only its origin', () => {
    expect(allowConnectTo(headers, 'https://api.example.com/some/path/')).toContain("connect-src 'self' https://cloudflareinsights.com https://api.example.com; frame-ancestors");
  });
  it('adds it once', () => {
    const once = allowConnectTo(headers, 'https://api.example.com/');
    expect(allowConnectTo(once, 'https://api.example.com/')).toBe(once);
  });
  it('leaves the headers alone with no address, and refuses plain http away from this computer', () => {
    expect(allowConnectTo(headers, undefined)).toBe(headers);
    expect(() => allowConnectTo(headers, 'http://api.example.com/')).toThrow(/https/);
    expect(allowConnectTo(headers, 'http://localhost:8090/')).toContain('http://localhost:8090');
  });
});
