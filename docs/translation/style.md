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
  The check fails a string whose naira figures differ from the English (`changes the naira figures`).
- Use cases write the reader's business as `{name}`, `{places}`, `{currency}` and `{country}`. They
  are kept like any ICU argument. On the site they read as the words in `help.json`
  `useCases.general` ("your business" and its kin, in the language), with a capital when the string
  starts with one.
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
- An approved term may list several forms separated by `|` (`"invoice": "فاتورة|فواتير"`). The check
  accepts any of them; use the first form unless your language's grammar calls for another.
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

## Hausa

- Standard Hausa (Kano), in Boko (Latin) script, for business owners and staff in northern Nigeria,
  Niger and Ghana. Plain trade Hausa, as a shop owner in Kano or Kaduna speaks it, not radio Hausa
  heavy with Arabic loans.
- Address the reader in the plural `ku` (polite, and the same for a man or a woman): `kuna`, `kun`,
  `za ku`, and `-ku` on nouns (`kasuwancinku`, `asusunku`, `takardarku`). Never `kai`/`ke`. "Your
  business" is `kasuwancinku`.
- Instructions in prose are `ku` + the verb: `Ku aika da ƙiyasin farashi`, `Ku nemi biya kafin ku
  kawo kaya`. Buttons, the site's calls to action and navigation controls take the bare verb, as
  Hausa interfaces do: `Shiga` (sign in), `Fara kyauta`, `Shirya nuni`, `Tuntuɓi sashen sayarwa`,
  `Sauke manhajoji`, `Buɗe menu`, `Rufe menu`, `Je zuwa shafin farko`, `Duba shi a Clafina`.
- Hooked letters are separate letters, never a plain letter with an apostrophe: ɓ Ɓ (U+0253/0181),
  ɗ Ɗ (U+0257/018A), ƙ Ƙ (U+0199/0198). Glottal y and the glottal stop are written with the modifier
  apostrophe U+02BC: `ʼyan kasuwa`, `ʼYan jarida`, `maʼaikata`, `sanaʼa`, `kuɗaɗe`. Do not use `ƴ`
  (Niger) or the typewriter `'` in copy. Unicode NFC. No tone or length marks.
- Quotation marks “ ”, as in English. Punctuation as English; no space before `:` `;` `?`.
- Figures in prose as English: `12,400.50`, `7.5%`. Naira amounts are copied byte for byte.
- Literal dates: `6 ga Nuwamba, 2026` (`ranar 6 ga Nuwamba, 2026` in a sentence). Months take a
  capital: Janairu, Fabrairu, Maris, Afrilu, Mayu, Yuni, Yuli, Agusta, Satumba, Oktoba, Nuwamba,
  Disamba. Short dates in screens: `17 Okt`, with Jan, Fab, Mar, Afi, May, Yun, Yul, Agu, Sat, Okt,
  Nuw, Dis. Days: Litinin, Talata, Laraba, Alhamis, Jumaʼa, Asabar, Lahadi.
- Clafina is masculine (like `tsari`, the system): `Clafina yana aiki ba tare da intanet ba`,
  `na Clafina`. Nothing attaches to the name: the linker goes on the noun before it (`asusun
  Clafina`, `fasalolin Clafina`), and `a`, `da`, `zuwa` stand apart (`a Clafina`, `komawa Clafina`).
- The genitive linker `-n`/`-r` (`takardar biyan kuɗi`, `asusun banki`, `odar sayarwa`) and plurals
  change the end of a word. In `terms`, a word cut short is a stem, so the check finds every form:
  `takard` (takarda, takardar, takardun), `asus`, `abok` (abokin, abokan), `maʼaika` (maʼaikaci,
  maʼaikata), `kadar`, `rahot`, `sanaʼ`, `buƙat`, `ƙaʼid`, `matak`, `tsar`, `samfur`, and `ma` for
  `mai`/`masu` (`ma kawo kaya`). Write the full word the sentence needs. Some plurals change the
  whole word (`aji` → `azuzuwa`, `taro` → `taruka`, `sashe` → `sassa`, `ɗan agaji` → `ʼyan agaji`);
  those warnings may be ignored.
- Loanwords: use the Hausa word where business people use one (`haraji`, `albashi`, `rangwame`,
  `riba da asara`, `bashi`, `kaya`, `haja`, `rumbu`, `jari`, `tukwici`, `ƙiri`). Where the everyday
  word is an English loan, write it in its settled Hausa spelling: `banki`, `rasiti`, `akanta`,
  `kamfani`, `ofis`, `oda`, `imel`, `intanet`, `kwamfuta`, `fayil`, `memba`, `walat`, `caji`,
  `kamfe`, `garanti`, `inshora`, `direba`, `tikiti`, `lodi`, `kwas`, `profoma`. Acronyms stay as
  they are (`VAT`, `API`, `AI`, `CRM`, `QR`, `PAYE`, `CV`, `ZIP`). The app is `manhaja`; a website
  page `shafi`; online `ta intanet`.
- Sentence case as in English. Labels are short noun phrases; Hausa often uses the generic singular
  where English has a plural (`Odar sayarwa`, `Garanti`, `Kasafin kuɗi`).
- Invoice is `takardar biyan kuɗi`; a supplier's bill is `lissafi` (`lissafin mai kawo kaya`), as
  in the restaurant's `lissafi`. Never `takardar kuɗi`: that is a banknote.
- Customer is `abokin ciniki`; partner (another business) is `abokin hulɗa`. Keep them apart.
  Supplier is `mai kawo kaya`; a vendor in search words may be `dillali`.
- Cancel and void: `soke` stops something not yet posted; `warware` voids a posted document, which
  stays on record. Due date is `waʼadin biya`, overdue `ya wuce waʼadi`; expiry of goods is
  `ƙarewar amfani`, of a warranty `ƙarewar garanti`.
- Words that need care: `lissafi` is a bill, a calculation and (in `lissafin kuɗi`) accounting;
  write `lissafin kuɗi` for the books and accounting, never `littattafai`. `Aiki` is work and a job,
  so a project is `shirin aiki` and Operations is `Ayyuka`. `Kaya` is goods and stock; inventory as a
  module is `Kayan ajiya`. `Tallace-tallace` is marketing and advertising, not sales (`sayarwa`).
  `Sari` is wholesale and `ƙiri` retail. `Gida` is the home page and also a house (`Gidaje` is the
  Property industry). `Ajiyar wuri` is a booking; `ajiya` alone is storage.
- Plan names: Growth, Business and Enterprise stay English; Free is `Kyauta`.

## Yoruba

- Standard Yoruba (Yorùbá àjùmọ̀lò), for business owners and staff in south-west Nigeria and in
  Benin. Write the standard written language that BBC News Yorùbá and school books use, not one
  town's dialect (no Ìjẹ̀ṣà, Ẹ̀gbá or Ọ̀yọ́-only forms).
- Address the reader with the respectful plural: `ẹ` for "you" and `yín` for "your" (`Ẹ fi ìdíyelé
  ránṣẹ́`, `òwò yín`). Never the familiar `o` / `rẹ` / `ẹ̀` when speaking to the reader. A second
  instruction in the same sentence takes `kí ẹ sì`: `Ẹ ka ohun tó wà lórí pẹpẹ, kí ẹ sì tún àkáǹtì
  ṣe.`
- Buttons, the site's calls to action and navigation controls are the bare verb phrase, without
  `ẹ`, as Yoruba apps write them: `Wọlé`, `Bẹ̀rẹ̀ lọ́fẹ̀ẹ́`, `Ṣètò àṣefihàn`, `Kàn sí ẹ̀ka títà`,
  `Ṣí mẹ́nù`, `Pa mẹ́nù dé`, `Fò lọ sí àkóónú`, `Lọ sí ojú-ìwé àkọ́kọ́`. Page and menu titles are
  noun phrases (`Ìwé owó àtúnwá`, `Ìfọwọ́sí ìwé àkókò iṣẹ́`).
- Full orthography: every tone is marked (acute high, grave low, mid left bare) and the underdotted
  letters ẹ ọ ṣ are always written, on every word, capitals included (`Ẹ̀ka òwò`, `Ọjà`). Syllabic
  nasals are `ń`, `ǹ`, `m̀` (`ń ṣiṣẹ́`, `àǹfààní`). Files are Unicode NFC: ẹ ọ ṣ are the precomposed
  letters (U+1EB9, U+1ECD, U+1E63) with the tone mark combining after them (`ẹ́` = U+1EB9 U+0301).
  Never use a dot below as a separate mark on a plain e/o/s, and never the old `e̩` spelling.
- Quotation marks “ ”, as BBC Yorùbá. Punctuation as English; no exclamation marks.
- Figures in prose as English: `12,400.50`, `7.5%`, `30` (`aago ọjọ́ 30`). Write numbers as
  figures, not Yoruba number words: the Yoruba count system (`ẹgbẹ̀rún méjìlá ó lé irínwó`) is slow to
  read and easy to misread for money. Naira amounts are copied byte for byte.
- Literal dates: `ọjọ́ 6 oṣù Kọkànlá ọdún 2026` (day, month by its number name, year). Month names,
  by number, not the traditional names (Ṣẹ́rẹ́, Èrèlè…), which few readers know: `oṣù Kínní,
  Kejì, Kẹta, Kẹrin, Karùn-ún, Kẹfà, Keje, Kẹjọ, Kẹsàn-án, Kẹwàá, Kọkànlá, Kejìlá`. Short dates in
  product screens keep the English abbreviation (`17 Oct`): there is no standard short Yoruba month,
  and it keeps the labels short.
- Clafina is a name and takes no tone marks. Yoruba has no gender, article or case, so nothing
  agrees with it and nothing attaches to it: `pẹ̀lú Clafina`, `nínú Clafina`, `sí Clafina`,
  `Clafina ń ṣiṣẹ́ láìsí ayélujára`. Refer back to it with `ó`; never elide a vowel into it.
  Storefront Studio, Meet, Capture, Drive and Studio are handled the same way (`Drive mi`, `Drive
  àpapọ̀`).
- Use the plain Yoruba business word when one is in everyday use: `owó orí` (tax), `oníbàárà`
  (customer), `olùpèsè` (supplier), `ìwé owó` (invoice), `ìdíyelé` (quotation), `ẹ̀dínwó`
  (discount), `ọjà ìpamọ́` (stock), `ilé ìkẹ́rùsí` (warehouse), `owó oṣù` (payroll), `òṣìṣẹ́`
  (staff), `dúkìá` (asset), `èrè àti àdánù` (profit and loss).
- Where the everyday word in Nigerian business Yoruba is an English loan, use the loan in this
  fixed spelling: `áàpù` (app), `ímeèlì` (email), `báǹkì` (bank), `àkáǹtì` (account), `kọ̀ǹpútà`,
  `fóònù`, `fáìlì`, `fódà`, `líǹkì` (link), `dátà`, `káàdì`, `tíkẹ́ẹ̀tì`, `kàlẹ́ńdà`, `mẹ́nù`,
  `nọ́ńbà`, `kóòdù`, `lógò`, `nẹ́tíwọ́ọ̀kì` (network), `sìkánì` (scan), `kírétì` (crate). Do not
  invent a Yoruba coinage for these, and do not leave them in English spelling in a Yoruba sentence.
- Acronyms stay in English capitals: VAT, API, CRM, AI, HR, POS, QR, PAYE, CV, BVN, NIN, CAC.
  `owó orí` is tax in general; `VAT` is the value added tax. `Ayélujára` is the internet: online is
  `orí ayélujára`, offline `láìsí ayélujára`.
- `ìwé owó` is the invoice and a supplier's bill (`ìwé owó olùpèsè`); the receipt is `ìwé ìgbowó`,
  the proforma `ìwé owó ṣáájú`. A purchase or sales order is `àṣẹ` (`àṣẹ rírà`, `àṣẹ títà`); a
  permission is `ìyọ̀ǹda`, never `àṣẹ`.
- Cancel and void: `fagilé` is to cancel something not yet posted; `sọ di asán` (noun `ìsọdasán`)
  is to void a posted document. Keep them apart.
- Words that need care: `ẹ̀ka` alone is a branch; an industry is `ẹ̀ka òwò`, a department `ẹ̀ka iṣẹ́`.
  `Ọjà` is a product and also a market: say `ọjà orí ayélujára` for a marketplace. `Ìwé` is any
  document, not "the books": the accounts are `àkáǹtì` or `ìṣirò owó`. `Iṣẹ́ àkànṣe` is a project;
  `iṣẹ́ ṣíṣe` a task; `iṣẹ́` alone a job. A tip is `owó ìmoore`; advice is `ìmọ̀ràn`. Avoid `iṣẹ́ ìsìn`
  for a service: it reads as a church service.
- Honorifics: `Mrs` → `Ìyáàfin`, `Mr` → `Ọ̀gbẹ́ni`, `Dr` → `Dókítà`; names stay as written.

## Nigerian Pidgin

- Nigerian Pidgin (Naijá), in the spelling BBC News Pidgin uses, for business owners and staff across
  Nigeria. Respectful and clear, never comic: no jokes, no slang that only Lagos or only the street
  uses, no `sharp sharp`, `wahala dey` as decoration, `omo`, `abeg` in instructions or `oga` for the
  reader. Write the way a careful BBC Pidgin reporter would explain a business topic.
- Address the reader as `you` (`your`, `yours`); `una` only for a group of people the text names (`di
  actions wey una agree` for a manager and staff). Instructions use the bare verb: `Send di invoice`,
  `Count wetin dey di shelf`. Buttons, the site's calls to action and navigation controls use the
  bare verb too, short: `Start free`, `Book demo`, `Tok to sales`, `Download di apps`, `Open menu`,
  `Close menu`, `Go straight to di content`, `Go di home page`.
- Spelling of the grammar words, always the same: `di` (the), `dis` (this), `dat` (that), `dem` (they,
  them, and the plural after a noun), `dia` (their, there), `im` (his, her, its), `am` (him, her, it as
  object), `e` (he, she, it as subject), `wey` (who, which, that), `wetin` (what), `wen` (when), `wia`
  (where), `dey` (is, are; ongoing), `don` (has, have done), `neva` (not yet), `go` (will), `fit`
  (can), `make` (let, so that), `na` (it is), `wit` (with), `thru` (through), `bifor`, `afta`, `oda`,
  `anoda`, `togeda`, `becos`, `weda` (whether). Common nouns BBC respells: `pipo` (people), `pesin`
  (person), `moni` (money), `tin`/`tins` (thing), `evritin`, `sometin`, `notin`, `everibodi`,
  `kontri`, `goment`, `kain` (kind), `tok` (talk). Everything else keeps English spelling.
- Plain Latin letters; no tone marks or special letters. Text in NFC. A capital at the start of a
  sentence: `Di`, `Wetin`, `Evritin`.
- Quotation marks “ ” and the apostrophe ’, as the English. Punctuation as in English.
- Figures in prose as the English writes them: `12,400.50`, `7.5%`. Naira figures copied byte for
  byte. Literal dates with English month names and a capital, as BBC Pidgin writes them: `6 November
  2026`; short dates in screens as the English: `17 Oct`. Clock times and `2026-11-05` dates stay.
- Clafina is a name with no article and no ending: `Clafina dey keep your books`, `E dey inside
  Clafina`, `See am for Clafina`, `Move come Clafina`. Refer back to it as `e` / `am`. Never `di
  Clafina`, never a possessive `Clafina own` in labels.
- Loanwords. Nigerian businesses already run in English words, and Pidgin borrows them as they are:
  invoice, receipt, stock, payroll, payslip, VAT, ledger, balance sheet, till, quotation, supplier,
  customer, staff, report, dashboard. Keep those words in English spelling (not `invois`, not
  `risit`); the approved list keeps almost every term in English. Pidgin carries the grammar around
  them: `Invoices wey you don send to customers, and weda dem don pay`.
- Labels in the app and in help titles (section, module and page names, quoted menu paths) are mostly
  the English noun as Nigerians already read it: `Invoices`, `Sales orders`, `Stock levels`. Change
  a label only where it is a phrase with grammar words or a common noun BBC respells: `Moni`, `Pipo`,
  `Collect moni` (Get paid), `Wetin don due`, `Don finish` (Sold out), `Who no dey` (Who's away),
  `Ask di register`. The check reports many such labels and `where` paths as `is still English`;
  that is expected for Pidgin.
- Prose descriptions and sentences are full Pidgin: `How di business dey do today, and wetin need
  you`; `Moni wey don land but dem neva match am to anybody`. A sentence that is only a list of nouns
  (`Meetings, bookings and appointments.`) may stay as the English.
- Plurals take the English `-s` on loanwords (`invoices`, `customers`); do not add `dem` after a noun
  that already has `-s`, and do not use `dem` as a plural in labels.
- Keep the voice calm: no exclamation marks, no `oya`, no `ehen`. Marketing words are as banned as in
  English: no `world-class`, `seamless`, `revolutionary`, `best-in-class`, and no Pidgin boasts such
  as `di best for Naija`, `number one`, `e no get competitor`.
- Words that need care. `void` and `cancel` both stay as the English verbs, kept apart exactly as the
  brief explains (`void` is the word Nigerian accounts offices use). `sold out` is `don finish`;
  `finish` alone also means complete, so write `di job don finish` for completed work only where
  stock is not meant. `employee` is `staff`. `enterprise` is `big company`. `money to identify` is
  `moni wey neva match`. `the books` is `di books` (the accounts), never `account books`.
- `owe` and `owing` stay; `dash` (a gift or bribe) is never used for a gift card, a tip or a discount.
  `chop` (eat, or misuse money) is never used in finance. `hold` means keep (`wetin di cards still
  hold`), not wait.
- Search words (`words`, `aliases`, `synonyms`) stay mostly English, because that is what a Nigerian
  user types; keep the number of items.

## Swahili

- Standard Swahili (Kiswahili sanifu), for business owners and staff in Kenya and Tanzania. Write
  what reads naturally on both sides of the border; avoid Sheng, coastal dialect and words only one
  country uses. Where Kenya and Tanzania differ, take the BAKITA form (`mgahawa`, not `mkahawa`).
- Address the reader in the singular, `wewe`, as Swahili software does: `akaunti yako`, `biashara
  yako`, `unaweza`. Never the plural `ninyi`/`-enu` for one reader.
- Instructions use the singular imperative (`Tuma ankara`, `Linganisha hesabu zako na benki`). So
  do buttons, the site's calls to action and navigation controls, as Swahili interfaces do; never
  the infinitive with `ku-`: `Ingia`, `Anza bure`, `Weka miadi ya onyesho`, `Pakua programu`,
  `Fungua menyu`, `Funga menyu`, `Ruka hadi maudhui`, `Soma hadithi`. Page and menu names are nouns:
  `Maagizo ya mauzo`, `Kuajiri na kuondoka`.
- Orthography: the 24 letters of the Latin alphabet Swahili uses (no `q`, `x`), no diacritics. The
  only special mark is the apostrophe in `ng'` (`ng'ombe`), typed as the straight `'` (U+0027). NFC.
- Quotation marks “ ”. Ordinary punctuation as in English; no space before `:` `;` `?` `%`.
- Figures in prose as the English writes them: `12,400.50`, `7.5%` (see Numbers in the brief).
  Currencies are named in full in prose: `shilingi za Kenya`, `dola za Marekani`.
- Literal dates day first, month capitalised (months are proper nouns in Swahili): `6 Novemba
  2026`. Months: Januari, Februari, Machi, Aprili, Mei, Juni, Julai, Agosti, Septemba, Oktoba,
  Novemba, Desemba. Short dates in screens: `17 Okt` (Jan, Feb, Mac, Apr, Mei, Jun, Jul, Ago, Sep,
  Okt, Nov, Des). Days: Jumatatu … Jumapili, capitalised.
- Clafina is a name in the N class (class 9), like other brand loans: agreement prefix `i-`/`y-`
  (`Clafina inakuonyesha`, `Clafina yako`, `ya Clafina`, `Clafina imo ndani`). Never attach a
  suffix or prefix to the name itself: write `kwenye Clafina` or `katika Clafina`, never
  `Clafinani`; `kuhamia Clafina`, not a verb built on the name. The same holds for Meet, Capture
  and Storefront Studio.
- Loanwords. Use the Swahili word when business people use it (`ankara` invoice, `risiti`,
  `ghala`, `mhasibu`, `mishahara`, `kodi`, `bili`, `mizania`, `urari`, `leja`, `uchakavu`). Where
  the everyday word is an English loan, use the loan in its Swahili spelling: `stoku` (stock and
  inventory), `kompyuta`, `dashibodi`, `programu` (app), `kuponi`, `kreti`, `loti`, `chenji`,
  `bajeti`, `kamisheni`, `menyu`, `faili`, `fonti`. Acronyms stay: VAT, CRM, API, AI, PAYE, QR, CV.
- Use `kodi` for tax and `kodi ya pango` for rent: `kodi` alone always means tax.
- Words that need care: `hisa` is shares, never stock (`stoku`); `hoteli` is often a restaurant in
  Kenya, so a restaurant is `mgahawa`; `fedha` is money and finance but also silver, so the loyalty
  tier stays `Silver`; `mtandao` is the internet and the trading network, `mtandaoni` is online and
  `bila mtandao` offline; `hesabu` is a count, sums and the books (`the books` = `hesabu`, never a
  literal `vitabu`); `agizo` is an order (`agizo la mauzo`, `agizo la ununuzi`), `oda` only as a
  search word.
- Cancel and void: `ghairi` for something not yet posted, `batilisha` for a posted document.
- Plurals change the head noun and the connective (`agizo la ununuzi` → `maagizo ya ununuzi`,
  `kiolezo cha kazi` → `violezo vya kazi`). Use the plural where the English does; the approved
  word in `terms.sw` is the singular or a stem both forms keep (`teja` for `mteja`/`wateja`).
- No exclamation marks, and none of the banned words: `kutumia vyema kupita kiasi`, `bila
  mshono`, `wa kiwango cha dunia`, `wa kimapinduzi`, `ushirikiano wa pamoja`, `wa kisasa kabisa`,
  `bora kuliko wote katika fani`.
- Honorifics: `Mrs Ndidi Okon` → `Bi. Ndidi Okon`, `Mr` → `Bw.`, `Dr` → `Dkt.`

## Arabic

- Modern Standard Arabic (الفصحى المعاصرة), for business owners in North Africa, the Gulf, Egypt and the
  Levant, and Arabic readers in the rest of Africa. No dialect words: `الآن` not `دلوقتي` or `توا`, `ماذا`
  not `شنو` or `إيش`. Where the Maghreb and the Gulf name a thing differently, take the word business
  software uses in both (`الهاتف المحمول`, not the Gulf-only `جوال` or the Maghreb `بورطابل`).
- Address the reader as `أنت`, in the masculine singular that Arabic software uses as its neutral form
  (`أرسل عرض السعر`, `فاتورتك`). Never `حضرتك` or the plural `أنتم`. Instructions take the imperative
  (`أرسل الفاتورة`, `اختر الحساب`).
- Buttons and labels in the app take the verbal noun (مصدر): `إرسال`, `حفظ`, `إلغاء`, `تسجيل الدخول`. The
  site's calls to action take the imperative, as Arabic sites do: `ابدأ مجانًا`, `احجز عرضًا توضيحيًا`,
  `تواصل مع المبيعات`, `قارن الخطط`, `حمّل التطبيقات`, `كن شريكًا`, `اقرأ القصة`. Navigation and interface
  controls (menu toggles, skip links, "open", "close", "go to") are not calls to action: they take the
  verbal noun, `فتح القائمة`, `إغلاق القائمة`, `الانتقال إلى المحتوى`.
- Right to left. Write the text in logical order and let the page set the direction; never add
  direction marks (U+200E, U+200F) or reverse a string by hand. NFC. No tatweel (`ـ`) for decoration;
  it is used only in `بـ` / `لـ` before a Latin name (below).
- Diacritics only where a word would otherwise be misread: tanween on adverbs and objects
  (`مجانًا`, `أولًا`, `عرضًا`), shadda where it separates two words (`حمّل`, `المقيّدون`) and a few passives
  (`دُفعت`, `أُرسلت`). No full vocalisation. Hamza is written in full (`إلغاء`, `مسؤول`, `أصول`); `ى` and
  final `ي` are kept apart (`مستوى`, `على`, but `في`), and so are `ة` and `ه` (`فاتورة`, `فاتورته`).
- Punctuation: the Arabic comma `،`, semicolon `؛` and question mark `؟`; the full stop and colon are the
  Latin ones. Quotation marks « » with no space inside (`«الفواتير»`). No exclamation marks.
  The menu separator `›` is kept as it is, with the labels in Arabic order: `البيع › المبيعات › الفواتير`.
- Figures are Western digits with the English separators, `12,400.50` and `7.5%` (no space before `%`),
  never Arabic-Indic digits (`١٢٬٤٠٠`). Naira amounts are copied byte for byte (`₦235,125`). A figure keeps
  its place in the sentence as the grammar wants it; the browser lays out the digits left to right
  inside the Arabic line.
- Dates in copy: day, month name, year, with the international month names that read across the
  whole region: `6 نوفمبر 2026` (يناير، فبراير، مارس، أبريل، مايو، يونيو، يوليو، أغسطس، سبتمبر، أكتوبر،
  نوفمبر، ديسمبر). Not the Levantine names (`تشرين الثاني`) and not the Maghreb ones (`نونبر`). Short
  dates in screens: `17 أكتوبر` (Arabic month names have no common abbreviation; if a screen label
  overruns, use `17/10`).
- Latin names, tokens and figures inside Arabic sentences. Clafina, Storefront Studio, Meet, Capture,
  Drive, Studio, API, USDT, QR, `⟦n:…⟧` tokens and `{name}` arguments stay in Latin script as they
  are. Never attach an Arabic letter to them: the conjunction is a separate word (`و Storefront Studio`,
  `Peppol و EDI`), `ب` and `ل` take tatweel and a space (`ربطتها بـ Clafina`), and otherwise use a
  full preposition (`في Clafina`, `إلى Clafina`, `مع Clafina`). The check counts `Clafina` only when no
  letter touches it, so `وClafina` fails as `drops "Clafina"`. Put such a name where the Arabic
  sentence wants it, not where the English had it; start a sentence with an Arabic word where you can,
  so the line does not open with a left-to-right run.
- Clafina takes no article (`ال`) and no case ending, and is masculine where a word must agree with
  it (`Clafina جاهز`, `يعمل Clafina دون اتصال`). Do not write it in Arabic letters (`كلافينا`).
- Arabic has no capitals, so sentence case means only that Latin names keep theirs. A name token
  keeps the form the English gives it (`⟦n:…⟧` or `⟦k:…⟧`); since an Arabic sentence rarely opens with
  the Latin name, there is seldom a reason to switch to `⟦k:…⟧`.
- English loanwords: write the established Arabic word, not the loan, wherever business software has
  one: `فاتورة` (invoice), `مستودع` (warehouse), `تطبيق` (app), `البريد الإلكتروني` (email), `لوحة المعلومات`
  (dashboard), `ترحيل` (posting). Loans that business owners write in Arabic letters keep the common
  spelling: `بروفورما`, `فيديو`, `واتساب`. Technical names with no settled Arabic (API, DNS, Peppol, EDI,
  Webhooks, OCR) stay in Latin letters. `Cookies` is translated (`ملفات تعريف الارتباط`), unlike French.
- Words that need care. *Supplier* `مُورِّد` and *resource* `مَوْرِد` are spelt alike: write resources in the
  plural, `الموارد`, and suppliers as `الموردون` / `المورد`. *Budget* is `موازنة`; `ميزانية` alone is
  ambiguous with the balance sheet (`الميزانية العمومية`). *Depreciation* is `إهلاك`, not `استهلاك`
  (which also means consumption). *Cancel* `إلغاء` and *void* `إبطال` stay apart (see cancel and void).
  *Till* is `الصندوق`, never the colloquial `الكاشير`. *Receipts* as money received is `المقبوضات` (and the
  document `سند قبض`); a printed till receipt is `إيصال`. *Lot* is `تشغيلة`, so that `دفعة` stays a payment
  instalment. *Payment certificate* in construction is `مستخلص`, as Arab contractors say. *Assignments*
  of assets to staff are `العُهد`. *Shift* is `وردية`, `مناوبة` only in prose.
- Terms in `terms.ar` are written without `ال` on the first word, so the check finds them with or without
  the article and with a prefix (`فاتورة`, `الفاتورة`, `بالفاتورة`). Arabic plurals are mostly broken
  (`فاتورة` → `فواتير`, `مشروع` → `مشاريع`), and no substring can match both: a warning on a plural is
  expected and may be ignored when the plural of the approved word is there.

## Chinese (Simplified)

- Simplified Chinese as written in mainland China (`zh`), for business owners and staff, including
  Chinese-run businesses in Nigeria and the rest of Africa. Use mainland words and the standard
  Simplified forms: `账户` (not `帐户`), `软件`, `信息`, `视频`, `打印`; never the Taiwan or Hong
  Kong `帳戶`, `軟體`, `資訊`, `視訊`, `列印`, and never Traditional characters.
- Address the reader as `您` (`您的发票`), never `你`. Drop the pronoun wherever the sentence is clear
  without it, as Chinese does: `发送报价单`, not `您发送您的报价单`. "My …" pages are `我的…`
  (`我的工时表`); "Your account" is `您的账户`.
- Instructions use the bare verb, with no pronoun and no `请` unless the English says "please":
  `打开发票，然后点击“发送”`. Buttons, the site's calls to action and navigation controls are short
  verb–object phrases with no punctuation: `发送`, `免费开始`, `预约演示`, `联系销售`, `打开菜单`,
  `关闭菜单`, `跳到正文`, `前往首页`. "Start free" is `免费开始`, never `免费试用` (a trial is a
  different offer).
- Orthography: Simplified Han characters, Unicode NFC. Latin names, codes and acronyms keep their
  English spelling and case (`Clafina`, `API`, `CRM`, `INV-0412`). No italics or bold for emphasis.
- Spaces (the rule for every Chinese file): put one half-width space between Han characters and
  Latin letters, Arabic figures, a currency sign with its figure, or a token: `在 Clafina 中`,
  `30 天`, `收取 ₦235,125`, `在 ⟦n:hotel⟧ 的一天`, `API 密钥`. No space between a Han character and
  full-width punctuation (`Clafina。`, `（INV-0412）`), and no space inside a figure or before `%`
  (`7.5%`). Dates are the exception: written as one unit with no spaces, `2026年11月6日`.
- Punctuation is full-width: `，。、；：？（）`. Use the enumeration comma `、` between items of a
  list (`账务、库存、销售`) and `和` or `与` before the last. Quotation marks are `“ ”`, with `‘ ’`
  inside them; never `「」` (Taiwan, Hong Kong). `《》` only for titles of books and laws. The
  ellipsis is `……`, the dash `——`. No full stop at the end of a title, heading, button or label.
  No exclamation marks (`！`). Keep `›` in menu paths: `组织 › 企业 › 行业包`.
- Figures in prose as the English writes them: `12,400.50`, `7.5%`. A number the English spells
  with a scale word may take the Chinese scale word, same value: `2 million customers` →
  `200 万客户`. Naira amounts (`₦235,125`, `₦1.2m`) are copied byte for byte, even where `万` would
  read better.
- Literal dates: `6 November 2026` → `2026年11月6日`; months are numbers, so there are no month
  names (`11月`). Short dates in screens: `17 Oct` → `10月17日`. Weekdays: `周一` … `周日` in screens,
  `星期一` in prose. Clock times (`03:00`) and `2026-11-05` dates stay as they are.
- Clafina takes no article, gender or ending, and nothing is attached to it: `Clafina 的发票`,
  `在 Clafina 中`, `改用 Clafina`. Never transliterate it. Storefront Studio, Meet, Capture and
  Drive stay in English with the same spacing rule (`我的 Drive`, `共享 Drive`).
- Loanwords: Chinese business software translates rather than borrows, so use the Chinese word
  (`发票`, `应用`, `仪表盘`, `邮件`, `二维码` for QR code). Keep in Latin letters only what Chinese
  business users write that way: `API`, `AI`, `CRM`, `POS`, `OTA`, `BOM`, `MRP`, `SKU`, `PDF`,
  `ZIP`, `Excel`, `USDT`, `USDC`, `Webhooks`, `Cookies`, `Z 报表`. Product and brand names stay
  (`WhatsApp`, `Peppol`, `App Store`).
- Sentence case does not apply to Han text; Latin words inside follow the English case.
- Plan names: Growth, Business and Enterprise stay English; Free is `免费版`.
- Words that need care:
  - **invoice** is `发票`. Never `增值税发票`, `专票`, `普票` or `开具增值税发票`: those name China's
    official tax invoice (fapiao), and claiming Clafina issues one is a compliance claim the site
    does not make. `开票` for "invoicing" is fine.
  - **cancel / void**: `取消` for a draft, an order, a booking; `作废` for a posted document, which
    stays on record. Never swap them.
  - **the books**: `账` / `账务` / `账目` (`记账`, `对账`); never a literal `书`.
  - **register / ledger**: the Chinese everyday word for a running register is `台账` (`资产台账`,
    `库存台账`, `风险台账`); the general ledger is `总账`.
  - **document** is `单据` for business documents (invoices, orders, receipts) and `文档` / `文件`
    for files in Drive and drawings in construction.
  - **product** is `产品`; `商品` only in prose about a shop's goods.
  - **place** (where stock or assets are kept) is `地点`; **location** (a shop, warehouse or office)
    is `门店`/`仓库`/`办公室` as the English names it, or `地点`.
  - **owner**: the owner of the business is `企业主` (`老板` in friendly prose); the owner of a
    record or the Owner role is `负责人` / `所有者`; a property owner is `业主`.
  - **phone**: a phone number is `电话`; the device and the phone app are `手机` (`手机应用`).
  - **check-in**: the approved word is `签到` (members, classes, events: most of the site); at a
    hotel it is `入住` (check-out `退房`), and the warning `has "check-in" but not "签到"` may be
    ignored there.
  - **payment / receipt**: approved `付款` and `收款`; money coming in is `收款` (`收款链接`,
    `收款记录`), a paper receipt is `收据` and a till receipt `小票`. Warnings on those may be ignored.
  - **course** (restaurant) is `道菜` / `上菜`; a training course is `课程`.
  - **covers** (restaurant) is `就餐人数`; **tab** (bar) is `挂账`; **86 / sold out** is `售罄`.
  - **lot** is `批次`; "a lot of" is just `很多`. **deal with** is `处理`; only the CRM deal is `商机`.
  - **ticket**: an event ticket is `门票`/`票`; a support ticket is `工单`.
  - **Global** (no country) in the country switcher is `国际`. "Country" is `国家/地区`.

## German

- Standard German as written in Germany, for business owners and their staff (readers in Austria and
  Switzerland read it without trouble). Address the reader as `Sie`, with `Ihr`, `Ihnen` capitalised;
  never `du`. Plain, factual tone: no `Jetzt …!` and no marketing words (*nahtlos*, *erstklassig*,
  *revolutionär*, *Synergie*, *hochmodern*, *Weltklasse*, *Best-in-Class*).
- Instructions use the `Sie` imperative (`Senden Sie das Angebot`). Buttons, the site's calls to action
  and navigation controls use the infinitive with the object first, as German software does:
  `Senden`, `Demo buchen`, `Kostenlos starten`, `Tarife vergleichen`, `Partner werden`, `Menü öffnen`,
  `Menü schließen`, `In Clafina ansehen`. Skip and "go to" links: `Zum Inhalt springen`,
  `Zur Startseite`. `Anmelden` is sign in.
- Sentence case as the brief asks, but German capitalisation still applies: every noun takes a
  capital in titles, labels and running text (`Bestände und Lager`, `Wiederkehrende Rechnungen`).
  The approved words in `terms` are written the same way; the check ignores case.
- Orthography: the 2006 reformed spelling (Duden). Write `ä ö ü ß` (never `ae`, `ss` for `ß`), NFC.
  Join compounds as one word or with a hyphen, never apart: `Lieferantenrechnung`, `KI-Assistent`,
  `E-Mail-Vorlage`, `Z-Bericht`; a hyphen after an abbreviation, a name or a figure
  (`API-Schlüssel`, `QR-Code`, `30-Tage-Frist`, `Clafina-Konto`). `E-Mail`, `Onlineshop`, `online`,
  `offline`, `Check-in`, `No-Show`.
- Quotation marks „…“ (U+201E, U+201C); ‚…‘ inside them. A colon is followed by a capital only when
  a full sentence follows. No space before `: ; ? !`.
- Figures in prose: a point between thousands and a comma for decimals, `12.400,50`; percentages
  with a no-break space (U+00A0) before the sign, `7,5 %`. Naira amounts are copied as the English
  writes them (`₦235,125`).
- Literal dates: `6. November 2026`, the day with a point and the month written out. Unlike French,
  Spanish and Portuguese, month and day names are nouns and take a capital (`im November`, `am
  Montag`). Short dates in screens: `17. Okt.`, with the abbreviations `Jan.`, `Feb.`, `März`,
  `Apr.`, `Mai`, `Juni`, `Juli`, `Aug.`, `Sept.`, `Okt.`, `Nov.`, `Dez.`. Clock times (`03:00`) and
  dates in `2026-11-05` form stay as they are.
- Clafina is a name with no article and no case ending: `Clafina erstellt die Rechnung`,
  `mit Clafina`, `in Clafina`. Where a word must agree with it, it is neuter (*das System*):
  `Clafina ist bereit`. The genitive takes no `s`: write `die Funktionen von Clafina`, or a
  hyphenated compound, `das Clafina-Konto`; never `Clafinas`. The same goes for Meet, Capture and
  Storefront Studio (`in Storefront Studio`, `mit Meet`).
- English loanwords are used where German business owners use them, capitalised as nouns, with
  the German gender: `das Dashboard`, `die App`, `das Wallet`, `der Deal`, `die Pipeline`, `das
  Ticket`, `das Feedback`, `der Cashflow`, `das Onboarding`, `das Offboarding`, `das Housekeeping`,
  `das Folio`, `das Budget`, `der Check-in`, `der No-Show`. Everything else takes the German word:
  `Rechnung` (never `Invoice`), `Angebot`, `Lieferschein`, `Kasse`, `Bestand`, `Lager`, `Inventur`,
  `Meldebestand`, `Nummernkreis`, `Buchhaltung`, `Freigabe`, `Lohnabrechnung`.
- Adjective terms are listed in the weak form (`wiederkehrende Rechnung`, `konfigurierbare
  Produkt`, `virtuelle Konto`) so that the check finds every ending. Write them with the ending the
  sentence needs.
- `Konto`, plural `Konten`: the plural draws a `has "account" but not "Konto"` warning that may be
  ignored. The same for `Beurteilungszyklen`.
- **cancel and void**: *abbrechen* for something not yet posted (a draft, an order, a process; the
  dialog button `Abbrechen`); appointments and bookings are *abgesagt* or *storniert* by the guest
  in everyday speech, and the warning may be ignored there. *stornieren* (noun *Storno*,
  *Stornierung*) is only for a posted document that stays on record with its reason, as German
  accounting uses it; its noun and participle forms draw a warning that may be ignored.
- **Buchung**: a booking (appointment, room, table, class) is *Buchung*; for accounting use
  *Buchungssatz* (journal entry) and *Verbuchung* / *verbuchen* (posting), never a bare *Buchung*
  for an accounting entry where a booking could be meant.
- **receipt**: a receipt as a document is *Beleg* (*Kassenbeleg* at the till, *Belege* for
  expenses). The page Receipts, money received from customers, is *Zahlungseingänge*; there the
  warning may be ignored. A donor's tax receipt is the *Spendenquittung*.
- **stock and inventory**: both are *Bestand* (*Lagerbestand*, *Bestände*); a warehouse and a
  place where stock is kept is *Lager* / *Lagerort*. A stock count is the *Inventur*, never
  *Bestandszählung*. A transfer of stock is an *Umlagerung*; money moved between own accounts is an
  *Umbuchung*, a bank transfer an *Überweisung*.
- **owner** is *Inhaber* for the person who owns the business (and the Owners page) and in prose;
  *Eigentümer* for the owner of a record, an asset or a property; the app's Owner role is
  *Inhaber*. **People** is *Personal* in the menus, *Benutzer* on the People and access page,
  *Mitarbeiter* for staff and employees.
- Words that need care: *Kleinunternehmer* is a German VAT status (§ 19 UStG), so a small business
  is a *kleines Unternehmen*, never *Kleinunternehmer*. *Klinik* means a hospital; clinics in
  Clafina are *Praxen*. *Gericht* is both a dish and a court: write *Speisenkalkulation*, not
  *Gerichtskosten*. *Anlage* is an asset, *Anhang* an attachment. *Kurs* is a class (studio) and an
  exchange rate only as *Wechselkurs*; a training course is a *Lehrgang*. *MwSt.* for VAT in general
  prose and screens, *Vorsteuer* (input) and *Umsatzsteuer* (output) in accounting. Do not claim
  *GoBD-konform*, *zertifiziert* or *rechtssicher*; that is a compliance claim the site does not
  make.
- Labels that are everyday words: Home *Start* (in the app; the site's home page is *Startseite*),
  Sell *Verkaufen*, Buy *Einkaufen*, Money *Finanzen*, People *Personal*, Your account *Ihr Konto*,
  Overview *Übersicht*, Pay *Bezahlen*, Get paid *Zahlungen erhalten*, Business *Unternehmen*,
  Support *Support*, Mail *Mail*, Help *Hilfe*, Selling *Verkauf*, Everywhere *Überall*, Learn
  *Lernen*, Guides *Leitfäden*, About *Über uns*, Contact *Kontakt*, Terms *Nutzungsbedingungen*,
  Owners *Inhaber*, Global *International*; Drive, Studio, Cookies and Webhooks unchanged.

## Indonesian

- Standard Indonesian (bahasa Indonesia baku, but not stiff), for business owners and staff across
  Indonesia. Spelling follows EYD V and KBBI: `kedaluwarsa`, `praktik`, `analisis`, `risiko`,
  `karier`, `izin`, `aktivitas`, `kualitas`, `templat`, `dasbor`. Bound forms are joined:
  `antarperusahaan`, `multicabang`, `nonaktif`, `subkontraktor`.
- Not Malaysian Malay. Never `invois`, `akaun`, `kedai`, `jualan`, `percuma`, `pejabat`, `syarikat`,
  `kemas kini`, `muat turun`, `kereta`; write `faktur`, `akun`, `toko`, `penjualan`, `gratis`,
  `kantor`, `perusahaan`, `perbarui`, `unduh`, `mobil`.
- Address the reader as `Anda`, always with a capital, also after a noun (`faktur Anda`). Never
  `kamu`, `-mu`, `Bapak/Ibu`. Clafina speaks of itself as `kami`; never `kita` for Clafina and the
  reader together.
- Instructions use the plain imperative, without `-lah` and without `silakan` except where the
  English is itself a polite request: `Kirim penawaran ke pelanggan`, `Pilih gudang`. Buttons and
  the site's calls to action use the same base verb: `Simpan`, `Mulai gratis`, `Jadwalkan demo`,
  `Hubungi tim penjualan`, `Unduh aplikasi`, `Jadi mitra`, `Baca kisahnya`. `Masuk` is sign in
  (never `Login`). Navigation and interface controls are the verb and its object: `Buka menu`,
  `Tutup menu`, `Lewati ke konten`, `Ke halaman beranda`.
- Labels put the head noun first, with no plural marking and no reduplication: `Faktur berulang`,
  `Pesanan penjualan`, `Daftar harga` (not `Faktur-faktur`). "My …" labels end in `saya`, small
  letter: `Profil saya`, `Tugas saya`.
- `di` and `ke` as prepositions are written apart (`di gudang`, `ke pemasok`); as prefixes they are
  joined (`dikirim`, `diterima`). This is the commonest slip; check it.
- Lists of three or more take a comma before `dan` / `atau`: `stok, penjualan, dan karyawan`.
- Latin letters with no diacritics; text is NFC. Quotation marks “ ”, with ‘ ’ inside them. No
  space before `:` `;` `?` `%`.
- Figures in prose: `12.400,50` and `7,5%` (a point between thousands from `1.000`, a comma for
  decimals, no space before `%`). Naira figures are copied byte for byte.
- Literal dates: `6 November 2026`. Month and day names take a capital in Indonesian, unlike French,
  Spanish and Portuguese: Januari, Februari, Maret, April, Mei, Juni, Juli, Agustus, September,
  Oktober, November, Desember; Senin, Selasa, Rabu, Kamis, Jumat, Sabtu, Minggu. Short dates in
  screens: `17 Okt`, with Jan, Feb, Mar, Apr, Mei, Jun, Jul, Agu, Sep, Okt, Nov, Des and no point.
- Clafina has no gender and takes no article. Prepositions stand before it (`di Clafina`,
  `ke Clafina`, `dengan Clafina`); no affix is ever attached to it or to Meet, Capture or Storefront
  Studio: write `fitur Clafina`, not `Clafina-nya`. The same holds for any name token.
- English loans. Indonesian business speech borrows freely, so use the loan where it is the
  everyday word in Indonesian shops, offices and software, in lower case and in this spelling:
  `email` (not `surel` or `e-mail`), `online`, `offline` (not `daring`, `luring`), `file`,
  `check-in`, `check-out`, `housekeeping`, `shift`, `tip`, `no-show`, `pipeline`, `deal`,
  `onboarding`, `offboarding`, `chargeback`, `virtual account`, `goodwill`, `endpoint`, `posting`.
  Where KBBI has an adapted spelling that software uses, use it: `dasbor`, `templat`, `aplikasi`,
  `akun`, `diskon`, `retur`, `stok opname`. Use Indonesian where it is the word people use:
  `unduh`, `unggah`, `tautan`, `kata sandi`, `pengaturan`. Do not hang Indonesian affixes on an
  unadapted English word (`meng-update`); rephrase (`melakukan check-in`, `memperbarui`).
- Words that need care. `rekening` is a bank account; `akun` is a ledger account or a user account;
  never swap them. `faktur` is the invoice you send; `tagihan` is a bill you receive or must pay.
  `kuitansi` is a receipt for money received; `struk` is the printed till slip. `nota` alone is a
  handwritten shop bill; use it only in `nota kredit` and `nota debit`. `kredit` in everyday speech
  also means buying on instalments; say `cicilan` for instalments. `bon` (an informal IOU) is
  avoided.
- Cancel and void: `batalkan` / `pembatalan` for cancel; `anulir` (`menganulir`, `dianulir`) for void,
  a posted document kept on record. In restaurant and till prose the loan `void` is what staff say
  and may appear as a search word; the approved word stays `anulir`.
- `order` is `pesanan`; `place` (where stock or an asset is kept) is `lokasi`; `owner` is `pemilik`
  (`pemilik properti` for a landlord); `the books` is `pembukuan`, never a literal `buku-buku`;
  `staff` is `staf` and `employee` is `karyawan`; the People section is `Karyawan`, the People and
  access page `Pengguna`.
- PAYE and other Nigerian or British tax names are explained in plain words, not swapped for the
  Indonesian `PPh 21`; VAT is `PPN` in prose because that is what Indonesian readers call it.
- Banned words: `memaksimalkan potensi` / `mendongkrak` (leverage), `mulus tanpa hambatan`
  (seamless), `kelas dunia`, `revolusioner`, `sinergi`, `mutakhir` / `terdepan` (cutting-edge),
  `terbaik di kelasnya`. No exclamation marks.

## Turkish

- Standard Turkish (Türkiye Türkçesi), for business owners and staff in Türkiye. TDK spelling. Address
  the reader as `siz`, in the verb and the possessive: `Faturayı gönderin`, `hesabınız`, `işletmeniz`.
  Never `sen` in prose (`gönder`, `hesabın`).
- Instructions in prose use the `siz` imperative (`Teklifi gönderin`, `Stoku sayın`). The site's calls
  to action do too, as Turkish sites write them: `Ücretsiz başlayın`, `Demo planlayın`, `Satış ekibiyle
  görüşün`, `Planları karşılaştırın`, `Uygulamaları indirin`, `İş ortağı olun`, `Hikâyeyi okuyun`,
  `Clafina’da görün`. `Giriş yap` (sign in) stays as Turkish sites write it.
- Buttons in the app, page titles that are an action, and navigation and interface controls (menu
  toggles, skip links, "open", "close", "go to") take the bare verb stem, as Turkish software does:
  `Gönder`, `Kaydet`, `Menüyü aç`, `Menüyü kapat`, `İçeriğe geç`, `Ana sayfaya git`, `Bordro hesapla`,
  `Yardım iste`. The bare stem on a control is not familiar address; in a sentence it is.
- Letters ç ğ ı İ ö ş ü, and â î û only where TDK keeps them (`hikâye`, `kâr`, `mekân`, `yapay zekâ`,
  `resmî`). Keep `ı`/`i` and `I`/`İ` apart in every word, also at the start of a sentence and in a
  title (`İade`, `İK`, never `Iade`). Text is NFC.
- Quotation marks “ ”. The apostrophe is ’ (U+2019). Sentence punctuation as in English, no space
  before `: ; ? %`. No exclamation marks.
- Figures in prose: `12.400,50` (a point between thousands, a comma for decimals). The percent sign
  comes first, with no space: `%7,5`, `%18 KDV`. Naira figures are copied as the English writes them.
  A suffix after a figure follows how the figure is read and takes the apostrophe: `%18’lik`,
  `2026’da`, `30 günlük`.
- Literal dates: `6 Kasım 2026`. Months: Ocak, Şubat, Mart, Nisan, Mayıs, Haziran, Temmuz, Ağustos,
  Eylül, Ekim, Kasım, Aralık; days: Pazartesi, Salı, Çarşamba, Perşembe, Cuma, Cumartesi, Pazar. In a
  date they take a capital (TDK), unlike French, Spanish and Portuguese; alone in a sentence they
  take a small letter (`ekimde`). Short dates in screens: `17 Eki`, with the three-letter forms Oca
  Şub Mar Nis May Haz Tem Ağu Eyl Eki Kas Ara and no dot.
- Clafina is a proper name: no gender, no article. Case endings attach with the apostrophe and
  follow the last vowel, `a`: `Clafina’ya`, `Clafina’da`, `Clafina’dan`, `Clafina’nın`, `Clafina’yı`,
  `Clafina’yla` (or `Clafina ile`). Never fuse an ending to it (`Clafinada`) and never change the
  name. The same holds for Storefront Studio, Meet, Capture, Drive and other English names, which
  harmonise with how they are spoken (`Drive’ım`, `Meet’te`).
- Tokens. `⟦n:hotel⟧`, `⟦m:…⟧`, `⟦t:rate⟧` and the rest are replaced by a name, an amount or a rate
  you cannot see, so you cannot know which vowel or consonant an ending would need. Never attach
  a suffix or an apostrophe to a token (`⟦n:hotel⟧’de` is wrong). Phrase round it:
  - Leave the token in the bare form: as the subject (`⟦k:guest⟧ odasına geçer`), or before a
    postposition that takes the bare form, `ile`, `için`, `gibi`, `kadar` (`⟦n:lunchGuest⟧ için
    öğle yemeği`, `⟦n:supplier⟧ ile anlaşma`).
  - Or let a Turkish noun after the token carry the ending: `⟦n:hotel⟧ adlı otelde`,
    `⟦n:customer⟧ adlı müşteriye`, `⟦m:story.amount⟧ tutarındaki fatura`, `⟦t:rate⟧ oranında
    vergi`, `⟦n:city⟧ şubesinde`. Not `⟦n:hotel⟧ otelinde`: the name often ends in Hotel already.
  - The same for ICU arguments that read as words: `{name}` and `{country}` take no ending; write
    `{name} için`, `{country} pazarında`.
- English loanwords. Use the word a Turkish business owner uses, even when it is English, and spell
  it as Turkish writes it: `e-posta` (never `mail`, `e-mail`), `online mağaza`, `link` (payment and
  booking links; `bağlantı` is a connection), `check-in`, `check-out`, `no-show` (hotels), `CRM`,
  `API`, `franchise`, `proforma`. Use the Turkish word where one is in everyday business use:
  `uygulama` (app), `yazılım`, `çevrimdışı` (offline), `kullanıcı`, `yapay zekâ` (AI), `fatura`,
  `irsaliye`, `cari hesap`. Loanwords take endings by how they are spoken; names and abbreviations
  take the apostrophe (`API’ye`, `CRM’de`), common nouns do not (`linki`, `e-postayı`).
- Approved words in `terms.tr` are stems, so the check finds every case form: a word whose last
  consonant softens before a vowel is cut before it (`hesa` for hesap / hesabı, `alaca` for alacak /
  alacağı, `çiftli` for çiftlik / çiftliği, `tale` for talep / talebi), and a compound loses its
  `-(s)I` (`satış sipariş` for satış siparişi). In text always write the full word.
- Accounting words are the Turkish ones (Tekdüzen Hesap Planı usage): `yevmiye kaydı`, `büyük defter`,
  `mizan`, `bilanço`, `gelir tablosu`, `hesap planı`, `mutabakat`, `amortisman`, `KDV`, `stopaj`,
  `cari hesap`. A customer's or supplier's running account is `cari hesap`.
- Words that need care:
  - **cancel and void**: `iptal` (cancel, before posting) and `geçersiz kılmak` (void, a posted
    document that stays on record). Never `iptal` for void.
  - **receipt**: a payment received is `makbuz` or `tahsilat`; a till slip is `fiş`. Never `fatura`.
  - **delivery note and waybill**: `irsaliye`, and `sevk irsaliyesi` for the waybill. Do not claim
    an `e-irsaliye` or `e-fatura`: those are Turkish tax documents, a compliance claim the site
    does not make.
  - **crate** and **till** are both `kasa`; say `şişe kasası` or `yazar kasa` where the two meet.
  - **organisation**: the user's own organisation in the app is `kuruluş`; a customer company is
    `şirket` or `firma`.
  - **Guides** (site resources) is `Kılavuzlar`: `rehber` is the people directory.
  - **asset** is `demirbaş` (what the business owns and keeps); `varlık` and `sabit kıymet` only in
    balance-sheet prose.
  - **property**: one property or unit is `mülk`; the sector and its industry page is
    `Gayrimenkul`.
  - **Global** in the country switcher: `Uluslararası`.

## Japanese

- Standard Japanese for business owners and staff, in the plain register of Japanese business
  software (freee, Money Forward, Square). Prose is です／ます throughout. Do not use `あなた`:
  Japanese leaves the reader unnamed (`請求書を送信します`, not `あなたは請求書を送信します`);
  where a possessive is needed, use `自分の` in the app's own menus (`自分のタスク`) and `自社` for
  the reader's business (`自社の口座`). No honorific flourishes (`〜させていただきます`).
- Instructions use `〜します` for what happens and `〜してください` only for a step the reader must
  take. Buttons, labels and the site's calls to action are noun forms, often a noun with `を`:
  `送信`, `保存`, `無料で開始`, `デモを予約`, `プランを比較`, `営業に問い合わせ`, `パートナー登録`,
  `アプリをダウンロード`. Where Japanese has no natural noun form, use the plain dictionary form:
  `ストーリーを読む`. Navigation and interface controls use the dictionary form too: `メニューを開く`,
  `メニューを閉じる`, `本文へスキップ`, `ホームページへ移動`. `Sign in` is `ログイン`.
- Help catalogue descriptions that are noun phrases in English stay noun phrases ending in `。`
  (体言止め: `顧客に送った請求書と、その支払状況。`); full sentences use です／ます.
- Script: kanji and kana as in everyday business writing, NFC. Katakana loanwords keep the final
  long mark (`コンピューター`, `ユーザー`, `フォルダー`, `カテゴリー`). Latin letters and digits are
  always half-width; never full-width `ＡＢＣ` or `１２３`.
- Spaces: a half-width space between Japanese and a word in Latin letters, on both sides
  (`Clafina で`, `Clafina が選ばれる理由`, `AI アシスタント`, `API キー`, `3PL 倉庫`, `全員の 1on1 と`).
  The check needs this: `Clafina` glued to kana counts as dropped. No space next to full-width
  punctuation (`「Clafina」`, `顧客・CRM`, `（PAYE）`), and no space between digits and Japanese
  (`30日`, `1行ずつ`, `2026年11月6日`). No spaces anywhere else in Japanese text.
- Punctuation full-width: `、` `。` `：` `（）` `「」` (nested `『』`), `・` between paired nouns
  in titles and labels (`財務・会計`, `在庫・倉庫`, `採用・退職`); `と` joins them in prose. A
  question in a heading ends in `？`, in prose in `か。`. No `!`. Keep the `›` separators of menu
  paths, with a space either side.
- Figures in prose as English: `12,400.50`, `7.5%` (no space before `%`). Naira copied byte for
  byte (`₦235,125`).
- Dates in prose: `2026年11月6日`; months and weekdays have no names, so nothing to capitalise. Short
  dates in screens: `10月17日` (`17 Oct`), and `10/17` only where a column is too narrow. Weekday in
  brackets when the English has one: `11月6日（金）`. Clock times and `2026-11-05` stay as they are.
- Clafina is always written `Clafina` in Latin letters, never in katakana. Japanese has no gender or
  article; particles follow after a space (`Clafina の`, `Clafina では`, `Clafina への移行`). The
  same holds for `Meet`, `Capture`, `Storefront Studio`, `Studio` and `Drive`.
- Loanwords. Accounting keeps its kanji terms (`請求書`, `見積`, `仕訳`, `勘定科目表`, `元帳`,
  `減価償却`, `買掛金`, `売掛金`, `試算表`); software and marketing concepts take the katakana that
  Japanese SaaS uses (`ダッシュボード`, `ワークスペース`, `テンプレート`, `パイプライン`,
  `サブスクリプション`). Use `メール` (never `Eメール` or `電子メール`), `アプリ`, `スマホ`
  (`スマホアプリ`), `パソコン`, `ログイン`, `1on1`. `POS` and `VAT` stay in Latin letters.
- `Product` in the site navigation is the software, `製品`; goods a business sells are `商品`;
  goods a factory makes are `製品` (the warning there may be ignored).
- `void` is `無効` (`無効にする`, `無効化`), as Stripe's Japanese pages do; `cancel` is `キャンセル`.
  Keep them apart: a draft, order or booking is キャンセル; a posted document is 無効.
- `receipt` is `領収書` for the paper or PDF; a till slip may be `レシート`. Money received is
  `入金` (`Sales › Receipts` is `入金`, `Get paid` is `入金管理`); the warning there may be ignored.
- `account`: a user account is `アカウント`, a bank or wallet account `口座`, an account in the
  books `勘定科目` or `勘定`. The approved word covers the first only; ignore the warning elsewhere.
- `partner`: the partner programme is `パートナー`; a business you trade with on the network is
  `取引パートナー`; suppliers are `仕入先`, customers `顧客`.
- `booking` and `appointment` are both `予約`; in Support, a sales visit or call is `アポイント`.
  `waiting list` is `キャンセル待ち`; `no-show` is `無断キャンセル`.
- Words that need care: `the books` is `帳簿` or `会計`, never a literal `本`; `place` (where stock
  or an asset is kept) is `場所`, and a shop or office `拠点`; `order` alone may be `注文`,
  `受注` (sales order) or `発注` (purchase order); `tip` the money is `チップ`, the advice `ヒント`;
  `course` in a restaurant is `コース料理` / `品`, a training course `講座`; `lot` is `ロット`;
  `deal with` is `対応する`, only the CRM deal is `商談`; `owner` of the business is `経営者` or
  `オーナー`, of a record `所有者`, the Owner role `オーナー`; `staff` `スタッフ`, an employee
  `従業員`, a team member `メンバー` (not `会員`, which is a gym or loyalty member).
- Do not claim Japanese compliance: never write `インボイス制度`, `適格請求書` or `電子帳簿保存法`
  where the English does not name them. `請求書` is the plain invoice.

## Russian

- Standard Russian for business owners and staff in Russia and the Russian-speaking countries
  (Kazakhstan, Belarus, Kyrgyzstan, Uzbekistan and the rest). Write the neutral business Russian of
  a good software site; avoid words that only one country uses, and Moscow office slang
  (`дебиторка`, `кредиторка`, `зарплатник`) outside search words.
- Address the reader as `вы`, always in lower case (`вы`, `ваш`, `вам`), never `Вы`. No `ты`.
- Use the imperative with `вы` for actions (`Отправьте коммерческое предложение`, `Сверьте учет с
  банком`), the infinitive on buttons and on the site's calls to action (`Отправить`, `Начать
  бесплатно`, `Записаться на демо`, `Сравнить тарифы`, `Скачать приложения`, `Стать партнером`,
  `Войти`). Navigation and interface controls take the infinitive too: `Открыть меню`, `Закрыть
  меню`, `Перейти к содержимому`, `Перейти на главную`.
- Cyrillic, Unicode NFC. Write `е` for `ё` (`счет`, `учет`, `отчет`, `ждет`, `партнер`), as most
  Russian business sites do and as users type in search; write `ё` only where a word would be
  misread without it: `всё` (everything) against `все` (everyone). The approved words in `terms`
  are spelt with `е`, so a word written with `ё` is not found by the check.
- Quotation marks «ёлочки»; a quotation inside a quotation takes „лапки“. No space inside the
  marks.
- Dash: an em dash with spaces ` — ` between parts of a sentence; a hyphen with no spaces in
  compounds (`интернет-магазин`, `ИИ-ассистент`, `Z-отчет`); an en dash with no spaces in ranges
  (`9–18`, `2025–2026`). No exclamation marks.
- Figures in prose: `12 400,50`, with a no-break space (U+00A0) between thousands and a comma for
  decimals; four-digit numbers may stay unbroken (`2400`). Percentages take U+00A0 before the sign:
  `7,5 %`. Naira amounts are copied byte for byte (`₦235,125`), as the brief requires.
- Literal dates: `6 ноября 2026 г.`, with the month in the genitive and a small letter; in running
  prose `6 ноября 2026 года` is also right. Months: января, февраля, марта, апреля, мая, июня,
  июля, августа, сентября, октября, ноября, декабря. Short dates in screens: `17 окт.` (янв.,
  февр., мар., апр., мая, июн., июл., авг., сент., окт., нояб., дек.). Day names take a small
  letter (`понедельник`). Clock times stay `03:00`.
- Clafina is written in Latin letters, never transliterated (`Клафина`) and never declined: no
  endings, apostrophes or hyphens attached to it (`Clafina`, not `Clafin'ы`, `Clafina-й`). It
  stands after a preposition as it is (`в Clafina`, `с Clafina`, `переход на Clafina`), or after a
  noun that takes the case for it (`в системе Clafina`, `пользователи сервиса Clafina`). Where a
  word must agree with it, Clafina is masculine, like `сервис`: `Clafina готов`, `Clafina сам
  посчитает`; better still, phrase so that nothing agrees with it. Storefront Studio, Meet and
  Capture are treated the same way (`в Meet`, `модуль Capture`).
- Tokens cannot take Russian case endings: a name token (`⟦n:hotel⟧`) is an English name in Latin
  letters, and an amount token (`⟦m:…⟧`) is a figure with its currency. Phrase every sentence so the
  token stands in the nominative or after a noun that carries the case: `в отеле ⟦n:hotel⟧`, `для
  клиента ⟦n:customer⟧`, `гость ⟦n:guest⟧ заезжает`, `на сумму ⟦m:story.amount⟧`, `по ставке
  ⟦t:rate⟧`. Never write a case ending or a numeral-governed noun straight after a token
  (`⟦m:…⟧ рублей` is wrong; the token already holds the currency). `{name}`, `{places}` and the
  other use-case arguments follow the same rule.
- English loans for software and finance: use the loan where Russian business software and its
  users do, spelt as the dictionaries spell it: `дашборд`, `чек-лист`, `онлайн`, `офлайн` (one ф),
  `интернет-магазин`, `email` only in search words (prose says `электронная почта` or `почта`),
  `ресепшен`, `грейд`, `тикет` only in search words, `маркетплейс`, `чарджбэк`, `гудвил`. Keep
  acronyms Latin where Russians write them so: CRM, API, POS, SLA, QR-код, 3PL, DNS, OTA. VAT is
  always `НДС`, AI is `ИИ` (`ИИ-ассистент`).
- Use the established Russian accounting and trade words, the ones 1С and МойСклад users know:
  `проводка` (journal entry), `проведение` (posting), `план счетов`, `оборотно-сальдовая
  ведомость` (trial balance), `акт сверки` (supplier or partner statement of what is owed),
  `невыясненные поступления` (money to identify), `взаимозачет` (netting), `выбытие` (disposal),
  `заказ клиента` and `заказ поставщику`, `поступление товаров`, `перемещение` (stock transfer),
  `инвентаризация` (stock count), `шахматка` (room rack), `стоп-лист` (sold out), `техкарта`
  (recipe card), `модификаторы` (dish options).
- Section and module labels are nouns in the plural, not verbs: Sell `Продажи`, Buy `Закупки`
  (its Procurement module is `Снабжение`), Money `Финансы`, People `Персонал`, Pay `Платежи`, Get
  paid `Поступления`, Home `Главная`, Your account `Ваш аккаунт`. The Sales module under Sell is
  `Документы продаж`, so the path never reads `Продажи › Продажи`.
- Words that need care:
  - **invoice** is `счет` (`выставить счет`), never `счет-фактура`: that is the Russian VAT
    document, and claiming Clafina issues one is a compliance claim the site does not make. A bank
    or ledger account is also `счет`; a user account is `аккаунт`.
  - **quotation, quote** is `коммерческое предложение` (`КП` only in search words); **request for
    quote** is `запрос цен`.
  - **cancel and void**: `отменить` (not yet posted) against `аннулировать` (posted, kept on record
    with its reason). **Refund** is `возврат средств`; **return** of goods is `возврат`.
  - **receipt**: a till or purchase receipt is `чек`; money received from a customer is `оплата`
    (`Оплаты от клиентов`) or `поступление`, never `чек`.
  - **trading network** is `деловая сеть`: `торговая сеть` means a retail chain in Russian.
  - **stock**: `запасы` in general, `остатки` for quantities on hand, `склад` for the place.
  - **transfer**: goods and assets `перемещение`, money `перевод`.
  - **owner**: the person who owns the business is `владелец`; the owner of a record or a property
    is `ответственный` or `собственник` as the sentence needs.
  - **course** (training) and **exchange rate** are both `курс`; write `курс валют` for the rate.
  - **pay-as-you-earn** is `налог, удерживаемый из зарплаты`; Russian `НДФЛ` names the Russian tax
    only, so do not use it for Nigeria or Kenya.
  - **the books** is `учет` (`ваш учет`, `данные учета`), never a literal `книги`; `книги учета`
    only where the English means separate ledgers.

## Amharic

- Standard Amharic (አማርኛ) in Ge'ez script, for business owners and staff across Ethiopia. Write
  as the Addis Ababa business press and banks write: plain, modern and polite.
- Address the reader politely with `እርስዎ`. Possessives take `-ዎ` (`ንግድዎ`, `ሂሳብዎ`), and verbs
  take the polite plural form (`ይላኩ`, `ይምረጡ`). Never the familiar `አንተ`/`አንቺ` forms (`ላክ`,
  `ላኪ`), and never the plural `እናንተ` unless the English speaks to two parties at once.
- Every action addressed to the reader is the polite imperative: instructions (`ደረሰኙን ይላኩ`),
  buttons (`ይላኩ`, `ያስቀምጡ`, `ይሰርዙ`), the site's calls to action (`በነፃ ይጀምሩ`, `ማሳያ ይያዙ`,
  `የሽያጭ ቡድኑን ያነጋግሩ`, `መተግበሪያዎቹን ያውርዱ`, `አጋር ይሁኑ`, `ታሪኩን ያንብቡ`) and navigation
  controls (`ምናሌውን ይክፈቱ`, `ምናሌውን ይዝጉ`, `ወደ ይዘቱ ይለፉ`, `ወደ መነሻ ገጽ ይሂዱ`). Sign in is
  `ይግቡ`. Titles, headings, menu and page names are nouns or verbal nouns (`ሽያጭ`, `ማስታረቅ`,
  `ደመወዝ መክፈል`), never an imperative, even where the English page title is one (`Ask for help` →
  `እገዛ መጠየቅ`, `Run payroll` → `ደመወዝ መክፈል`).
- Section names: Home `መነሻ`, Sell `መሸጥ`, Buy `መግዛት`, Money `ገንዘብ`, People `ሠራተኞች`, Pay
  `መክፈል`, Get paid `ክፍያ መቀበል`, Business `ንግድ`, Overview `አጠቃላይ እይታ`, Your account `የእርስዎ
  መለያ`, Help `እገዛ`, Support `ድጋፍ`, Mail `የኢሜይል ሳጥን`. Sell is a verb so that `መሸጥ › ሽያጭ`
  never reads `ሽያጭ › ሽያጭ`.
- Orthography: Unicode NFC (Ethiopic syllables are single code points). Where Amharic has two or
  three letters for one sound, use the common modern spelling and keep it everywhere: `ሂሳብ`,
  `ኃላፊ`, `ፀ`/`ጸ` as in `ነፃ`, `ማጽደቅ`; the root ሠራ (work) keeps `ሠ`: `ሥራ`, `ሠራተኛ`, `ይሠራል`,
  `ሥርዓት`. `ዕ` in `ዕቅድ`, `ዕቃ`, `ዕዳ`, `ዕድል`; `ትዕዛዝ`, `መርሐ ግብር`, `ምዕራፍ`.
- Punctuation: `።` ends a sentence, with no space before it; `፣` is the comma, `፤` the semicolon, `፦`
  introduces a list or an explanation (the English colon). Questions end with `?`, as the Ethiopian
  press writes them; `፧` is archaic. No `፡` word separators. Titles, labels and buttons take no
  full stop.
- Quotation marks `« »`, with no space inside: `«ይላኩ»`.
- Figures in prose as English writes them, with Western digits: `12,400.50`, `7.5%` (no space
  before `%`). Never Ge'ez numerals (`፲፪`). Naira figures are copied byte for byte. A prefix may sit
  on a figure as Amharic writes it: `በ30 ቀን`.
- Dates are Gregorian, as the English gives them, never converted to the Ethiopian calendar. Day,
  month name, year in the English order: `6 November 2026` → `6 ኖቬምበር 2026`. Months: ጃንዩወሪ,
  ፌብሩወሪ, ማርች, ኤፕሪል, ሜይ, ጁን, ጁላይ, ኦገስት, ሴፕቴምበር, ኦክቶበር, ኖቬምበር, ዲሴምበር. Short dates in
  screens: `17 Oct` → `17 ኦክቶ` (ጃንዩ, ፌብሩ, ማርች, ኤፕሪ, ሜይ, ጁን, ጁላይ, ኦገስ, ሴፕቴ, ኦክቶ, ኖቬም, ዲሴም).
  Clock times and `2026-11-05` dates stay as they are.
- Clafina and every other name in Latin script (Storefront Studio, Meet, Capture, Drive, API, AI,
  QR, CV) take no Ge'ez affix written onto them: a prefix stands apart with a space (`የ Clafina`,
  `በ Clafina ውስጥ`, `ከ Clafina ጋር`, `ለ Clafina`, `የ API`), and a suffix is never attached
  (`Clafinaን`, `Driveዎች` are wrong); add a noun instead (`የ Drive ማከማቻዎች`). The check counts
  `Clafina` only as a separate word, so `የClafina` fails it. Treat Clafina as masculine where a verb
  must agree: `Clafina ዝግጁ ነው`, `Clafina ከመስመር ውጭ ይሠራል`. The same rule holds for name tokens:
  `በ ⟦n:hotel⟧`, never `በ⟦n:hotel⟧`.
- Loanwords: Ethiopian business Amharic uses English loans for many software and finance words, and
  the site uses them where they are the everyday word, in one fixed spelling: `ኢንቮይስ` (invoice),
  `ፕሮፎርማ`, `ሪፖርት`, `ዳሽቦርድ`, `ኢሜይል`, `ኮምፒውተር`, `ፕሮጀክት`, `ካርድ`, `ሊንክ`, `ዋሌት`, `ኦንላይን
  ሱቅ`, `ቼክ ኢን`/`ቼክ አውት`, `ቲፕ`, `ብራንድ`, `ኮርስ`, `ዊዝሆልዲንግ ታክስ`, `ቻርጅባክ`. Acronyms stay in
  Latin capitals: API, AI, CRM, POS, QR, ZIP, USDT. Everything else uses the Amharic word: `ደረሰኝ`
  (receipt), `ደንበኛ`, `አቅራቢ`, `ክምችት`, `መጋዘን`, `ሂሳብ`, `ታክስ`, `ተ.እ.ታ` (VAT), `ክፍያ`, `ወጪ`,
  `በጀት`, `መተግበሪያ` (app).
- Approved terms are stems where Ge'ez inflection changes the last syllable (`ኢንቮይስ` → `ኢንቮይሶች`,
  `ደንበኛ` → `ደንበኞች`); each entry gives the word first and then the stem the check looks for
  (`ኢንቮይስ|ኢንቮይ`). Write the word; the stem is for the check.
- Plurals: Amharic often leaves a noun singular where English counts (`ቲፕ`, `ሎት`); in titles use
  the plural only where a list of things is meant (`ኢንቮይሶች`, `ደንበኞች`).
- Words that need care:
  - **invoice and receipt**: `ኢንቮይስ` is the invoice, `ደረሰኝ` the receipt for money received.
    Never call an invoice `ደረሰኝ`, and never claim Clafina issues the tax authority's fiscal receipt.
  - **account**: a ledger or bank account is `ሂሳብ`; a user's sign-in account is `መለያ` (`የእርስዎ
    መለያ`). `ሂሳብ መክፈል` is to pay a bill.
  - **cancel and void**: `መሰረዝ` (cancel, a draft or booking simply stops) against `ውድቅ ማድረግ`
    (void, a posted document stays on record). Rejecting an approval is `አለመቀበል`, not `ውድቅ`.
  - **ብር** means both silver and the Ethiopian birr; tier names such as Silver and Gold are written
    `ሲልቨር`, `ጎልድ`.
  - **ፈቃድ** is leave (time off); a permission is `መብት`; consent is `ፈቃድ` only in privacy text.
  - **property**: one building or unit is `ይዞታ`; the sector and the Property industry and help
    module are `ሪል እስቴት`. The warning `has "property" but not "ይዞታ"` may be ignored there.
  - **class**: a lesson is `ክፍለ ጊዜ`; a category (stock class, asset class) is `መደብ`. `ክፍል` is a
    room, a department (`የሥራ ክፍል`) or a part, never a lesson.
  - **industry**: `ዘርፍ`, never `ዘር` (seed). **stock**: `ክምችት`; the verb is `ማከማቸት`.
  - **till** is `ካዝና`; a safe is `ሴፍ`, so a safe drop is `ወደ ሴፍ ማስገባት`.
  - **tax**: VAT and other taxes are `ታክስ`; income tax and pay-as-you-earn are `የገቢ ግብር`.

## Twi

- Asante Twi in the standard Akan orthography, for business owners and staff in Ghana. Use the
  Asante forms throughout, not the Akuapem ones: `adeɛ`, `deɛ`, `ɛberɛ`, `sɛdeɛ`, `nhwɛsoɔ`,
  `beaeɛ`, `foforɔ` (not `ade`, `de`, `bere`, `sɛde`, `nhwɛso`, `beae`, `foforo`).
- Address the reader as `wo` (one person) and `wo` possessives (`wo adwuma`, `wo akawnt`), written
  in full, never elided (`wo adwuma`, not `w'adwuma`). Twi has no polite pronoun: politeness comes
  from plain, calm wording, not from `mo` (which is plural) or from adding `mesrɛ wo` to every
  instruction. "Your business" is `wo adwuma`.
- Actions, buttons and the site's calls to action all take the bare imperative, the way Twi gives
  an instruction: `Soma invoice no`, `Fi ase kwa`, `Hyɛ demo ɛda`, `Toto plans ho`, `Twe apps no`,
  `Bɛyɛ yɛn hokafoɔ`. Sign in is `Wura mu`. Navigation and interface controls take the imperative
  too, short: `Bue menu`, `To menu mu`, `Kɔ nsɛm no so`, `Kɔ fie krataafa no so`.
- Letters: `ɛ Ɛ ɔ Ɔ` are required, never `e`/`o` or `3`/`)` substitutes. No tone marks. Text is NFC.
  A sentence that starts with ɛ or ɔ takes the capital `Ɛ`/`Ɔ` (`Ɛyɛ adwuma…`, `Ɔman`).
- Quotation marks “ ”, as in English. English punctuation and spacing; no exclamation marks.
- Figures in prose as the English writes them: `12,400.50`, `7.5%`. Naira figures are copied byte
  for byte. Write the figure before the noun it counts in labels and lists only when the English
  does; in sentences Twi puts it after the noun (`nna 30`, `ɛda 30`).
- Literal dates keep the English month names, day first, as Ghanaian business paperwork writes
  them: `6 November 2026`; short dates in screens stay `17 Oct`. The Akan month names (Ɔpɛpɔn,
  Ɔgyefuo, Ɔbɛnem, Oforisuo, Kotonimma, Ayɛwohomumu, Kutawonsa, Ɔsanaa, Ɛbɔ, Ahinime, Obubuo,
  Ɔpɛnimma) are not used: many readers do not use them for business dates.
- Clafina is a name: it takes no article `no` and no affix, and is referred to with `ɛ-`
  (`Clafina ayɛ krado`, `ɛboa wo`). Place it with a separate word: `wɔ Clafina mu` (in Clafina),
  `ɛnam Clafina so` (with/through Clafina), `ba Clafina so` (switch to Clafina). Never write
  `Clafina no` or attach a prefix.
- Loanwords. Ghanaian business Twi borrows the English word for most documents and software
  objects, and the site does the same: `invoice`, `receipt`, `quotation`, `sales order`,
  `purchase order`, `stock`, `VAT`, `app`, `email`, `dashboard`, `budget`, `ledger`, `statement`.
  Write them in English spelling, lower case inside a sentence, with Twi determiners after them
  (`invoice no`, `stock a wowɔ`); the English plural `-s` is allowed (`Invoices`, `Receipts`), as
  people say it. Words with a settled Twi spelling use it: `akawnt` (account), `kalenda`,
  `kɔmputa`, `intanɛt`, `fon`, `tikiti`, `drɔbani`/`drɔbafoɔ`, `sotɔɔ` (shop).
- Use Twi wherever the everyday word is Twi: `sika` (money), `towtua` (tax), `akatua` (pay),
  `adetɔn` (sale), `adetɔfoɔ`/`ɔdetɔfoɔ` (customers/customer), `agyapadeɛ` (asset),
  `akontaabu` (accounting, the books), `amanneɛbɔ` (report), `mpene` (approval), `nkrataa`
  (documents), `sika kotokuo` (wallet), `sika adaka` (till), `ahomegyeɛ` (time off).
- Plurals: Twi marks plural with prefixes (`krataa` → `nkrataa`, `ɔdetɔfoɔ` → `adetɔfoɔ`,
  `adwuma` → `nnwuma`). Use the plural the sentence needs; a term check that misses the singular
  form inside the plural may be ignored.
- Three places kept apart: Settings (the configuration area) is the loan `Settings`
  (`Akawnt settings`, `Krataa settings`); Setup and Set up (getting started) are `Ahyɛaseɛ`;
  Planning (budgets, forecasts, production plans) is `Nhyehyɛeɛ`. Rules are `mmara`; requests `abisadeɛ` after the noun
  (`ahomegyeɛ abisadeɛ`, `quotation abisadeɛ`). "My …" in the app's own menu is `Me …`
  (`Me kalenda`), "Your …" is `Wo …`.
- Words that need care: `mmoa` is both help and animals: help is `Mmoa`, farm animals
  `mmoa a wɔyɛn`. `ka` is a debt or a cost; a bill to pay is `ka krataa`, money owed to you
  `ka a wɔde wo`, by you `ka a wode`. `kwa` means free of charge (`Fi ase kwa`) but also "for
  nothing": never use it where it could read as "useless". Cancel is `twa mu`; void stays `void`
  (posted documents), so the two never meet. `Dwumadie` is an event; a role is `dibea`.
- Never `Commerce`. "Business" is `adwuma`; a company `adwumakuo`; the organisation (the account
  in Clafina) `ahyehyɛdeɛ`.

## Zulu

- Standard isiZulu as written in South Africa, for business owners and staff from KwaZulu-Natal to
  Gauteng. Plain, modern written Zulu, the register of a bank or a government notice in Zulu, not
  the deep vocabulary of praise poetry and not township slang.
- Address the reader as `wena`, in the singular, as Zulu software and banking apps do: `Thumela
  ikhotheshini`, `ibhizinisi lakho`, `okulindele wena`. Do not mix in the plural `nina` / `-enu`
  (it reads as a speech to a crowd), except where the English itself speaks to a group (`nozakwenu`,
  "your colleagues", is the normal word and stays).
- Instructions use the imperative of the verb (`Khetha`, `Vula`, `Bala lokho okusesheluftini bese
  ulungisa amabhuku`); a second instruction in the same sentence takes the subjunctive (`bese
  ulungisa`, `futhi uvume`). Buttons, the site's calls to action and navigation controls take the
  same bare imperative, with no `ngicela` or `sicela`: `Ngena` (sign in), `Qala mahhala`, `Bhukha
  idemo`, `Landa ama-app`, `Qhathanisa izinhlelo`, `Iba ngumlingani`, `Vula imenyu`, `Vala imenyu`,
  `Yeqela kokuqukethwe`, `Iya ekhasini lasekhaya`. Titles and page names that are things, not
  actions, are nouns (`Ama-invoyisi`, `Ukuthengisa`, `Ikhefu`).
- Orthography: the standard Zulu alphabet, no diacritics and no tone marks. Text is NFC. Write each
  word conjunctively as the standard does (`ngebhizinisi`, `kumakhasimende`, `esitokweni`), never
  `nge bhizinisi`.
- Prefixes on Clafina, on other names and on tokens: a noun prefix or a particle that attaches to a
  name written in English, a code or a token is joined with a hyphen, and the name keeps its capital
  and its spelling: `i-Clafina`, `ku-Clafina`, `nge-Clafina`, `ne-Clafina`, `ye-Clafina`,
  `i-API`, `ne-CRM`, `i-HR`, `ama-app`, `i-Storefront Studio`, `ku-⟦n:hotel⟧`, `e-⟦n:city⟧`,
  `ka-⟦n:owner⟧`. Never fuse the prefix into the name (`kuClafina`, `iClafina`): the check counts the
  name as a whole word, and a fused prefix also breaks a name token.
- Clafina in grammar: a noun of class 9 (like `i-app`, `inkundla`), so its concords are `i-` / `yi-`
  / `-yo`: `I-Clafina iyasebenza`, `Kungani i-Clafina`, `I-Clafina kwezinye izindawo`. Possessive
  "of Clafina" is `ye-Clafina`; "in Clafina" is `ku-Clafina`; "with Clafina" is `nge-Clafina`
  (instrument) or `ne-Clafina` (together with). Do not decline the name itself.
- Before a person's name token use `ku-` for "to/at" and `ka-` for "of" (`ikhadi lika-⟦n:guest⟧`);
  before a place token use `e-` (`e-⟦n:city⟧`). The token is never changed, only the prefix before it.
- English loanwords: business Zulu takes many everyday words from English, and those loans are the
  approved words, written in Zulu spelling with the noun prefix: `i-invoyisi` (ama-invoyisi),
  `ikhotheshini`, `irisidi`, `i-akhawunti`, `ibhange`, `ikhasimende`, `isitoko`, `idokhumenti`,
  `ideshibhodi`, `iphrojekthi`, `ikhalenda`, `i-imeyili`, `i-app`, `iwaranti`, `ilothi`, `ileja`,
  `ithili` (till), `iveni`. Use a vowel-initial loan with a hyphen (`i-invoyisi`, `i-oda`,
  `i-asethi`); a consonant-initial loan joins its prefix (`ikhasimende`). Keep an established Zulu
  word where business people use it: `intela` (tax), `inkokhelo` (payment), `isaphulelo`
  (discount), `umphakeli` (supplier), `izindleko` (expenses), `isabelomali` (budget), `amaholo`
  (payroll), `ikhefu` (time off), `umkhiqizo` (product), `ukukhiqiza` (manufacturing).
  Acronyms stay in capitals with a hyphenated prefix: `i-VAT`, `i-PAYE`, `i-CV`, `ikhodi ye-QR`.
- Names of products and brands that the English keeps (Clafina, Storefront Studio, Meet, Capture,
  Drive, Studio, App Store, Google Play, WhatsApp) stay in English; only the prefix is added.
- Quotation marks “ ” (English style) and the English punctuation marks; no space before `:` `;`
  `?` `%`. No exclamation marks.
- Figures in prose as the English writes them: `12,400.50`, `7.5%`. South African school usage puts a
  comma for decimals, but the site follows the plan's rule for Zulu. Naira figures are copied byte
  for byte. A number agreeing with a noun takes the hyphenated prefix: `izinsuku ezingu-30`,
  `amahora angu-8`.
- Literal dates: day, month, year, with the English-derived month names, which South African Zulu
  business writing uses: `6 Novemba 2026`. Months: Januwari, Februwari, Mashi, Ephreli, Meyi,
  Juni, Julayi, Agasti, Septemba, Okthoba, Novemba, Disemba. Month names keep a capital (they are
  names) and take a lower-case prefix in a sentence: `ngoNovemba`, `kuze kube nguDisemba`. Short
  dates in screens: `17 Okt`, `3 Feb`, `9 Dis` (first three letters, no point). Days: uMsombuluko,
  uLwesibili, uLwesithathu, uLwesine, uLwesihlanu, uMgqibelo, iSonto.
- Sentence case: only the first word of a title, heading or label takes a capital, and in Zulu that
  is the capital on the prefix: `Ama-invoyisi aphindaphindwayo`, `Izitatimende zabaphakeli`. A
  country or month inside a sentence keeps its capital after the prefix (`eNigeria`,
  `aseKenya`); at the start of a label write `I-Nigeria`.
- The approved words in `terms.zu` are stems without the noun prefix (`invoyisi`, `khasimende`,
  `celo sekhotheshini`), so that they match singular, plural and locative forms. Zulu changes the
  possessive concord with number (`i-oda lokuthengisa` → `ama-oda okuthengisa`, `isicelo sekhefu`
  → `izicelo zekhefu`), so two-word terms list their plural forms after `|`
  (`oda lokuthengisa|oda okuthengisa|…`); the first form is the glossary word. A warning that
  remains comes from a plural possessor (`amarekhodi amaklayenti`) or a locative and may be
  ignored when the Zulu is right; a warning on a plain singular is a real miss.
- Words that need care:
  - **void** is `chitha` (`okuchithiwe`), kept apart from **cancel**, `khansela`. Never use
    `khansela` for a posted document.
  - **operations** is `ukusebenza` (the section); **performance** of staff is `ukusebenza kahle`;
    **tasks** and **jobs** are `imisebenzi`, except Jobs in the directory, which is `izikhundla`
    (positions).
  - **groups** are `amaqembu`, **teams** are `amathimba`; do not swap them.
  - **people**: the section is `Abantu`; staff are `abasebenzi`; the People page under People and
    access is `Abasebenzisi` (users). `umsebenzi` is "work", `isisebenzi` "a worker".
  - **tenant** is `umqashi`, which also means employer: write `umqashi wendlu` or `abaqashi` in
    property text where an employer could be meant. The **landlord** is `umnikazi wendawo`.
  - **Help** is `Usizo`; the customer **Support** module is `Usekelo`, so that the two never collide.
  - **payables** are `izikweletu` (debts owed to suppliers); **receivables** are `okumele kuqoqwe`;
    **loans** are `izimalimboleko`.
  - **the books** are `amabhuku` (`ukugcina amabhuku` is the Zulu for bookkeeping, so the literal
    word is right here, unlike French *livres*); **accounting** is `ubalimali`, an accountant
    `umbalimali`.
  - **place** (where stock is kept) is `indawo`; Locations in settings is `Izindawo zebhizinisi`
    so that it is not the same label as Places.
  - **guest** is `isivakashi` in hotels and restaurants; **client** is `iklayenti` (clinics,
    salons), **customer** `ikhasimende`.
  - **stock** is `isitoko`; the Stock group inside Inventory is `Impahla esitokweni` so that the
    path does not read `Isitoko › Isitoko`.
  - **Global** in the country switcher is `Emhlabeni jikelele`.

## Igbo

- Standard Igbo (Igbo Izugbe), for business owners and staff in south-east Nigeria and Igbo speakers
  elsewhere. Write the plain Igbo a trader in Onitsha, Aba or Enugu reads without effort, not a
  dialect (no Onitsha-only or Owerri-only words) and not a coinage only a linguist would know.
- Address the reader as `gị` / `ị` (singular, the usual form in Igbo for one reader; it is not
  rude). Never `unu` for one reader. Politeness comes from plain, calm wording, not from the pronoun;
  do not add `biko` to instructions.
- Instructions use the imperative (`Zipu nkọwa ọnụahịa ahụ`, `Lelee ndekọ`). Igbo has no
  infinitive used as a label, so buttons, the site's calls to action and navigation controls take
  the imperative too: `Malite n'efu`, `Debe oge ngosi`, `Budata ngwa`, `Bụrụ onye mmekọ`,
  `Tụlee atụmatụ`, `Kpọtụrụ ndị ire ahịa`, `Banye` (sign in); `Mepee menu`, `Mechie menu`,
  `Gaa na ọdịnaya`. Section names in the app may be a verb (`Ree`, `Zụta`, `Kwụọ ụgwọ`,
  `Nata ụgwọ`) or a noun phrase (`Ego`, `Ndị ọrụ`, `Nhazi ọrụ`).
- Ọnwụ orthography: the dotted vowels ị ọ ụ and ṅ, always written, as single precomposed letters
  (NFC: U+1ECB, U+1ECD, U+1EE5, U+1E45; capitals Ị Ọ Ụ). Never `i.` or `o.` or an apostrophe for the
  dot. Tone marks only where two words would otherwise be read alike: `ìgwè` (group, batch) against
  `igwe` (machine), `òkè` (share) against `oke` (limit, boundary), `àgwà` (behaviour) against `agwa`
  (beans).
- Elision: `na` becomes `n'` only before a vowel (`n'ụlọ ahịa`, `n'akwụkwọ ụgwọ`, `n'ịntanetị`);
  before a consonant it stays `na` (`na ndekọ`, `na ngalaba`). Use the straight apostrophe `'`.
- Quotation marks “ ”, as English. Ordinary punctuation as English; no exclamation marks.
- Figures in prose as the English writes them: `12,400.50`, `7.5%`. Naira is copied byte for byte
  (`₦235,125`). Counts follow the noun (`ụbọchị 30`, `ugboro abụọ`); write figures, not number words,
  wherever the English has a figure.
- Literal dates: day, month, year, with the month as a capitalised loan: `6 Novemba 2026`. Months:
  Jenụwarị, Febrụwarị, Maachị, Eprel, Mee, Jun, Julaị, Ọgọọst, Septemba, Ọktoba, Novemba, Disemba.
  Short dates in screens: `17 Ọkt`, with Jen, Feb, Maa, Epr, Mee, Jun, Jul, Ọgọ, Sep, Ọkt, Nov, Dis.
  Days of the week if needed: Mọnde, Tiuzdee, Wenezdee, Tọọzdee, Fraịdee, Satọdee, Sọnde.
- Clafina is a name: no gender, no article, nothing attaches to it. It follows the Igbo noun it
  qualifies (`akaụntụ Clafina gị`, `ngwa Clafina`) and takes `na` before it, never `n'`
  (`na Clafina`, `n'ime Clafina`, `site na Clafina`). The same holds for Meet, Capture, Studio and
  Drive (`Drive m`, `Drive a na-ekekọrịta`).
- People: Igbo marks the plural only with `onye` / `ndị` (`onye ahịa`, `ndị ahịa`). `terms` gives
  both forms of each person noun (`onye ahịa|ndị ahịa`, `onye na-eweta ngwaahịa|ndị na-eweta
  ngwaahịa`); write the one the sentence needs. In labels a generic singular reads naturally
  (`Akwụkwọ ụgwọ onye na-eweta ngwaahịa` for Supplier bills).
- Loanwords. Where Igbo has a settled everyday word, use it: `ụlọ akụ` (bank), `ego` (money),
  `ụtụ` (tax), `akwụkwọ ụgwọ` (invoice), `ngwaahịa` (product, goods), `ekwentị` (phone), `ngwa`
  (app), `asambodo` (certificate). Where business Igbo uses an English word, write it in Igbo
  spelling and keep that spelling everywhere: `akaụntụ`, `kọmputa`, `ịntanetị`, `faịlụ`, `kaadị`,
  `tiketi`, `klaasị`, `kalenda`, `netwọk`, `platfọm`, `ọda` (an order), `kọmịshọn`, `inshọransị`,
  `profaịlụ`, `paswọọdụ`. Acronyms and technical names stay as English writes them: `VAT`, `HR`,
  `CRM`, `API`, `AI`, `PAYE`, `CV`, `QR`, `ZIP`, `email`, `data`, `endpoint`, `webhooks`,
  `chargeback`, `proforma`, `franchise`, `stablecoin`.
- Stock and products: `ngwaahịa` is a product or goods; stock and inventory are `ngwaahịa n'aka`
  (goods on hand). Do not write `ngwaahịa` alone where the English means the quantity held.
- **the books**: `ndekọ ego` (the money records); never a literal `akwụkwọ` (book, paper).
- **cancel and void**: `kagbuo` (noun `nkagbu`) for something not yet posted; `mebie` (noun
  `mmebi`, adjective `e mebiri`) for a posted document that stays on record. `mebie` also means to
  damage; on asset pages `Mmebi` (Damage) is that sense, and the warning may be ignored.
- **akụkọ** is a report and also a story: industry stories are `akụkọ ụdị azụmahịa`, reports in the
  app `akụkọ`; the page makes the sense clear.
- **ahịa** is a market, trade and a sale; `ụlọ ahịa` is a shop, `ire ahịa` selling, `ịzụ ahịa`
  buying. A customer is `onye ahịa`, never `onye na-azụ` alone (that also means a trainer).
- **izu** is the four-day Igbo market week; a calendar week is `izu ụka`.
- **ọrụ** is work, a job and a service; a Clafina project is `ọrụ atụmatụ`, an employee
  `onye ọrụ`, field service `ọrụ mpụga`. Where `ọrụ` alone could mislead, add the noun.
- **phone**: a phone number is `nọmba ekwentị`; the phone app is `ngwa ekwentị`.
- **owner**: the owner of a business is `onye nwe azụmahịa`, of a property `onye nwe ụlọ`, of a record
  `onye nwe ndekọ`.
- **Global** (the country switcher): `Mba ụwa niile`.

## Hindi

- Standard Hindi (मानक हिंदी) in Devanagari, for business owners and staff in India and for the Indian
  community in East and South Africa, Nigeria and the Gulf. Write the plain Hindi of Indian business
  apps, banks and newspapers, not Sanskritised officialese (`प्रयोक्ता`, `संगणक`) and not Urdu-heavy
  Hindustani. Address the reader as `आप`, never `तुम` or `तू`.
- Actions take the polite imperative in `-ें`, the form of Indian apps and banks: `कोटेशन भेजें`,
  `खाता चुनें`. Use the same form on buttons, on the site's calls to action and on navigation controls:
  `मुफ़्त में शुरू करें`, `डेमो बुक करें`, `साइन इन करें`, `मेनू खोलें`, `मेनू बंद करें`,
  `सामग्री पर जाएँ`. Never the infinitive (`भेजना`) on a button, never the `-इए` form (`भेजिए`) in one
  place and `-ें` in another.
- Titles, headings and labels are short noun phrases: `स्टॉक और गोदाम`, `बिक्री के बाद`. Devanagari has
  no capitals, so sentence case concerns only Latin names and acronyms inside a title.
- The everyday Indian business word is often an English loan in Devanagari. Use it where Indian
  owners say it and Indian apps print it, and a Hindi word where that is what they say. Loans:
  `इनवॉइस`, `कोटेशन`, `स्टॉक`, `इन्वेंटरी`, `बिल`, `रिपोर्ट`, `डैशबोर्ड`, `ऐप`, `ईमेल`, `टैक्स`,
  `पेरोल`, `सैलरी स्लिप`, `लेजर`, `एसेट`, `प्रोडक्ट`, `सप्लायर`, `बैलेंस शीट`, `डिलीवरी`, `बुकिंग`.
  Hindi: `ग्राहक`, `भुगतान`, `बिक्री`, `खरीद`, `खाता`, `छूट`, `गोदाम`, `रसीद`, `कर्मचारी`, `वेतन`,
  `मिलान` (reconciliation), `मूल्यह्रास`, `लाभ-हानि`, `लेनदारी` / `देनदारी` (receivables / payables),
  `हिसाब-किताब` (the books). Take every term from `terms.hi`; do not swap a loan for a Hindi synonym
  or back in running text.
- Loanword spelling, fixed: `ऑ` for the English open o (`ऑर्डर`, `ऑनलाइन`, `कॉल`); nukta on `ज़` and
  `फ़` only (`दस्तावेज़`, `फ़ाइल`, `मुफ़्त`, `ज़रूरत`), never on `क ख ग` (`खरीद`, `खत्म`, `गलत`, not
  `ख़रीद`); anusvara in clusters (`संबंध`, `हिंदी`, `कंपनी`) and chandrabindu where the vowel alone is
  nasal (`जाएँ`, `कहानियाँ`, `पहुँच`). Plural `-एँ` with chandrabindu: `भाषाएँ`, `नीतियाँ`.
- Text is Unicode NFC. Type the nukta letters as the base letter plus U+093C (NFC keeps them so); never
  mix in look-alike Latin or Urdu characters.
- Acronyms and brand names stay in Latin capitals: API, AI, CRM, HR, VAT, PDF, QR, CV, OCR, WhatsApp
  only where a screen or brand needs Latin (search words may write `व्हाट्सऐप`). Store names `App Store`,
  `Google Play` stay Latin.
- Clafina stays in Latin letters, never transliterated (no `क्लाफ़िना`). Treat it as masculine, like
  `सॉफ़्टवेयर`: `Clafina तैयार है`, `Clafina हिसाब रखता है`. Postpositions are separate words after it,
  with a space: `Clafina में`, `Clafina से`, `Clafina के साथ`, `Clafina की रिपोर्ट`. Nothing in Devanagari
  attaches to the name. The same holds for Meet, Capture, Storefront Studio, and the module names
  Drive and Studio, which stay Latin.
- Full stop is the danda `।` (no space before it). Comma, colon, semicolon and question mark as in
  English, with no space before them: `क्या आपने भुगतान किया?`. Quotation marks “ ”. Never `!`.
- Figures in prose as English, `12,400.50` and `7.5%`, with Western digits; never lakh/crore grouping
  (`12,40,000`) and never Devanagari digits (`१२`). Naira amounts are copied byte for byte.
- Literal dates: day, month, year with no comma: `6 नवंबर 2026`. Months: जनवरी, फ़रवरी, मार्च,
  अप्रैल, मई, जून, जुलाई, अगस्त, सितंबर, अक्टूबर, नवंबर, दिसंबर. Days: सोमवार, मंगलवार, बुधवार,
  गुरुवार, शुक्रवार, शनिवार, रविवार. Short dates in screens use the CLDR abbreviations with `॰`:
  `17 अक्टू॰`, `3 जन॰`, `9 फ़र॰`, `1 सित॰`, `5 नव॰`, `2 दिस॰`; short months (`मार्च`, `मई`, `जून`) are
  written whole.
- Word order follows Hindi: postpositions after the noun, verb at the end. Do not keep English order
  for a label path (`Sell › Quotations` is `बेचें › कोटेशन`, a path of labels from the catalogue, not a
  sentence).
- Words that need care:
  - **cancel / void**: `रद्द करें` (not yet posted, it simply stops) and `निरस्त करें` (posted, stays on
    record with its reason). Never `रद्द` for a void.
  - **delivery note / waybill**: `डिलीवरी चालान` / `वे-बिल`. In India `ई-वे बिल` is a GST document;
    never write it.
  - **invoice**: `इनवॉइस`. Do not write `टैक्स इनवॉइस` or `GST इनवॉइस`: those are Indian tax documents
    and claim a compliance the site does not make. Likewise `VAT`, never `GST`, unless the English says GST.
  - **withholding tax**: `स्रोत पर कर कटौती`, not `TDS`, which is the Indian scheme by name.
  - **MRP** in Indian trade means maximum retail price; for material requirements planning write it out
    (`मटेरियल की ज़रूरत`) except in search words.
  - **account**: a ledger or bank account is `खाता`; the user's sign-in account (`आपका खाता`) shares the
    word. A social media account is `खाता` too.
  - **business**: `कारोबार` in prose (`आपका कारोबार`), `बिज़नेस` in labels and fixed names (`बिज़नेस ईमेल`,
    `बिज़नेस विवरण`).
  - **people**: the HR section is `कर्मचारी`; the users of the app are `उपयोगकर्ता`; people in general `लोग`.
  - **place** (where stock or an asset is kept): `स्थान`; the Locations page (shops, warehouses, offices)
    is `लोकेशन`.
  - **comp** (restaurant): `कॉम्प्लिमेंटरी`; **covers**: `कवर`; **course** (dish): `कोर्स` only as a meal
    course, `डिश` when it means a dish; a training course is also `कोर्स`, so name the sense if a sentence
    could read both ways.
  - **lot / batch**: `लॉट` for a lot of stock with one expiry, `बैच` for a farm batch or a payment batch.
  - **Global** in the country switcher: `अंतरराष्ट्रीय`.
  - Plan names Growth, Business, Enterprise stay English; Free is `मुफ़्त`.
- Labels on screens may be at most about a third longer than the English. Prefer the short loan
  (`डैशबोर्ड`, `चेक-इन`) to a Hindi circumlocution.

## Awaiting a native reviewer

These choices are judgement calls. Use them as approved until a native reviewer decides; if a
sentence shows one reading badly, tell the reviewer with that sentence. Items marked (owner) also
need the product owner, because the app, a screen or `terms` would have to change with the text.

### All three languages

- Quoted app labels. The help translates every menu and button name it quotes, on the understanding
  that the app ships in these languages. If the app stays English for now, quoted labels should stay
  English with the translation in brackets (owner).
- Dozens of labels per module (restaurant, fundraising, construction, courses, distribution, Studio,
  Business, Security, Documents, Connections) appear on no screen and in no catalogue. The
  translators invented them from the English wording. Check each against the app when it ships.
- Plan names. Growth, Business and Enterprise stay English; Free is translated (*Gratuit*, *Gratis*,
  *Grátis*). The alternative is to translate all four (owner).
- Place names. In help, stories and screens a city keeps the English master's spelling (Nairobi,
  Cape Town, Dubai, London), because the profile tokens insert it in English; country names are
  translated. A page can show one spelling from a token and the same city in running text, so a
  reviewer may prefer the local form everywhere once the tokens can follow.
- Menu paths. Where the English help quotes an old path (`Settings › Industry packs`) the
  translation quotes the path in `help/catalogue.json` (`Organisation › Business › Industry packs`).
  See `english-master-notes.md`.
- The search word `86` (restaurant: an item sold out) stays as the check requires. A Brazilian or
  French reader would not type it.
- Words that no screen or catalogue confirms and `terms` lacks: *scorecard*, *transmittal*, *true-up*,
  *netting*, *non-stocked*. Each language chose a plain rendering; see the language lists.

### French

- *Invalider* for void and *contrepasser* for reverse (one spelling, no hyphen); a folio charge is
  a *débit*, as on the screen. The alternative for void in everyday speech is *annuler* (see cancel
  and void above).
- Undo and Cancel both read « Annuler » (Défaire is the other choice); the inventory write-down
  button « Annuler » is left as it is.
- *Immobilisation* for asset. Use it in accounting contexts (the register, depreciation, disposal).
  On maintenance pages, where the asset is a machine or a van, *équipement* may read better; the
  warning may be ignored there. The register page is `Registre` on the screens, and the catalogue
  follows it.
- « À traiter » for both Waiting for you and Needs attention, as every screen does. The help case
  list lost the longer « En attente de votre réponse ».
- People is *Personnel* in the section and *Utilisateurs* on the People and access page; Jobs is
  *Emplois* in the directory and *Interventions* in field service. `errors.json` `errors[116]`
  sends a cashier's sign-in to « Utilisateurs »: the staff record (*Personnel*) may be right.
- *Décider* for Decide in the Inbox, against *Trancher*; « Boîte de réception » takes a capital
  only in hiring and leaving.
- « Valider la résolution » (restaurant, Resolve it) and « Mode de sortie » (rentals) are guesses.
  No screen shows them.
- `accountants and bookkeepers` stays *experts-comptables et comptables*: it names the solution page
  for outside accounting firms.
- *Fourgon* for van in field service, *camionnette* in distribution (the screens differ).
- London stays « London » under the city rule, and reads oddly in French sentences (*Londres*).
- Site pages that disagree with the screens (the screens were followed in help): *Paie des
  professeurs*, *Cycles de paie*, *Paramètres des documents*, *Demandes de données*, *Ordres de
  maintenance*, and *Paiements groupés* against the farm screen's *Lots de paiements* (owner).
- Screen labels that look wrong: « Décompte 5 » for Payment certificate (the help says
  *certificat de paiement*), « Finance » against *Finances*, « Nouvelle boîte » for a new mailbox,
  *Pause* against *Suspendre* (owner).
- Reçus for Receipts, as the Sell menu; *Encaissements* would read better for money received, but
  the screens must change with it (owner).
- Two screen strings stayed short for length, not for sense: the configurator pill « Annulé » (should
  agree as « Annulée ») and the unit `ctn` in network-received.
- The header calls to action « Commencer gratuitement » and « Se connecter » stay; « Essai gratuit »
  would promise a free trial, which is a different offer.

### Spanish

- *Rol* for a permission role against the approved `by role` → *por función*. One of the two should
  change; the check warns on `use-cases/drive` (owner).
- *Nota de entrega* (not *remisión*), *guía de remisión* for waybill, *billetera* (Mexico also says
  *cartera*), *granja*; *Pagos a terceros* for Paying over.
- *Liquidar* for Settle (hotels often say *saldar la cuenta*); *Ingrese* for Enter and *Escriba* for
  Type; *Pulse* for Press (not *presione*).
- Statuses copied from the screens read stiffly: *Espera aprobación*, *Espera pago*. A reviewer may
  prefer *En espera de…*, with the screens changed too. The screens use *Requiere atención* for both
  Needs you and Needs attention, and the invoice stat card says *Vencido* where it should say
  *Vencidas* (owner).
- Titles: Jobs is *Trabajos* in field service and *Puestos* in the directory; People is *Personal*,
  and *Usuarios* on the People and access page. Stock is *Existencias* in headings to avoid
  *Inventario › Inventario*.
- *Propiedades* or *Bienes raíces* for the Property industry page.
- *Caducidad* for goods, *vencimiento* for warranties and documents. Terms gives `turnos` but
  *rol de turnos* is still used about seven times in hr and manufacturing.
- Labels not on any screen: *Pagos a terceros*, *Modificar o traspasar*, *Cargar un estado de cuenta*,
  *Importar productos…*, *Cargar* (the screen says *Agregar cargo*). The screen says *Pago parcial*
  where the help would prefer *Pagada parcialmente*; the help follows the screen.
- Business settings › Tax became *Vender › Ventas › Impuestos*, an inference: the catalogue has no
  Business settings page.
- Doubts the translators left: *cajón* for crate (the approved *caja* also means till and carton),
  *Despachar* for both Fulfil and Dispatch, *formato* (layout) against *diseño* (design) in Studio,
  *plantilla* for both headcount and template, *perdonar* for waive (*condonar* is formal),
  *fondearla*, *Fantasma* for phantom bill, *Lanzar* for release, *huésped* only for lodging
  (*cliente* in bookings).
- Rewrites that a search and replace could not do: article titles use the imperative in some
  modules and the infinitive in about forty others, and use-case steps mix *Usted pulsa*
  with *Pulse*.
- Small leftovers from the first review: one *línea* that should be *conexión* in the multi-branch
  story, the trust-security description without *códigos*, the enterprise description without
  *de grupo*, and one *Un programador*.

### Portuguese

- Grant is *subvenção* in Get paid and Overview; the approved word is *financiamento*, which beside
  *empréstimo* reads as a loan in Brazil. Fundraising keeps *financiamento* because the page is
  called that. The check warns on these strings (owner).
- Restaurant course is *etapa do serviço* in seven strings, against *prato* in the guide above.
- *Escrever nota* (the button) and *nota* for the 1 to 5 interview rating in hiring and leaving can
  be confused. Article titles mix the infinitive and the imperative, so cross-references read
  *Veja Escreva uma nota…*.
- Label paths such as *Usuários e acessos › Funções* leave out the *Organização* section that the
  catalogue `where` has.
- *Ordem de serviço* or *ordem de produção* for a manufacturing work order. The approved *membro*
  (gym: *aluno* or *sócio*), *ordem de serviço* (factory) and *reserva* (clinic: *agendamento*) read
  badly on their industry pages.
- *Orçamento* for both quote and budget; the catalogue pairs Quotations with Budgets as
  *Orçamentos*. A reviewer who wants them apart: Budgets as *Previsões orçamentárias*, Locations as
  *Unidades*. Other accepted collisions: *Locais*, *Serviços*, *Contas*.
- *Inspeções* (goods, quality) and *Vistorias* (property); Jobs is *Serviços* in field service and
  *Cargos* in the directory.
- Terms that disagree with the screens: folio *conta do hóspede* (screens *Contas*), fundraising
  *captação de recursos* (screens *Captação*), outgrower *produtor integrado* (*Integrados*), lease
  *contrato de locação* (*Contratos*) (owner).
- Site pages that disagree with the screens: *Monitoramento* against *Vistorias* (farm),
  *Folha de pagamento* against *Folha*, *Cadastro* against *Registro de ativos*, and the abbreviated
  screen title *Pagto. professores* (owner).
- *Livros contábeis* in the Books and posting description, where the guide bans a literal *livros*:
  here it means separate ledgers.
- *Retenção* in the construction description against *retenção contratual* in the body.
- *Reserva com sinal* for lay-by; *IVA* for VAT in general prose. *Fatura* is the invoice, never
  *nota fiscal*.

## Review

Each of the three drafts (`fr`, `es`, `pt`) is complete in the sense the check tests: every file is
translated, none is stale, and no error is reported. It is not yet reviewed. A reviewer decides that.

### What a reviewer gets

- The preview. Drafts are built but kept out of search engines and sitemaps, and are reached by path:
  `/fr/`, `/es/`, `/pt/`, `/pcm/`, `/ha/`, `/yo/`, `/ig/` and `/de/` on the site. The home page is `/<locale>/`, the help centre is
  `/<locale>/help/`, and every other page is under `/<locale>/`. To read them locally, run
  `npm run build` and `npm run serve:out`. Every finished language (French, Spanish, Portuguese,
  Nigerian Pidgin, Hausa, Yoruba, Igbo, German) is listed in
  `HELP_LOCALES` (`src/lib/paths.ts`), so their help links stay in the language.
- The check output for the language: `npm run check:translations -- fr`. It prints one line (`fr:
  <translated>/<total> files, <n> errors, <n> stale, <n> to check by eye`), then the errors, the
  stale lines and the warnings. The warnings are the places where an approved word is missing or a
  sentence is still English. There are thousands for each language and most are accepted readings of
  a word in another sense; a reviewer can ignore those the style guide names, and should look first
  at the files that carry the items above.
- This guide, the approved words in `content/protected-terms.json`, and the list above.

### What a reviewer sends back

- Changes to words, as the sentence in the language, the file and the JSON path (`help/manual/sales.json
  pages[2].questions[0].answer`), or the screen id and the label.
- A decision on each item in the list above for their language, even if it is only "keep".
- Approved words they want changed. `terms` is one list per language (`terms.fr`, `terms.es`,
  `terms.pt`), so a change reaches that language's files only. The check only warns where a file
  lacks the approved word; it changes nothing, so say which files should change with it.
- Anything in the English that is wrong. Those go to `docs/translation/english-master-notes.md`.

Reviewers do not edit `content/protected-terms.json`, the lock files or the English by hand.

### Marking a language reviewed

When a named native speaker has read the language and the changes are in, its line changes in
`src/config/locales.ts`:

```ts
draft('fr', 'Français', 'French', 'latin', { status: 'reviewed', reviewer: '<name>', reviewedAt: '<YYYY-MM-DD>' }),
```

From then on the language is indexed and enters the sitemaps (unless its switch in
`SWITCHES.languages` is off), and a missing file fails the production build. `reviewedProblems` fails a language marked reviewed without a reviewer and a date.
`e2e/translations.spec.ts` asserts that every finished language is a noindexed draft, so change
that test in the same commit: a reviewed language is indexed. Run `npm run check:translations` and the
full suite before the commit.

The help centre is released separately. A language's help pages are published, linked and listed in
the sitemaps only when its code is in `HELP_LOCALES` in `src/lib/paths.ts`. Add the code there once
its `content/<code>/help/` files exist. Until then every help link from that language goes to
`/en/help/`, and the language's help is not previewable. Marking a language reviewed does not do
this.

A unit test, `test/content/translations-complete.test.ts`, holds every translated language to the
English site: it fails when an English file has no translation, when an English string has changed
since it was translated, when a translation is broken or has no English file left, and when a
language whose help is published is no longer translated. So a change to the English site passes
`npm test` only once every finished language (and any language started later) is updated
and, after translating, locked again file by file: `npm run translations:lock -- <locale> <file>`.

### Known gaps in the build

Things only code can fix. Translators and reviewers cannot work round them.

- Place and person names come from English profile tokens (`src/profiles/industry-names.ts`).
  Dish names, `partyFamily` ("The Moraleses") and the like are English in every country profile, so a
  translated story can mix two languages in one sentence.
- French elision before a name token (`de ⟦n:…⟧`) cannot be written correctly (*de Ada* but *d'Ibrahim*).
  The places in `stories/quo-0221` (eight at the time of writing) stay as they are until the renderer can elide.
- Help pictures show the English app. `pictures.json` marks are translated, but the images are
  captured from the English list.
- `check:content` does not check the schema of `stories/*.json`, so a story that breaks its schema is
  not caught there.
- The English help is still changing. Each change makes its translations stale, and `check:translations`
  reports them as `… changed in English`; the build fails until each is translated again and locked.
  Fixing the English notes in `english-master-notes.md` will do this to many files at once.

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
   string is translated again and the file locked again. Lock only the files you have translated and
   checked. `npm run translations:lock -- <locale>` with no file locks every translated file, and it
   refuses while any file of the language has a `changed in English` line or an error: locking would
   mark strings nobody retranslated as up to date. `--all` overrides that, for the rare case where
   every changed English string still reads right in the translation as it is.
7. Run the check again: your file now has no error and no stale line.

Split a file over 60 KB into passes by top-level array (`pages`, `moments`, `faq`), but write it
once, whole: a half-written file fails the check.

Never edit the English files, `content/protected-terms.json` or `translations/<locale>.lock.json` by
hand. If an approved word is wrong, say so to the reviewer with the sentence that shows it.
