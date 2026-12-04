// Runs the phone Lighthouse budgets from lighthouserc.json on one share of its pages, then prints what each page
// measured: the median score of its runs (what the budgets are judged on) and the metrics of that run. CI runs the shares in parallel jobs.
//
//   node scripts/lighthouse.mjs            every page
//   node scripts/lighthouse.mjs 2/3        the second of three shares
//
// The table also goes to the job summary on GitHub, so a failure shows which metric moved without downloading anything.
//
// Same phone on every machine. Simulated throttling slows the host's CPU by a fixed factor, so a slow runner measured a
// slower phone than a fast one: the same page scored 0.93 on one runner and 0.99 on the next. Lighthouse's own guidance
// (docs/throttling.md) is to choose the CPU slowdown from the host's benchmark index. Three warm-up runs measure it (median), and
// the slowdown becomes 4 x benchmark / 2300: 4x on the runners the budgets were set on (benchmark 2200-2400), which is
// a phone of benchmark about 575, inside Lighthouse's mid-tier mobile range (125-800). Set LIGHTHOUSE_CPU_SLOWDOWN to
// a number to use that instead.
import { spawn, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const OUT = '.lighthouseci';
/** The benchmark index at which the default 4x slowdown gives the phone the budgets were set for. */
export const REFERENCE_BENCHMARK = 2300;
const DEFAULT_SLOWDOWN = 4;

/** CPU slowdown that turns a host of this benchmark index into the reference phone, kept within 1.5x-10x. */
export function slowdownFor(benchmark) {
  if (!Number.isFinite(benchmark) || benchmark <= 0) return DEFAULT_SLOWDOWN;
  const raw = (DEFAULT_SLOWDOWN * benchmark) / REFERENCE_BENCHMARK;
  return Math.round(Math.min(10, Math.max(1.5, raw)) * 10) / 10;
}

/** Starts the static server from the config, runs one Lighthouse pass on `url` and returns the host's benchmark index. */
async function measureBenchmark(collect, url) {
  const [command, ...args] = collect.startServerCommand.split(' ');
  const server = spawn(command, args, { stdio: ['ignore', 'pipe', 'inherit'] });
  try {
    await new Promise((resolve, reject) => {
      server.stdout.on('data', (d) => String(d).includes(collect.startServerReadyPattern) && resolve());
      server.on('exit', () => reject(new Error('The static server stopped before it was ready')));
    });
    // One sample wanders (2900-4200 within one CI job), so the median of three is used.
    const dir = mkdtempSync(join(tmpdir(), 'lh-bench-'));
    const samples = [];
    for (let i = 0; i < 3; i++) {
      const report = join(dir, `warmup-${i}.json`);
      spawnSync('npx', ['lighthouse', url, '--quiet', '--only-categories=performance', '--output=json', `--output-path=${report}`, '--chrome-flags=--headless=new'], { stdio: 'inherit' });
      const value = existsSync(report) ? JSON.parse(readFileSync(report, 'utf8')).environment?.benchmarkIndex : undefined;
      if (Number.isFinite(value)) samples.push(value);
    }
    rmSync(dir, { recursive: true, force: true });
    return samples.length ? median(samples) : undefined;
  } finally {
    // Wait until the port is free again: Lighthouse CI starts its own server on it next.
    const stopped = new Promise((resolve) => server.once('exit', resolve));
    if (server.exitCode === null) server.kill();
    await stopped;
  }
}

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

/** One row per page: the median of its scores (the budgets use aggregationMethod "median"), with that run's metrics. */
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

async function main() {
  const [index, count] = parseShare(process.argv[2]);
  const config = JSON.parse(readFileSync('lighthouserc.json', 'utf8'));
  const urls = share(config.ci.collect.url, index, count);
  if (!urls.length) {
    console.log(`Share ${index}/${count} has no pages`);
    return 0;
  }
  const fixed = Number(process.env.LIGHTHOUSE_CPU_SLOWDOWN);
  const benchmark = fixed > 0 ? undefined : await measureBenchmark(config.ci.collect, urls[0]);
  const slowdown = fixed > 0 ? fixed : slowdownFor(benchmark);
  const note = `CPU slowdown ${slowdown}x${benchmark ? ` (this machine's benchmark index ${Math.round(benchmark)})` : ''}`;
  console.log(note);

  const settings = config.ci.collect.settings ?? {};
  config.ci.collect = { ...config.ci.collect, url: urls, settings: { ...settings, throttling: { ...settings.throttling, cpuSlowdownMultiplier: slowdown } } };
  const rc = join(mkdtempSync(join(tmpdir(), 'lhci-')), 'lighthouserc.json');
  writeFileSync(rc, JSON.stringify(config));
  rmSync(OUT, { recursive: true, force: true });
  const run = spawnSync('npx', ['lhci', 'autorun', `--config=${rc}`], { stdio: 'inherit' });

  const reports = existsSync(OUT)
    ? readdirSync(OUT).filter((f) => /^lhr-.*\.json$/.test(f)).map((f) => JSON.parse(readFileSync(join(OUT, f), 'utf8')))
    : [];
  if (reports.length) {
    const text = `### Phone Lighthouse, share ${index}/${count}\n\n${note}\n\n${table(summarise(reports))}\n`;
    console.log(`\n${text}`);
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
  }
  return run.status ?? 1;
}

if (process.argv[1]?.endsWith('lighthouse.mjs')) process.exit(await main());
