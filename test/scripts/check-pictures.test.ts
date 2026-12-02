import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkPictures } from '../../scripts/check-content';
import { applyPictures } from '../../scripts/capture-pictures';
import { makeTempDir } from '../helpers/tmp';

const guide = (picture?: string) =>
  JSON.stringify({ articles: [{ slug: 'send-an-invoice', steps: [{ lead: 'Press New invoice', rest: '', ...(picture ? { picture } : {}) }] }] });
const list = (step = 1) =>
  JSON.stringify({
    kind: 'help-pictures',
    pictures: [{ name: 'sales-send-an-invoice', module: 'sales', article: 'send-an-invoice', step, page: '/sales/invoices', mark: { text: 'New invoice' } }],
  });

describe('the Help pictures', () => {
  it('accepts a listed picture on a real step, and a step whose picture has its file', () => {
    const root = makeTempDir({ 'en/help/guides/sales.json': guide('sales-send-an-invoice'), 'en/help/pictures.json': list(), 'pics/sales-send-an-invoice.png': 'x' });
    expect(checkPictures(root, join(root, 'pics'))).toEqual([]);
  });

  it('refuses a picture with no file and a listed step that does not exist', () => {
    const root = makeTempDir({ 'en/help/guides/sales.json': guide('sales-send-an-invoice'), 'en/help/pictures.json': list(2) });
    const problems = checkPictures(root, join(root, 'pics'));
    expect(problems.some((p) => p.includes('which has no file'))).toBe(true);
    expect(problems.some((p) => p.includes('step 2, which does not exist'))).toBe(true);
  });

  it('writes the picture only on steps whose file was taken', () => {
    const root = makeTempDir({ 'sales.json': guide() });
    const picture = JSON.parse(list()).pictures;
    expect(applyPictures(picture, () => false, root)).toBe(0);
    expect(applyPictures(picture, () => true, root)).toBe(1);
    expect(JSON.parse(readFileSync(join(root, 'sales.json'), 'utf8')).articles[0].steps[0].picture).toBe('sales-send-an-invoice');
    expect(applyPictures(picture, () => true, root)).toBe(0);
  });
});
