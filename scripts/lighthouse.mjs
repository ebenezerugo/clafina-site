// Runs the phone Lighthouse budgets from lighthouserc.json on one share of its pages, then prints what each page
// measured (median run): score and the five metrics the score is made from. CI runs the shares in parallel jobs.
//
//   node scripts/lighthouse.mjs            every page
//   node scripts/lighthouse.mjs 2/3        the second of three shares
//
// The table also goes to the job summary on GitHub, so a failure shows which metric moved without downloading anything.
import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const OUT = '.lighthouseci';

/** The pages for share `index` of `count`, dealt round-robin so every share gets a mix of page kinds. */
export function share(urls, index, count) {
  return urls.filter((_, i) => i % count === index - 1);
}

function parseShare(arg) {
  if (!arg) return [1, 1];
  const match = /^(\d+)\/(\d+)$/.exec(arg);
  if (!match || +match[1] < 1 || +match[1] > +match[2]) throw new Error(`Share must look like 2/3, got "${arg}"`);
  return [+match[1], +match[2]];
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

/** One row per page: the run Lighthouse CI asserts on (median-run), with its metrics. */
export function summarise(reports) {
  const byUrl = new Map();
  for (const lhr of reports) {
    const url = lhr.requestedUrl ?? lhr.finalUrl;
    if (!byUrl.has(url)) byUrl.set(url, []);
    byUrl.get(url).push(lhr);
  }
  return [...byUrl].map(([url, runs]) => {
    const scores = runs.map((r) => r.categories.performance.score);
    const mid = median(scores);
    const run = runs.find((r) => r.categories.performance.score === mid);
    const metric = (id) => run.audits[id].numericValue;
    return {
      page: new URL(url).pathname,
      score: mid,
      scores,
      fcp: metric('first-contentful-paint'),
      lcp: metric('largest-contentful-paint'),
      tbt: metric('total-blocking-time'),
      cls: metric('cumulative-layout-shift'),
      si: metric('speed-index'),
      benchmark: run.environment?.benchmarkIndex,
    };
  });
}

export function table(rows) {
  const ms = (v) => `${Math.round(v)} ms`;
  const lines = [
    '| Page | Performance | All runs | FCP | LCP | TBT | CLS | Speed index | CPU benchmark |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...rows.map((r) =>
      [r.page, Math.round(r.score * 100), r.scores.map((s) => Math.round(s * 100)).join(' '), ms(r.fcp), ms(r.lcp), ms(r.tbt), r.cls.toFixed(3), ms(r.si), Math.round(r.benchmark ?? 0)].join(' | '),
    ).map((l) => `| ${l} |`),
  ];
  return lines.join('\n');
}

function main() {
  const [index, count] = parseShare(process.argv[2]);
  const config = JSON.parse(readFileSync('lighthouserc.json', 'utf8'));
  const urls = share(config.ci.collect.url, index, count);
  if (!urls.length) {
    console.log(`Share ${index}/${count} has no pages`);
    return 0;
  }
  rmSync(OUT, { recursive: true, force: true });
  const run = spawnSync('npx', ['lhci', 'autorun', ...urls.map((u) => `--collect.url=${u}`)], { stdio: 'inherit' });

  const reports = existsSync(OUT)
    ? readdirSync(OUT).filter((f) => /^lhr-.*\.json$/.test(f)).map((f) => JSON.parse(readFileSync(join(OUT, f), 'utf8')))
    : [];
  if (reports.length) {
    const text = `### Phone Lighthouse, share ${index}/${count}\n\n${table(summarise(reports))}\n`;
    console.log(`\n${text}`);
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
  }
  return run.status ?? 1;
}

if (process.argv[1]?.endsWith('lighthouse.mjs')) process.exit(main());
