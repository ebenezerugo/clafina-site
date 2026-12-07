# Translating the Clafina site

This is the brief for everyone who translates the site: agents and the people who review their work.
English is the master. A translation says what the English says, to a business owner in another
market, as plainly as the English says it.

The approved words for each language are in `content/protected-terms.json` under `terms`. Read the
list for your language before you start and keep it open while you work.

## Brief (all languages)

### What to change and what to leave

- Copy the English file, then change only the strings that are copy. Keep every key, the key order,
  the nesting and the length of every array. A translated file is complete: no key left out, none
  added, no array item dropped or split in two.
- Never touch a key, an identifier, a token or a never-translate name, and never change a number's
  value. URL slugs, route ids, screen ids, anchors, `href`s, codes, colours, dates in `2026-11-05`
  form and clock times stay English and byte for byte the same. `npm run check:translations`
  reports most of these, but not all of them.
- Numbers. JSON number values (`"money": 95000`), numbers inside identifiers (`INV-0412`) and
  anything inside a token stay byte for byte. Figures written out in a prose string keep their value
  and take the language's form:
  - French `12 400,50`: a narrow no-break space (U+202F) between thousands, a comma for decimals.
  - Portuguese `12.400,50`: a point between thousands, a comma for decimals.
  - Spanish as in English, `12,400.50`. Latin America is split between the two styles, and the
    English style is the one read without doubt in Mexico and Central America.
  - Percentages follow the same decimal rule. French puts U+202F before `%` (`7,5 %`); Spanish and
    Portuguese write it with no space (`7.5%`, `7,5%`).
  - Money written in naira is the exception: it is copied as it is (see below).
- Never-translate names: **Clafina**, **Storefront Studio**, **Meet**, **Capture**. They stay in
  English and in capitals wherever the English has them. The product is Clafina, never "Commerce".
  `Meet` and `Capture` are the names of modules; the ordinary verbs "meet" and "capture" are
  translated as usual.
- Tokens are never translated, added or dropped: `⟦n:hotel⟧`, `⟦m:story.amount⟧`, `⟦c:symbol⟧`,
  `⟦t:rate⟧`, `⟦t:label⟧`, `⟦x:23400⟧` and the rest. The page puts a name, an amount or a tax in their
  place for the visitor's country. A name token may change form when its place in the sentence
  changes: `⟦n:…⟧` is the name as written, `⟦k:…⟧` gives it a capital first letter (use it when the
  name starts the sentence), `⟦u:…⟧` puts it in capitals. Swap one for another freely; keep the
  part after the colon. See `src/profiles/tokens.ts`.
  - English: `A day at ⟦n:hotel⟧` → French: `Une journée à ⟦n:hotel⟧`
  - The name moved to the start of the sentence: `Lunch for ⟦n:lunchGuest⟧` → `⟦k:lunchGuest⟧ déjeune…`
- ICU arguments in `messages/<locale>.json`, such as `{year}` in `© {year} Clafina`, are kept exactly
  as they are: never translated, added or dropped.
- Money already written in naira (`₦235,125`, `₦1.2m`, `₦842,000`) is copied byte for byte. The
  browser converts it to the visitor's currency and reads only that form, so `1,2 M₦` would break it.
- `content/en/help/inventory/**` is never translated. The check does not list it.

### Keys that mix identifiers and copy

The check knows which keys always hold identifiers. A few keys hold identifiers in one file and copy
in another, so the check cannot protect them and you must: `items`, `note`, `number`, `country` and
`where`. A value that is an identifier stays as it is; prose is translated. When in doubt, look at how
the page uses the field.

| Key | Leave as it is | Translate |
|---|---|---|
| `items` | `["industry-retail", "industry-manufacturing"]` | `{ "text": "Gift cards." }` |
| `number` | `INV-0412`, `QUO-0221`, `SO-0187` | a sentence about a number |
| `country` | `NG`, `KE`, `GH` | the label `Country` |
| `note` | an id or code | `Across 6 open orders` |
| `where` | — | `Workspace › Network › Statements` (see quoted labels below) |

In `messages/<locale>.json` every string is copy, whatever its key is called: `nav.industries` is a
label to translate, not an identifier.

### Voice

- Translate meaning, not words. Plain, calm and concrete, like the English: short sentences, one idea
  each, the reader addressed directly. If a literal rendering reads like a translation, say it the
  way a business owner in that market would say it.
- No exclamation marks, in any language (so no `¡…!` in Spanish).
- No marketing inflation. The banned words, and their obvious equivalents in your language, are
  never used: leverage, seamless, world-class, revolutionary, synergy, cutting-edge, best-in-class.
  For example: French *tirer parti, sans couture, de classe mondiale, révolutionnaire, synergie, de
  pointe, le meilleur de sa catégorie*; Spanish *apalancar, sin fisuras, de clase mundial,
  revolucionario, sinergia, de vanguardia, el mejor de su clase*; Portuguese *alavancar, sem
  emendas, de classe mundial, revolucionário, sinergia, de ponta, o melhor da categoria*.
- Claims stay inside `claim` objects. Never add a percentage, a figure about uptime or speed, or a
  word such as French *certifié, conforme*, Spanish *certificado, conforme* or Portuguese
  *certificado, em conformidade* to copy that the English does not have, and never move such a
  sentence out of its `claim` object.
- Sentence case for every title, heading, button and label: a capital for the first word and for
  names only. `Stock and warehouses` → `Stocks et entrepôts`, not `Stocks Et Entrepôts`.
- Do not add or drop sentences, explanations or examples. A sentence may be split or joined only
  within one string.

### Names, places and dates

- Illustrative people keep their names; honorifics are translated (`Mrs Ndidi Okon` → `Mme Ndidi
  Okon`, `Sra. Ndidi Okon`, `Sra. Ndidi Okon`). Fictional business names (`Harbourview Hotel`,
  `Northgate Logistics`) stay as they are.
- Carry regional detail without stereotypes. Keep the places, currencies and names the English uses;
  do not swap in European ones or add local colour the English does not have.
- Literal dates in copy are written the local way: `6 November 2026` → `6 novembre 2026`,
  `6 de noviembre de 2026`, `6 de novembro de 2026`. Short dates in product screens use the local
  abbreviations: `17 Oct` → `17 oct.`, `17 oct`, `17 out.`. Month and day names take a small letter
  in all three languages.
- Clock times (`03:00`) and dates in `2026-11-05` form are identifiers: leave them.

### Words from the app

- Use the approved word from `terms` every time the English uses the term. When the check warns
  `has "invoice" but not "facture"`, use the approved word, or leave the sentence as it is if the
  English means something else there (a *tip* that is advice, not money left for staff).
- Words quoted from the app's own screens, such as `Settings › Industry packs` or
  `Sell › Quotations › New quotation`, are translated, and identically everywhere: section and module
  names from `terms` and from the table below, page names from your language's translated
  `help/catalogue.json`. Keep the `›` separators. Translate `help/catalogue.json` and
  `messages/<locale>.json` first, so the labels are settled before the pages quote them.
  This is the current rule and an open point with the owner: if the app turns out to stay in English
  for now, quoted labels will stay English with the translation in brackets after them.
- A label in a product screen (`content/en/screens/`) may not be more than about a third longer than
  the English. Choose the shorter everyday word: `Check out` → `Départ`, not `Procéder au départ`.
  Longer labels break the drawn screens.
- `words` and `aliases` in the help files, and the groups in `help/synonyms.json`, are search words:
  translate them into what a user in that market would type, including the common regional
  variants (Spanish *cotización, presupuesto*). Keep the number of items; repeating a word is
  better than leaving an item empty.
- `label` in a screen file is the description a screen reader reads out: translate it.

Labels that are everyday words, and so are not in `terms` (the check would flag every ordinary use
of the word):

| English label | French | Spanish | Portuguese |
|---|---|---|---|
| Home | Accueil | Inicio | Início |
| Sell | Vendre | Vender | Vender |
| Buy | Acheter | Comprar | Comprar |
| Money | Finances | Finanzas | Finanças |
| People | Personnel | Personal | Pessoas |
| Your account | Votre compte | Su cuenta | Sua conta |
| Overview | Vue d'ensemble | Resumen | Visão geral |
| Pay | Payer | Pagar | Pagar |
| Get paid | Encaisser | Cobrar | Receber |
| Business | Entreprise | Empresa | Empresa |
| Support | Support | Soporte | Suporte |
| Mail | Messagerie | Correo | E-mail |
| Help | Aide | Ayuda | Ajuda |
| Selling | Vente | Ventas | Vendas |
| Everywhere | Partout | En todas partes | Em qualquer lugar |
| Learn | Apprendre | Aprender | Aprender |
| Guides | Guides | Guías | Guias |
| About | À propos | Acerca de | Sobre |
| Contact | Contact | Contacto | Contato |
| Terms | Conditions | Términos | Termos |
| Owners (solution page) | Propriétaires | Dueños | Donos |
| Drive | Drive | Drive | Drive |
| Studio | Studio | Studio | Studio |
| Cookies, Webhooks | unchanged | unchanged | unchanged |

Words that need care, and are not in `terms`:

- **the books**: the accounts of the business. *la comptabilité*, *la contabilidad*, *a
  contabilidade*; never a literal *livres*, *libros*, *livros*.
- **order**: never translate it alone without looking: a sales order and a purchase order have
  approved words, and "in order to" is not an order at all.
- **place**: in Clafina, a place is where stock or an asset is kept (a shop, a store room, a site).
  *emplacement*, *ubicación*, *local*. In "in one place" it is the ordinary word.
- **covers** (restaurant): the number of guests served. *couverts*, *cubiertos*, *pessoas*.
- **course** (restaurant): a dish served in turn, not a training course. *service* / *plat*,
  *tiempo*, *prato*.
- **tab** (restaurant): an open bill at the bar. *addition*, *cuenta abierta*, *comanda*.
- **lot**: a batch of stock with one expiry. *lot*, *lote*, *lote*; "a lot of" is just "many".
- **deal with**: to handle; only the CRM *deal* is *affaire*, *oportunidad*, *negócio*.
- **cancel and void**: kept apart in every language, because the glossary is built on the
  difference. You *cancel* something not yet posted (a draft, an order, a booking); it simply stops.
  You *void* a posted document: it stops counting but stays on record with its reason. French
  *annuler* / *invalider* (noun *invalidation*); Spanish *cancelar* / *anular*; Portuguese
  *cancelar* / *estornar*. The approved French word is the verb *invalider*, so the noun
  *invalidation* and the forms *invalidé*, *invalidez* draw a warning that may be ignored. In Brazil
  *estorno* also means a card refund; a refund to a card is *reembolso*.
- **phone**: a phone number is *téléphone*, *teléfono*, *telefone*; the device, or the phone app, is
  *téléphone*, *celular*, *celular*.
- **owner**: the owner of the business, of a record, or the app's Owner role is French
  *propriétaire*; *dirigeant* only in prose about the person who runs the company. Spanish:
  *dueño* for the person who owns the business, in prose and on the Owners page; *propietario* for
  the owner of a record, an asset or a property, and for the Owner role. Portuguese: *dono* and
  *proprietário* on the same split.
- **property** (French): one property, a building or a unit, is *un bien* (the approved word);
  the sector, including the industry page titled Property, is *l'immobilier*. On that page the
  warning `has "property" but not "bien"` may be ignored.
- **delivery note and proof of delivery** (Portuguese): the document sent with the goods is the
  *nota de entrega* (the approved word); the signed proof that they arrived is the *comprovante de
  entrega*.
- **Global** (an option in the country switcher, meaning no particular country): *International*,
  *Internacional*, *Internacional*.
- **expiry** (Spanish): *caducidad*, and an expiry date is *fecha de caducidad*, so that it never
  collides with a due date, *fecha de vencimiento*.

## French

- International French, for readers in West and Central Africa as much as in France. Address the
  reader as `vous`. Avoid words that only France or only Quebec uses (`courriel`, `magasiner`).
- `e-mail`, not `courriel` or `mail`.
- Guillemets `« »`, with a narrow no-break space (U+202F) after `«` and before `»`.
- A narrow no-break space (U+202F) before `;`, `?` and `%`; a no-break space (U+00A0) before `:`.
  `Que se passe-t-il ?` is written with U+202F before the `?`.
- Figures in prose: `12 400,50` and `7,5 %`, with U+202F (see Numbers in the brief).
- Do not start a title or a sentence with the word `Commerce`: the build reads it as the old product
  name. Say `Vente au détail`, `Le commerce de détail…` lower in the sentence, or rephrase.
- Treat Clafina as masculine where a word must agree with it (*le logiciel*): `Clafina est prêt`.
- Use the imperative with `vous` for actions (`Envoyez le devis`), the infinitive on buttons and
  on the site's calls to action (`Envoyer`, `Réserver une démo`, `Commencer gratuitement`).
  Navigation and interface controls (menu toggles, skip links, "open", "close", "go to") take the
  infinitive too, with the article: `Ouvrir le menu`, `Aller au contenu`.

## Spanish

- Neutral Latin American Spanish, for readers from Mexico to Argentina. Address the reader as
  `usted` (`Envíe`, `su`). No `vosotros`, no `vos`, no `tú`.
- Opening `¿` on every question. No `¡`, since there are no exclamations.
- `computadora`, `celular`, `correo`, `archivo`; never the Spain-only `ordenador`, `móvil`,
  `fichero`, `albarán`, `coger`. Avoid words that belong to one country (`checar`, `platicar`).
- Quotation marks “ ”.
- Figures in prose as the English writes them: `12,400.50`, `7.5%` (see Numbers in the brief).
- Treat Clafina as masculine where a word must agree with it (*el sistema*): `Clafina está listo`.
  No article in front of the name.
- Use the imperative with `usted` for actions (`Envíe la cotización`), the infinitive on buttons and
  on the site's calls to action (`Enviar`, `Agendar una demo`, `Comenzar gratis`).
  Navigation and interface controls (menu toggles, skip links, "open", "close", "go to") take the
  infinitive and drop the article before their object: `Abrir menú`, `Cerrar menú`, `Ver en
  Clafina`. A place after a preposition keeps it: `Ir al contenido`.

## Portuguese

- Brazilian Portuguese. Address the reader as `você` (`Envie`, `seu`). Post-1990 spelling (`ideia`,
  `voo`, `frequente`).
- `celular`, `usuário`, `arquivo`, `tela`, `equipe`, `cadastro`, `aplicativo`; never the
  Portugal-only `telemóvel`, `utilizador`, `ficheiro`, `ecrã`, `equipa`, `registo`.
- Quotation marks “ ”.
- Figures in prose: `12.400,50`, `7,5%` (see Numbers in the brief).
- Use the article with the name, as Brazilians do with software: `o Clafina`, `no Clafina`,
  `com o Clafina`.
- Use the imperative with `você` for actions (`Envie o orçamento`), the infinitive on buttons in
  the app (`Enviar`). The site's calls to action use the imperative, as Brazilian sites do:
  `Comece grátis`, `Agende uma demo`, `Fale com vendas`, `Compare os planos`, `Baixe os
  aplicativos`, `Seja um parceiro`, `Leia a história`. `Entrar` (sign in) stays as Brazilian sites
  write it. Navigation and interface controls (menu toggles, skip links, "open", "close", "go to")
  are not calls to action: they take the infinitive, `Abrir menu`, `Fechar menu`, `Ir para o
  conteúdo`.
- `fatura` is the invoice. Do not write `nota fiscal`: that is the Brazilian tax document, and
  claiming Clafina issues one is a compliance claim the site does not make.

## Awaiting a native reviewer

These choices are judgement calls. Use them as approved until a native reviewer decides; if a
sentence shows one reading badly, tell the reviewer with that sentence.

- French *invalider* for void (see cancel and void above).
- French *immobilisation* for asset. Use it in accounting contexts (the register, depreciation,
  disposal). On maintenance pages, where the asset is a machine or a van, *équipement* may read
  better: use it there and ignore the warning.
- Spanish *nota de entrega* for delivery note, rather than *remisión*.
- Spanish *guía de remisión* for waybill (a legal document in Peru).
- Spanish *billetera* for wallet (Mexico also says *cartera*).
- Spanish *granja* for farm.
- Portuguese *reserva com sinal* for lay-by.
- Portuguese *IVA* for VAT. The tax's name normally comes from the `⟦t:label⟧` token; where the
  English writes VAT in general prose, keep *IVA*.

## How a translator works

Start with `messages/<locale>.json` and `help/catalogue.json`, then `glossary.json`, then
the rest. For each file:

1. Read `content/en/<file>` whole, and look at the page it builds if a field's use is unclear.
2. Write `content/<locale>/<file>`: the English file copied, with every copy string translated. For
   the interface strings, write `messages/<locale>.json` from `messages/en.json` the same way.
3. French only: run `npm run translations:typography -- fr <file>` (`@messages` for the interface
   strings; no file respaces every translated file). It puts the no-break spaces of the French section
   before `:` `;` `?` `%` `»` and after `«`, which typing cannot be trusted to keep, and changes nothing
   else in the file. The check fails a French string that still `needs French spacing`.
   Then run `npm run check:translations -- <locale>`. It prints one line per language
   (`fr: 12/432 files, 0 errors, 1 stale, 7 to check by eye`), then the errors, then the stale
   lines, then the warnings. Add `--missing` to list the files not yet translated.
4. Fix every error: `is missing`, `must stay "…"`, `tokens differ from English`, `drops "Clafina"`,
   `has 3 items, English has 4`, `is not in the English file`, `is not valid JSON`. Stale lines
   fail the build too: `fr/home.json is not locked` is a file you have not locked yet (step 6), and
   `… changed in English` is a string to translate again from the new English.
5. Read every warning and decide: `drops "Meet"`, `is still English` (fine for a name or a code,
   not for a sentence), `has "invoice" but not "facture"` (use the approved word unless the
   English means something else there). Warnings never fail the build; they are there to be read.
6. Lock the file: `npm run translations:lock -- <locale> <file>`, for example
   `npm run translations:lock -- fr product/assets.json`. For the interface strings the name is
   `@messages`: `npm run translations:lock -- fr @messages`. Locking records the English each string
   was translated from, so a later change to the English shows as `… changed in English` until the
   string is translated again and the file locked again. Lock only the files you have checked;
   `npm run translations:lock -- <locale>` with no file locks every translated file, including any
   you have not finished.
7. Run the check again: your file now has no error and no stale line.

Split a file over 60 KB into passes by top-level array (`pages`, `moments`, `faq`), but write it
once, whole: a half-written file fails the check.

Never edit the English files, `content/protected-terms.json` or `translations/<locale>.lock.json` by
hand. If an approved word is wrong, say so to the reviewer with the sentence that shows it.
