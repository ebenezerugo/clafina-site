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
  `/fr/`, `/es/` and `/pt/` on the site. The home page is `/<locale>/`, the help centre is
  `/<locale>/help/`, and every other page is under `/<locale>/`. To read them locally, run
  `npm run build` and `npm run serve:out`. French, Spanish and Portuguese are listed in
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
`e2e/translations.spec.ts` asserts that French, Spanish and Portuguese are noindexed drafts, so change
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
`npm test` only once French, Spanish and Portuguese (and any language started later) are updated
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
