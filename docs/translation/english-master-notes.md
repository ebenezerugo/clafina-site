# Mistakes in the English master

This is a list of mistakes and inconsistencies in the English content that the French, Spanish and
Portuguese translators and reviewers reported. Fixing an item in English makes its translations
stale until they are updated, so fix the English in one batch and then run
`npm run check:translations` to see what to translate again.

Paths are under `content/en/help/` unless a file says otherwise. A path quoted in the English is
followed by the page the catalogue (`help/catalogue.json`) actually gives. The translations quote
the catalogue path.

## Menu paths that name old pages

- `guides/*` for accommodation, classes, client-records, configurator, construction, courses,
  distribution, farm, field-service, fundraising, property, rentals and restaurant, and
  `manual/accommodation`: `Settings › Industry packs`, `Organisation › Settings › Industry packs`,
  "Open Settings, then Industry packs". The catalogue has `Organisation › Business › Industry
  packs`. The field-service guide alone says `Organisation › Settings`.
- `guides/payroll` (`articles[3].steps[3].rest`): `Finance › Payment requests`. Catalogue:
  `Money › Pay › Payment requests`.
- `manual/payroll` (`pages[1].questions[0].answer`): `Spend › Beneficiaries`. Catalogue:
  `Money › Pay › Beneficiaries`.
- `errors.json`: quotes old names (Admin, Me, Books, Items, Packs). `Admin › Payments` in
  `manual/get-paid` should be `Organisation › Connections › Online payments`.
- `guides/network`: `Settings › Network`. Catalogue: `Organisation › Connections › Network`.
- `guides/wallets`: `Settings › Organisation › Verification`. Catalogue: `Organisation › Security ›
  Verification`.
- `manual/wallets`: "Settings, then Integrations, then Wallets". Catalogue:
  `Organisation › Connections › Integrations`.
- `manual/pay`: `Settings, Documents, Expense claims` and `Finance, Posting accounts`. No catalogue
  page matches either; the posting accounts are in the Books and posting screen.
- `manual/payables` and `manual/accounting`: "under Finance and find Posting accounts", as above.
- `manual/people-and-access`: `People › Roles` and `People › Members › Invite`. The catalogue has
  `Organisation › People and access › Roles` and `› People`; there is no Members page. `guides/
  people-and-access` also names `People › Members › Invite`.
- `guides/inventory`: `Settings › Type transfers`. Catalogue: `Operations › Inventory › Type
  transfers`, which is a list, not a setting.
- `guides/inventory`: `Settings › Stock and prices`; `manual/inventory`: "Settings, Stock levels and
  classes"; `use-cases/assets`: "Settings, Assets". No catalogue page matches any of them.
- `manual/getting-help`: "Settings, Features". Catalogue: `Organisation › Business › Features`.
- `manual/your-account`: "Notification settings". Catalogue: `Your menu › My notifications`.
- `manual/calendar`: "Availability". Catalogue: `My hours`.
- `manual/business`: `Business settings › About your business`, `Admin › Locations › Add a place`,
  `Settings › Features`. `manual/documents`: `Admin › Number series`, `Admin › Document settings`,
  `Business settings › Recommended settings`. All four predate the current menu.
- `manual/sales`: `Business settings › Tax` (probably `Sell › Sales › Tax`), `Pricing › Offers`
  (catalogue: Pricing rules), `Sell › Quotations › New quotation` and `Sell › Receipts` (both leave
  out the Sales module; the catalogue has `Sell › Sales › Quotations`).
- `manual/customers`: `Sell › Deals`; the catalogue has `Sell › Customers › Deals`.
  `manual/support`: `Support › Tickets` (under Sell) and "Routing under Admin" (catalogue:
  `Organisation › Connections › Routing`).
- `guides/procurement`: `Buy › Suppliers` and `Buy › Purchase orders` skip a level; `Finance ›
  Adjustments` should be `Money › Accounting › Adjustments`. `guides/accounting`: "Credit and debit
  notes" should be Adjustments.
- `manual/payables`: `Payables › Due`, but the page is "What is due". The inventory help:
  `Inventory › Counts`, but the page is "Stock counts". The accommodation help: "Bookings ›
  Rooms in one sentence", but the page is "Rooms, tables and staff".
- `manual/products`: `Products › Add a product` and `Services › Add a service` are quoted as menu
  paths but are buttons.
- `manual/distribution`: "Van routes"; the page is now "Routes and van loads".
- `guides/get-paid`, `manual/get-paid` and `manual/customers`: "Unidentified receipts". The page is
  "Money to identify".
- `guides/business`: "Open Organisation". The page is "Business details".
- `manual/accommodation` (`pages.0.troubles.0.steps.2`): "Open Document settings" for the setting
  "Give guests only inspected rooms". It is an accommodation setting.
- `manual/restaurant` says "Restaurant settings" where `guides/restaurant` says "Restaurant rules"
  for the same page. `guides/restaurant` (`start.3`) says "the Floor screen"; the page is Floor.
- `manual/communication` (`pages[0].questions[0].answer`): "New › New message (or New channel)".
  The guide and use cases say the New menu offers Message and Channel.
- `use-cases/people`: says shifts and leave are read from "Human resources"; the guide says People.

## Labels named two ways

- "Send for approval" and "Submit for approval".
- "Save as draft", "Save as a draft" and "Save draft".
- "Approved — not posted" (`guides/payables`) and "Approved, not posted" (`manual/payables`).
- "Request what's short" (`guides/farm`) and "Request what is short" (`use-cases/farm`).
- "Your own choice" (`manual/studio`, `manual/documents`) and "Your own choices" (`use-cases/documents`).
- "Closing the year" and "Close the year" (`use-cases/banking`, `guides/accounting`).
- "Ask Clafina about this invoice" (`manual/billing`) and "Ask about this invoice" (guide).
- "Call it off" and "Call off"; "Nothing left" and "Out" (`manual/inventory` home figures).
- "Bills on day" in the help and "Bills on" on the screen; "Mark done" and the inbox screen's "Mark
  it done".
- "Ask for leave" and "Ask for the leave" (`use-cases/your-account`): two buttons or one.
- "Add a product" and "Add an item" (`guides/products` against its manual question).
- "Write a note" in 20 cross-references, against the article title "Write a note with bold, lists,
  @mentions and pictures".
- "New grant" (guide) and "New application" (screen).
- "Press Verify" (`use-cases/communication`) and "Check now" (`manual/communication`) for one button.
- "head count" and "Headcount" (`use-cases/people-insights`).
- "Point of sale settings", "POS settings" and "POS" for one set of settings (`manual/sales`
  `pages[11]`, `questions[27]`, `[32]`, `[33]`).
- "On the way" and "in transit" for one waybill status (`manual/sales`); "On its way" for a payment
  in `words[4]`.
- "registration (RC) number" (`guides/security`) and "CAC (RC) number" (`manual/security`).
- "Check", "Not sure", "Take a look" and "Say this is not a duplicate above" against the button "This
  is not a duplicate" (`manual/capture`).
- "Read your day on Home" (`manual/dashboard`) when the page is Dashboard.
- "Shortages" and "To make" are tab names written as page labels (`guides/manufacturing`).

## Garbled or unclear sentences

- `guides/customers`, merge step 4: "Confirm with Merge, and the duplicate's name, in".
- `guides/suppliers`: "Show the whole number is kept on record each time someone uses it".
- `guides/bookings`: "the first in line is held it" (a word is missing); the rate-plans step "Press
  Add a plan | under Rate plans move the rate" reads garbled.
- `guides/capture`: the button "Open in its form, filled" reads like a split sentence.
- `guides/construction`: "Switch Stages are typed as to Percent of the sum".
- `guides/your-account`: "Open the payslips, on My profile, lists…". `manual/billing` words: "extra
  place" (seat?).
- `guides/communication` (`articles[8].steps[3].lead`): "Say who files from outside are kept with"
  is unclear (kept with which record?).
- `use-cases/restaurant` (`pages.3.why`): "stock lost by hand" (recorded by hand?).
- `use-cases/client-records` (`pages.3.why`): "Every time a record was opened … is kept here" is not
  a sentence.
- `use-cases/hiring-and-leaving` (`pages[3].forYou.any`): "starts the leaver's tasks and their leave
  for the year". Leave is recalculated, not started.
- `use-cases/sales` (`pages[10].troubles[0].cause`): "a day from today on". `guides/rentals`: "a day"
  for "per day".
- `use-cases/communication` (`pages[6].steps[2]`): "One can be made while the domain is still
  waiting" contradicts the manual, which says a mailbox needs a verified domain first.
- `use-cases/construction`: "Approving the last step makes the invoice", where the guide says
  certifying does.
- `use-cases/assets`: "Connect a hours sensor". `use-cases/wallets` (foreign accounts, `why`):
  the last two sentences repeat each other.
- `manual/manufacturing` (`mfo-cannot-make-alone`): "will not make an order on its own".
- `manual/courses`: "Choose Publish again." is split oddly between `lead` and `rest`.
- `manual/payroll`: "Open Salary structures" has an empty `rest`; so have `pages[1].troubles[3].steps[0]`
  and `pages[6].troubles[0].steps[0]`. "Press Remit" uses Remit as a button; the screens have
  "Remittance advice" for another thing.
- `guides/drive`: "A file is said to be being checked". `manual/drive`: "in another page" (on
  another page).
- `guides/fundraising` (`decide-volunteer-hours` step 3): the lead says "Approve … or Turn down", the
  `see` line "ask why".
- `guides/procurement` (check goods that arrived, step 0): `rest` starts with a stray space.
  `guides/marketing`: "Write The email" has a stray capital; step 3 of "send a campaign" has `rest`
  and `see` identical.
- Several `guides/inventory`, `guides/assets` steps repeat one sentence in `rest` and `see` (for
  example "The asset shows as under maintenance." twice).
- `guides/configurator`: lines 0 and 9 repeat the "organisation sets variants" sentence.
- `use-cases/inbox` and `use-cases/assistant` (`pages.0.question`): "How builders use the Inbox" and
  "How builders use the Assistant". Builders are not meant here.
- `use-cases/projects`: `sources` holds "No country rule is stated."; `use-cases/fundraising`:
  `sources` holds a first-person note ("I did not check…").
- `guides/manufacturing`: the button "Start it at concept" is unclear. `manual/assets` search words
  "send it greyed" and "carry out greyed".

## Spacing, case and files

- Double spaces where an icon was dropped: `manual/reports` ("Press the star  on a report", "Press
  New schedule  (or …"), `manual/business-insights` ("Press How this is worked out  under the
  number"), `manual/wallets` ("Press Pay a bill  and choose", and other answers), `manual/studio`
  ("Press Design the storefront  on").
- Leading space: `manual/studio` steps (icon gaps).
- `errors.json`, `permissions.json`: one entry starts in lower case (`permissions` entry 711,
  `studio.storefront.settings.update`); "Organization owner permission" (entry 763) is American
  spelling and has no verb; curly and straight apostrophes are mixed in PPL-006 and PPL-008; the
  placeholder in the "Ask … to connect" button has a name token.
- 12 FIN and STK codes in `errors.json` are flagged by `check:content` as not given by the app.
  `permissions.json` entries 29, 87 and 326 mention "service account" and "statement API key" in
  prose; entry 689 "Non-Stocked" has no confirmed label.
- `check:content` already reports 14 problems in `en/help/errors.json` and `en/help/permissions.json`
  on `main`.
- `use-cases/communication.json` and `use-cases/farm.json` have no trailing newline. A few
  English files have CRLF endings (guides and manual for events, memberships, pay, sales, wallets;
  `use-cases/wallets`).
- "Offered" (property listings) and "Offered a place" (classes) are the same word for different
  things.

## Catalogue (`help/catalogue.json`)

- Two groups are headed "Insights" inside Manufacturing and two inside Assets. If the app tells them
  apart, the English should too.
- "Held bills" has an alias identical to its title.
- `Org chart` description: "from team leads, department heads and reporting lines" reads as a
  cut-off list.
- `Your account` pages have `where` paths starting `Your menu`, a label used nowhere else.
- Page titles that differ from the module name: People analytics (`/hr/overview`, the HR
  dashboard) against People insights; the manual's `/hr/analytics` is the headcount, pay and
  turnover page, so the use cases and the manual give the two pages different jobs.
- Page "Money to identify" is called "Unidentified receipts" in the guides (see above).
