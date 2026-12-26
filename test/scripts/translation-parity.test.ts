import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COPY_PATHS, isFixed, isFixedInMessages, leaves, tokens } from '../../scripts/translation/leaves';
import { parity } from '../../scripts/translation/parity';

const en = { kind: 'product', hero: { title: 'Know what you own.', screen: 'assets-overview' },
  jobs: [{ title: 'A day at ⟦n:hotel⟧', body: 'Clafina posts ⟦m:story.total⟧ each month.' }], core: false, time: '03:00' };
const fr = { kind: 'product', hero: { title: 'Sachez ce que vous possédez.', screen: 'assets-overview' },
  jobs: [{ title: 'Une journée à ⟦n:hotel⟧', body: 'Clafina comptabilise ⟦m:story.total⟧ chaque mois.' }], core: false, time: '03:00' };
const nt = ['Clafina', 'Storefront Studio', 'Meet', 'Capture'];

describe('leaves', () => {
  it('lists string leaves in document order with dotted paths', () => {
    expect(leaves(en).map((l) => l.path)).toEqual(['kind', 'hero.title', 'hero.screen', 'jobs.0.title', 'jobs.0.body', 'time']);
  });
  it('separates identifiers from copy', () => {
    expect(leaves(en).filter(isFixed).map((l) => l.path)).toEqual(['kind', 'hero.screen', 'time']);
    expect(isFixed({ path: 'x.status', key: 'status', value: 'draft' })).toBe(true);
    expect(isFixed({ path: 'x.status', key: 'status', value: 'Not for sale' })).toBe(false);
    expect(isFixed({ path: 'x.badge', key: 'badge', value: '6' })).toBe(true);
  });
  it('treats codes, paths, colours and layout values found in the content as identifiers', () => {
    for (const [key, value] of [['code', 'ALREADY_POSTED'], ['codes', 'PACK_NOT_ENABLED'], ['img', '/products/bar/whisky.webp'], ['brand', '#0f6e66'],
      ['widths', '1fr 2fr'], ['reference', 'ACT-001'], ['page', '/hr/payroll'], ['avatar', 'AD']] as const) {
      expect(isFixed({ path: `x.${key}`, key, value })).toBe(true);
    }
  });
  it('reads a visible label under an identifier key as copy, at the paths COPY_PATHS names', () => {
    expect(COPY_PATHS).toEqual(['useCases.kind', 'useCases.general.currency', 'areas.industries', 'rows.brand']);
    // help.json: the column heading of the use-cases table.
    expect(isFixed({ path: 'useCases.kind', key: 'kind', value: 'Kind of business' })).toBe(false);
    expect(isFixed({ path: 'kind', key: 'kind', value: 'product' })).toBe(true);
    expect(isFixed({ path: 'hero.useCases.kind', key: 'kind', value: 'Kind of business' })).toBe(true);
  });
  it('lists tokens and ICU arguments, treating k and u as n', () => {
    expect(tokens('⟦k:hotel⟧ owes ⟦m:story.total⟧ in {year}')).toEqual(['m:story.total', 'n:hotel', '{year}']);
  });
});

describe('parity', () => {
  const bad = (change: (c: typeof fr) => void) => { const c = structuredClone(fr); change(c); return parity(en, c, 'fr/p.json', nt).errors; };
  it('passes a faithful translation', () => {
    expect(parity(en, fr, 'fr/product/assets.json', nt)).toEqual({ errors: [], warnings: [] });
  });
  it('keeps identifiers', () => {
    expect(bad((c) => { c.hero.screen = 'apercu'; })).toEqual(['fr/p.json hero.screen must stay "assets-overview"']);
    expect(bad((c) => { (c as { core: boolean }).core = true; })).toEqual(['fr/p.json core must stay "false"']);
  });
  it('keeps tokens, allowing n, k and u to swap', () => {
    expect(bad((c) => { c.jobs[0]!.body = 'Clafina comptabilise ⟦m:story.montant⟧.'; })).toEqual(['fr/p.json jobs.0.body tokens differ from English']);
    expect(bad((c) => { c.jobs[0]!.title = 'À ⟦k:hotel⟧, une journée'; })).toEqual([]);
  });
  it('fails on a stray token bracket beside the right tokens', () => {
    expect(bad((c) => { c.jobs[0]!.body = 'Clafina comptabilise ⟦m:story.total⟧ chaque mois ⟦n:hotel.'; })).toEqual(['fr/p.json jobs.0.body has a broken token']);
    expect(bad((c) => { c.jobs[0]!.body = 'Clafina comptabilise ⟦m:story.total⟧⟧ chaque mois.'; })).toEqual(['fr/p.json jobs.0.body has a broken token']);
  });
  it('keeps the naira figures a visitor’s money is worked out from', () => {
    const p = (e: string, t: string) => parity({ a: e }, { a: t }, 'es/p.json', nt).errors;
    expect(p('₦380,000 more than in September', '₦380,000 más que en septiembre')).toEqual([]);
    expect(p('Sales of ₦1.2m', 'Ventas de ₦1.2m')).toEqual([]);
    expect(p('Above ₦200,000 the owners decide', 'Acima de ₦200,000, os proprietários decidem')).toEqual([]);
    expect(p('Sales of ₦1.2m', 'Ventas de 1,2 M₦')).toEqual(['es/p.json a changes the naira figures (English: ₦1.2m)']);
    expect(p('Paid ₦380,000', 'Pagó ₦38,000')).toEqual(['es/p.json a changes the naira figures (English: ₦380,000)']);
  });
  it('keeps Clafina', () => {
    expect(bad((c) => { c.jobs[0]!.body = 'Le logiciel comptabilise ⟦m:story.total⟧.'; })).toEqual(['fr/p.json jobs.0.body drops "Clafina"']);
  });
  it('keeps Storefront Studio and counts whole words only', () => {
    const p = (t: string) => parity({ a: 'Open Storefront Studio today' }, { a: t }, 'fr/p.json', nt).errors;
    expect(p('Ouvrez Storefront Studio aujourd’hui')).toEqual([]);
    expect(p('Ouvrez le studio aujourd’hui')).toEqual(['fr/p.json a drops "Storefront Studio"']);
    expect(p('Ouvrez Storefront Studios aujourd’hui')).toEqual(['fr/p.json a drops "Storefront Studio"']);
  });
  it('reports shape differences', () => {
    expect(bad((c) => { delete (c.hero as Partial<typeof c.hero>).title; })).toEqual(['fr/p.json hero.title is missing']);
    expect(bad((c) => { c.jobs.push(c.jobs[0]!); })).toEqual(['fr/p.json jobs has 2 items, English has 1']);
    expect(bad((c) => { (c as Record<string, unknown>).extra = 'x'; })).toEqual(['fr/p.json extra is not in the English file']);
    expect(bad((c) => { (c as Record<string, unknown>)['constructor'] = 'x'; })).toEqual(['fr/p.json constructor is not in the English file']);
  });
  it('warns about ordinary words and untranslated copy', () => {
    const w = parity({ a: 'Meet your Capture team now' }, { a: 'Rencontrez votre équipe' }, 'fr/p.json', nt).warnings;
    expect(w).toEqual(['fr/p.json a drops "Meet"', 'fr/p.json a drops "Capture"']);
    expect(parity(en, en, 'fr/p.json', nt).warnings).toContain('fr/p.json hero.title is still English');
  });
});

describe('approved terms', () => {
  const terms = { invoice: 'facture', 'credit note': 'avoir' };
  const w = (e: string, t: string) => parity({ a: e }, { a: t }, 'fr/x.json', nt, { terms }).warnings;
  it('warns when a term in the English is not carried by its approved word', () => {
    expect(parity({ a: 'Send the invoice today.' }, { a: 'Envoyez la note aujourd’hui.' }, 'fr/x.json', nt, { terms: { invoice: 'facture' } }).warnings)
      .toEqual(['fr/x.json a has "invoice" but not "facture"']);
    expect(w('Issue a Credit Note.', 'Émettez une note.')).toEqual(['fr/x.json a has "credit note" but not "avoir"']);
  });
  it('accepts plurals and capitals on either side', () => {
    expect(parity({ a: 'Send the invoices.' }, { a: 'Envoyez les factures.' }, 'fr/x.json', nt, { terms: { invoice: 'facture' } }).warnings).toEqual([]);
    expect(w('Invoices', 'Factures')).toEqual([]);
    expect(w('Send the invoices.', 'Envoyez les notes.')).toEqual(['fr/x.json a has "invoice" but not "facture"']);
  });
  it('ignores accents and lets each word of a phrase take an ending', () => {
    const es = (e: string, t: string, terms: Record<string, string>) => parity({ a: e }, { a: t }, 'es/x.json', nt, { terms }).warnings;
    expect(es('Send the quotations.', 'Envíe las cotizaciones.', { quotation: 'cotización' })).toEqual([]);
    expect(es('Two purchase orders.', 'Dos órdenes de compra.', { 'purchase order': 'orden de compra' })).toEqual([]);
    expect(es('Bills of materials.', 'Listas de materiales.', { 'bill of materials': 'lista de materiales' })).toEqual([]);
    expect(es('A requisition.', 'Une demande d’achat.', { requisition: "demande d'achat" })).toEqual([]);
    expect(es('Two purchase orders.', 'Dos pedidos.', { 'purchase order': 'orden de compra' })).toEqual(['es/x.json a has "purchase order" but not "orden de compra"']);
  });
  it('accepts the regular plurals that change the end of a word', () => {
    const tw = (loc: string, e: string, t: string, terms: Record<string, string>) => parity({ a: e }, { a: t }, `${loc}/x.json`, nt, { terms }).warnings;
    // Portuguese
    expect(tw('pt', 'Solutions', 'Soluções', { solution: 'solução' })).toEqual([]);
    expect(tw('pt', 'Property', 'Imóveis', { property: 'imóvel' })).toEqual([]);
    expect(tw('pt', 'Two approvals.', 'Duas aprovações.', { approval: 'aprovação' })).toEqual([]);
    expect(tw('pt', 'Two channels.', 'Dois canais.', { channel: 'canal' })).toEqual([]);
    expect(tw('pt', 'Two profiles.', 'Dois perfis.', { profile: 'perfil' })).toEqual([]);
    expect(tw('pt', 'Two items.', 'Dois itens.', { item: 'item' })).toEqual([]);
    expect(tw('pt', 'Two suppliers.', 'Dois fornecedores.', { supplier: 'fornecedor' })).toEqual([]);
    expect(tw('pt', 'Two sales orders.', 'Dois pedidos de venda.', { 'sales order': 'pedido de venda' })).toEqual([]);
    expect(tw('pt', 'Approvals of payments.', 'Aprovações de pagamento.', { 'approval of payment': 'aprovação de pagamento' })).toEqual([]);
    // Spanish
    expect(tw('es', 'Two quotations.', 'Dos cotizaciones.', { quotation: 'cotización' })).toEqual([]);
    expect(tw('es', 'Two lights.', 'Dos luces.', { light: 'luz' })).toEqual([]);
    expect(tw('es', 'Two suppliers.', 'Dos proveedores.', { supplier: 'proveedor' })).toEqual([]);
    // French
    expect(tw('fr', 'Two journals.', 'Deux journaux.', { journal: 'journal' })).toEqual([]);
    expect(tw('fr', 'Two offices.', 'Deux bureaux.', { office: 'bureau' })).toEqual([]);
    // An unrelated word still warns, plural or not.
    expect(tw('pt', 'Solutions', 'Respostas', { solution: 'solução' })).toEqual(['pt/x.json a has "solution" but not "solução"']);
    expect(tw('pt', 'Two channels.', 'Dois cais.', { channel: 'canal' })).toEqual(['pt/x.json a has "channel" but not "canal"']);
  });
  it('checks the longest term first, so a phrase with its own approved word does not also need the shorter one', () => {
    const t = { transfer: 'transfert', 'bank transfer': 'virement' };
    expect(parity({ a: 'Pay by bank transfer.' }, { a: 'Payez par virement.' }, 'fr/x.json', nt, { terms: t }).warnings).toEqual([]);
    expect(parity({ a: 'A bank transfer, then a stock transfer.' }, { a: 'Un virement, puis un mouvement.' }, 'fr/x.json', nt, { terms: t }).warnings)
      .toEqual(['fr/x.json a has "transfer" but not "transfert"']);
  });
  it('finds a phrase whose words the English joins with hyphens', () => {
    const t = { 'point of sale': 'point de vente' };
    expect(parity({ a: 'A point-of-sale screen.' }, { a: 'Un écran de caisse.' }, 'fr/x.json', nt, { terms: t }).warnings)
      .toEqual(['fr/x.json a has "point of sale" but not "point de vente"']);
    expect(parity({ a: 'A point-of-sale screen.' }, { a: 'Un écran de point de vente.' }, 'fr/x.json', nt, { terms: t }).warnings).toEqual([]);
  });
  it('does not read a word inside a token as the term', () => {
    const t = { sales: 'ventes' };
    expect(parity({ a: 'Open ⟦n:sales⟧ today.' }, { a: 'Ouvrez ⟦n:sales⟧ aujourd’hui.' }, 'fr/x.json', nt, { terms: t }).warnings).toEqual([]);
    // Control: the same word as prose beside a token still warns.
    expect(parity({ a: 'Sales at ⟦n:sales⟧ today.' }, { a: 'Chiffre de ⟦n:sales⟧ aujourd’hui.' }, 'fr/x.json', nt, { terms: t }).warnings)
      .toEqual(['fr/x.json a has "sales" but not "ventes"']);
  });
  it('skips an English value that is one identifier, whatever its key', () => {
    const t = { industry: 'secteur', retail: 'commerce de détail' };
    expect(parity({ items: ['industry-retail', 'sales.order:open', 'a/b_c'] }, { items: ['industry-retail', 'sales.order:open', 'a/b_c'] }, 'fr/x.json', nt, { terms: t }).warnings).toEqual([]);
    expect(parity({ items: ['Industry retail'] }, { items: ['Secteur de la vente'] }, 'fr/x.json', nt, { terms: t }).warnings)
      .toEqual(['fr/x.json items.0 has "retail" but not "commerce de détail"']);
  });
  it('matches whole words only, and leaves identifiers and errors alone', () => {
    expect(w('Invoicing runs nightly.', 'La facturation tourne la nuit.')).toEqual([]);
    expect(parity({ screen: 'invoice-list' }, { screen: 'invoice-list' }, 'fr/x.json', nt, { terms }).warnings).toEqual([]);
    expect(parity({ a: 'Send the invoice.' }, { a: 'Envoyez la note.' }, 'fr/x.json', nt, { terms }).errors).toEqual([]);
  });
});

describe('interface strings', () => {
  const leaf = { path: 'nav.industries', key: 'industries', value: 'Industries' };
  it('treats a label key as copy, but still fixes values that are not words', () => {
    expect(isFixed(leaf)).toBe(true);
    expect(isFixedInMessages(leaf)).toBe(false);
    expect(isFixedInMessages({ path: 'a.year', key: 'year', value: '2026' })).toBe(true);
  });
  it('lets parity accept a translated label only with the messages rule', () => {
    const en = { industries: 'Industries' };
    const tr = { industries: 'Secteurs' };
    expect(parity(en, tr, 'fr', nt, { fixed: isFixedInMessages }).errors).toEqual([]);
    expect(parity(en, tr, 'fr', nt).errors).toEqual(['fr industries must stay "Industries"']);
  });
});

describe('the approved terms in content/protected-terms.json', () => {
  const { terms } = JSON.parse(readFileSync('content/protected-terms.json', 'utf8')) as { terms: Record<string, Record<string, string>> };
  const english = Object.keys(terms.fr ?? {});
  it('list the same English terms, in lower case, for French, Spanish and Portuguese', () => {
    expect(english.length).toBeGreaterThan(150);
    for (const locale of ['es', 'pt']) expect(Object.keys(terms[locale] ?? {})).toEqual(english);
    for (const t of english) expect(t).toBe(t.toLowerCase());
  });
  it('each pass their own check', () => {
    for (const locale of ['fr', 'es', 'pt']) {
      for (const [en, approved] of Object.entries(terms[locale]!)) {
        expect(approved.trim(), `${locale} ${en}`).not.toBe('');
        expect(parity({ a: en }, { a: approved }, locale, nt, { terms: terms[locale] }).warnings).toEqual([]);
      }
    }
  });
});

describe('alternative term forms', () => {
  const run = (e: string, t: string, terms: Record<string, string>) => parity({ a: e }, { a: t }, 'ar/x.json', nt, { terms }).warnings;
  const ar = { invoice: 'فاتورة|فواتير' };
  it('accepts any of the forms, such as an Arabic broken plural', () => {
    expect(run('Send the invoices.', 'أرسل الفواتير اليوم.', ar)).toEqual([]);
    expect(run('Send the invoice.', 'أرسل فاتورة اليوم.', ar)).toEqual([]);
  });
  it('accepts plural endings on each form', () => {
    expect(run('Send the accounts.', 'Senden Sie die Konten.', { account: 'Konto|Konten' })).toEqual([]);
  });
  it('lists the forms joined by "or" in the warning', () => {
    expect(run('Send the invoice.', 'أرسل الوثيقة.', ar)).toEqual(['ar/x.json a has "invoice" but not "فاتورة" or "فواتير"']);
  });
  it('leaves a value without | as it was', () => {
    expect(run('Send the invoice.', 'Envoyez la note.', { invoice: 'facture' })).toEqual(['ar/x.json a has "invoice" but not "facture"']);
  });
});

describe('endings on tokens in Turkish', () => {
  const run = (locale: string, t: string, e = 'Stay at ⟦n:hotel⟧ today.') =>
    parity({ a: e }, { a: t }, `${locale}/x.json`, nt, { locale }).warnings;
  it('warns when a letter or an apostrophe and letter follows a token directly', () => {
    expect(run('tr', "⟦n:hotel⟧'de kalın.")).toEqual(["tr/x.json a puts an ending on ⟦…⟧"]);
    expect(run('tr', '⟦n:hotel⟧ da kalın ⟦n:hotel⟧da.')).toEqual(['tr/x.json a puts an ending on ⟦…⟧']);
    expect(run('tr', '⟦n:hotel⟧’de kalın.')).toEqual(['tr/x.json a puts an ending on ⟦…⟧']);
  });
  it('accepts a space, punctuation or the end after a token', () => {
    expect(run('tr', 'Bugün ⟦n:hotel⟧ içinde kalın.')).toEqual([]);
    expect(run('tr', 'Bugün ⟦n:hotel⟧, kalın.')).toEqual([]);
    expect(run('tr', 'Bugün kalın: ⟦n:hotel⟧')).toEqual([]);
  });
  it('checks Turkish only', () => {
    expect(run('de', "⟦n:hotel⟧'de kalın.")).toEqual([]);
  });
});
