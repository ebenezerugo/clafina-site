import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error -- plain JavaScript script, no type declarations
import { share, summarise, table } from '../../scripts/lighthouse.mjs';

const lhr = (url: string, score: number, tbt: number) => ({
  requestedUrl: url,
  categories: { performance: { score } },
  environment: { benchmarkIndex: 1500 },
  audits: {
    'first-contentful-paint': { numericValue: 1000 },
    'largest-contentful-paint': { numericValue: 1200 },
    'total-blocking-time': { numericValue: tbt },
    'cumulative-layout-shift': { numericValue: 0 },
    'speed-index': { numericValue: 1100 },
  },
});

describe('lighthouse shares', () => {
  it('deals every page to exactly one share', () => {
    const urls: string[] = JSON.parse(readFileSync('lighthouserc.json', 'utf8')).ci.collect.url;
    const shares = [1, 2, 3].map((i) => share(urls, i, 3));
    expect(shares.flat().sort()).toEqual([...urls].sort());
    for (const s of shares) expect(s.length).toBeGreaterThan(0);
  });
});

describe('lighthouse summary', () => {
  it('reports the median run of each page with its metrics', () => {
    const rows = summarise([
      lhr('http://127.0.0.1:4311/en/', 0.99, 10),
      lhr('http://127.0.0.1:4311/en/', 0.93, 300),
      lhr('http://127.0.0.1:4311/en/', 0.96, 150),
    ]);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ page: '/en/', score: 0.96, tbt: 150, scores: [0.99, 0.93, 0.96] });
    expect(table(rows)).toContain('| /en/ | 96 | 99 93 96 | 1000 ms | 1200 ms | 150 ms | 0.000 | 1100 ms | 1500 |');
  });
});
