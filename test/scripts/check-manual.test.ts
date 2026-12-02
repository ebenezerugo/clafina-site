import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkManual } from '../../scripts/check-content';
import { errorsOf, permissionsOf, phoneScreensOf, screensOf } from '../../scripts/sync-inventory';
import { makeTempDir } from '../helpers/tmp';

const catalogue = readFileSync('content/en/help/catalogue.json', 'utf8');
const screens = JSON.stringify({ kind: 'screens', synced: 'web', items: [{ key: 'sales/invoices' }, { key: 'sales/invoices/:id' }] });
const errors = (list: unknown[]) => JSON.stringify({ kind: 'help-errors', errors: list });
const page = (extra: Record<string, unknown> = {}) => ({ page: '/sales/invoices', purpose: 'Invoices you sent.', lastChecked: '2026-12-02', ...extra });
const manual = (pages: unknown[]) => JSON.stringify({ kind: 'help-manual', module: 'sales', sources: ['test'], pages });
const root = (files: Record<string, string>) =>
  makeTempDir({ 'en/help/catalogue.json': catalogue, 'en/help/inventory/screens.json': screens, ...files });

const fix = { code: 'CREDIT_LIMIT', reference: 'SAL-112', title: 'Past the credit limit', why: 'The customer owes too much.', steps: [{ lead: 'Ask an approver', rest: 'to allow it once.' }] };

describe('the user manual', () => {
  it('accepts a page that covers its record screen and fixes a written refusal', () => {
    const p = page({ covers: ['sales/invoices/:id'], troubles: [{ key: 'limit', symptom: 'It says past the credit limit', cause: 'Owed too much.', steps: [{ lead: 'Ask', rest: '', see: 'It waits in the Inbox.' }], codes: ['CREDIT_LIMIT'] }] });
    expect(checkManual(root({ 'en/help/manual/sales.json': manual([p]), 'en/help/errors.json': errors([fix]) }))).toEqual([]);
  });

  it('refuses a screen that does not exist, a screen covered twice and a refusal with no fix', () => {
    const p = page({ covers: ['sales/nowhere', 'sales/invoices/:id', 'sales/invoices/:id'], troubles: [{ key: 'x', symptom: 's', cause: 'c', steps: [{ lead: 'a', rest: '' }], codes: ['UNKNOWN_CODE'] }] });
    const problems = checkManual(root({ 'en/help/manual/sales.json': manual([p]), 'en/help/errors.json': errors([]) }));
    expect(problems.some((x) => x.includes('covers sales/nowhere, which is not a screen'))).toBe(true);
    expect(problems.some((x) => x.includes('already covered by'))).toBe(true);
    expect(problems.some((x) => x.includes('names UNKNOWN_CODE, which errors.json does not have'))).toBe(true);
  });

  it('refuses a page of another module, the same page twice, a reference used twice and an outside service named', () => {
    const problems = checkManual(
      root({
        'en/help/manual/sales.json': manual([page(), page(), page({ page: '/products', purpose: 'Send it on WhatsApp.' })]),
        'en/help/errors.json': errors([fix, { ...fix, code: 'OTHER_CODE' }]),
      }),
    );
    expect(problems.some((x) => x.includes('/products is not a page of this module'))).toBe(true);
    expect(problems.some((x) => x.includes('/sales/invoices is written twice'))).toBe(true);
    expect(problems.some((x) => x.includes('reference SAL-112 is used twice'))).toBe(true);
    expect(problems.some((x) => x.includes('names "WhatsApp"'))).toBe(true);
  });
});

describe('what exists in the product', () => {
  it('reads screens, permissions, refusals and phone screens from their sources', () => {
    expect(screensOf(JSON.stringify({ screens: ['b', 'a', 'a'] }))).toEqual(['a', 'b']);
    expect(permissionsOf("{ slug: 'sales.read', description: 'Read sales' },\n{ slug: 'admin' }", null)).toEqual([{ key: 'admin' }, { key: 'sales.read', note: 'Read sales' }]);
    expect(permissionsOf('', JSON.stringify({ permissions: [{ slug: 'x.y', description: 'Do x' }] }))).toEqual([{ key: 'x.y', note: 'Do x' }]);
    expect(errorsOf(JSON.stringify({ codes: [{ code: 'FEATURE_OFF', reference: 'PCK-001' }] }))).toEqual([{ key: 'FEATURE_OFF', note: 'PCK-001' }]);
    expect(phoneScreensOf('    "mail/setup" to { Route.BusinessEmail },\n    "meet" to { Route.Meet },')).toEqual(['mail/setup', 'meet']);
  });

  it('checks a "Why?" hint: its fix is a page of the app, its fills are known, its problem is written', () => {
    const hints = (list: unknown[]) => JSON.stringify({ kind: 'help-hints', hints: list });
    const good = { key: 'till.item.no-price', status: 'No price', line: 'No price for {item} at {place}.', fix: { label: 'Set prices for {place}', page: '/products/price-books' }, trouble: 'sales:no-price' };
    const p = page({ troubles: [{ key: 'no-price', symptom: 'No price on the till', cause: 'No price at that place.', steps: [{ lead: 'Open Price books', rest: '' }] }] });
    expect(checkManual(root({ 'en/help/manual/sales.json': manual([p]), 'en/help/hints.json': hints([good]) }))).toEqual([]);
    const badFill = { ...good, key: 'till.item.fill', line: 'Ask {whoever}.' };
    expect(checkManual(root({ 'en/help/manual/sales.json': manual([p]), 'en/help/hints.json': hints([badFill]) })).some((x) => x.includes('unknown fill {whoever}'))).toBe(true);
    const bad = { ...good, key: 'till.item.bad', fix: { label: 'Fix', page: '/nowhere/{channel}' }, trouble: 'sales:missing' };
    const problems = checkManual(root({ 'en/help/manual/sales.json': manual([p]), 'en/help/hints.json': hints([good, bad]) }));
    expect(problems.some((x) => x.includes('fixes at /nowhere/{channel}, which is not a page of the app'))).toBe(true);
    expect(problems.some((x) => x.includes('names the problem sales:missing, which the manual does not have'))).toBe(true);
  });
});

