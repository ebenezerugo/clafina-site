/**
 * A price list to build and test the pricing pages with, in the API's own shape
 * (GET /api/v1/reference/countries/{CC}/prices). Its plans are made up on purpose: a name that shows on the page can
 * only have come from here.
 *   node scripts/serve-prices.mjs &   CLAFINA_API_URL=http://127.0.0.1:4390/ npm run build
 */
import { createServer } from 'node:http';

const port = Number(process.env.PORT ?? 4390);
const each = (code, name, per, minor, more = {}) => ({ code, name, per, when: 'term', included: 0, bands: [{ upTo: 0, prices: { month: minor, year: minor * 10 } }], withinMonths: 0, ...more });
const charges = (minor) => [
  each('each_place', 'Each place', 'places', minor * 2, { included: 1, bands: [{ upTo: 10, prices: { month: minor * 2, year: minor * 20 } }, { upTo: 0, prices: { month: minor, year: minor * 10 } }] }),
  each('each_person', 'Each person who signs in', 'seats', minor),
  each('leaving_fee', 'Leaving fee', '', 0, { when: 'leave', withinMonths: 6, bands: [{ upTo: 0, prices: { once: minor * 9 } }] }),
];
const plans = (month) => [
  { code: 'solo', name: 'Solo', description: 'To begin with.', fixed: null, charges: [], default: true, trialDays: 0, limits: { peoplePerPlace: 2, places: 1, signIns: 1 }, controls: [] },
  { code: 'team-10', name: 'Team of ten', description: 'For a team.', fixed: { month, year: month * 10 }, charges: charges(month / 10), default: false, trialDays: 14, limits: { peoplePerPlace: 10, places: 0, signIns: 2 }, controls: ['approvals'] },
  { code: 'group', name: 'Group', description: 'For many companies.', fixed: null, charges: [], default: false, trialDays: 0, limits: { peoplePerPlace: 0, places: 0, signIns: 0 }, controls: ['approvals', 'api', 'sso', 'multi-company'] },
];

const no = { included: 'no' }, any = { included: 'any' }, some = (amount, more = {}) => ({ included: 'some', amount, ...more });
const row = (key, name, kind, [solo, team, group], more = {}) => ({ key, name, kind, held: false, plans: { solo, 'team-10': team, group }, ...more });
const table = (each) => [
  { key: 'size', name: 'Business size', rows: [row('people', 'People in each place', 'limit', [some(2), some(10), any], { unit: 'people' }), row('places', 'Places', 'limit', [some(1), any, any], { unit: 'places' })] },
  { key: 'money', name: 'Money', rows: [row('books', 'Books and accounts', 'feature', [any, any, any]), row('payments', 'Payments and payment links', 'feature', [any, any, any])] },
  { key: 'customers', name: 'Customers and sales', rows: [
    row('invoices', 'Quotations and invoices', 'feature', [some(20, { every: 'month', then: 'remind' }), some(500, { every: 'month', then: 'charge', price: { minor: each, per: 100 } }), any], { unit: 'invoices' }),
    row('online-shop', 'Online shop', 'feature', [no, some(3, { then: 'stop' }), any], { unit: 'shops', held: true })] },
  { key: 'tools', name: 'Tools and control', rows: [
    row('assistant', 'Assistant', 'credits', [some(100, { every: 'month' }), some(1000, { every: 'month' }), some(5000, { every: 'month' })], { unit: 'credits' }),
    row('approvals', 'Approvals', 'feature', [no, any, any]), row('api', 'API and webhooks', 'feature', [no, no, any]), row('devices', 'Devices for each person', 'limit', [some(1), some(2), any], { unit: 'devices' })] },
];

createServer((req, res) => {
  const cc = /^\/api\/v1\/reference\/countries\/([A-Z]{2})\/prices$/.exec(req.url ?? '')?.[1];
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (!cc) return res.writeHead(404).end();
  const ng = cc === 'NG';
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ country: ng ? 'NG' : 'default', currency: ng ? 'NGN' : 'USD', plans: plans(ng ? 1_200_000 : 1500), tax: ng ? { label: 'VAT', ratePercent: 7.5, inclusive: false } : null, publishedAt: '2026-12-25T00:00:00Z', table: table(ng ? 50_000 : 100), version: 1, fallback: !ng }));
}).listen(port, '127.0.0.1');
