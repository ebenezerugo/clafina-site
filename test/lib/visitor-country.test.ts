import { describe, expect, it, vi } from 'vitest';
import { findCountry } from '@/lib/visitor-country';

const answer = (body: unknown, status = 200) => vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

describe('where the visitor is', () => {
  it('is what the edge says', async () => {
    const ask = answer({ country: 'GB' });
    expect(await findCountry('', ask)).toEqual({ answered: true, country: 'GB' });
    expect(vi.mocked(ask).mock.calls[0]![0]).toBe('/api/where');
  });
  it('is the one asked for in the address, without asking the edge', async () => {
    const ask = answer({ country: 'GB' });
    expect(await findCountry('?utm_source=x&country=ng', ask)).toEqual({ answered: true, country: 'NG' });
    expect(ask).not.toHaveBeenCalled();
    expect(await findCountry('?country=../x', ask)).toEqual({ answered: true, country: 'GB' });
  });
  it('is unknown when the edge cannot tell, and unanswered when nothing replies', async () => {
    expect(await findCountry('', answer({ country: null }))).toEqual({ answered: true, country: null });
    expect(await findCountry('', answer(null))).toEqual({ answered: true, country: null });
    expect(await findCountry('', answer({}, 404))).toEqual({ answered: false, country: null });
    expect(await findCountry('', vi.fn(async () => { throw new TypeError('offline'); }) as unknown as typeof fetch)).toEqual({ answered: false, country: null });
  });
});
