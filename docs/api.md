# Clafina website APIs

The website is a static site on Cloudflare Pages. It talks to three APIs:

| API | Direction | When | Code |
|---|---|---|---|
| [Languages and locations](#console-data) | committed files the build reads | at build time | `data/console/`, `src/console/` |
| [Forms: `POST /api/lead`](#forms-post-apilead) | the visitor's browser posts to the site, the site forwards to the CRM | when a form is sent | `functions/api/lead.ts`, `src/lib/lead.ts` |
| [Visitor's country: `GET /api/where`](#visitors-country-get-apiwhere) | the visitor's browser reads from the site | on page load | `functions/api/where.ts` |

`/api/lead` and `/api/where` are Cloudflare Pages Functions: they run on Cloudflare beside the static pages, not in a
separate server.

---

## Console data

The languages on offer and the locations the site sells in, with each location's currency and payment gateways, are
committed files in `data/console/`, changed by a pull request. The build never calls the Console (it is never on the
internet; item 3.9). **The plans come from the API's published list** (`GET /api/v1/reference/countries/{iso2}/prices`,
`src/lib/prices.ts`), which is the Console's: which plans there are, their names, descriptions, what they charge (`fixed{month, quarter?, year?}` for the whole
business, and `charges[]`: any number of them, each with its own name, what it counts, when it is charged and its prices), trial
(`trialDays`), what each allows (`limits{peoplePerPlace, places, signIns}`, 0 for no limit), and the comparison of them all
(`table[]`: areas of rows, each saying what every plan includes: `no`, `any`, or `some` with an `amount`, how often it starts
again and what more costs). A list from before there was a `table` shows the limits and its `controls[]`. No plan is named
in the site's code or words, and there may be any number of them. A row or area shows under its translated name
(`rows` and `areas` in `pricing.json`, by the Console's key), else under the Console's own. The plans stand in
the order the list gives them, which staff set in the Console. The plan marked `default` is free with no price; another with
`fixed: null` goes to Talk to sales. The size picker suggests the smallest plan that holds the business, priced or not, or one
with more room when that costs less. Where plans sell extra people or places, it suggests the largest plan whose included people or places the business already fills, and the comparison shows those as totals with the price of each extra. A card's amount is
the whole month's, quarter's or year's, whichever the visitor picked, with what the longer term saves worked out from the prices (never typed), for the smallest business (1 place, 1 person) and lists every charge under it; the size picker works out the visitor's own
(`src/lib/plan-charges.ts`). A list from before there were charges sends its one price as `perPlace`, read as `fixed`. `full`, on the fee or a charge's price, is what it was before a discount: shown crossed out, never charged, and left out when it is not above the price. **The visitor never chooses a
country**: `src/lib/visitor-country.ts` asks `/api/where` once per page and the browser reads that country's list, so a change in
the Console shows without a rebuild; `?country=XX` previews another. Prices stay blank until the country is known, so one
currency never flashes before another. The build reads the lists of `locations.json` as the copy to fall back on; with no
list at all the pages name no plan and say "See prices in the app". The folder keeps its name so its history stays in one place.

### How a build uses it

`npm run build` first runs `npm run check:console`: it checks both files (below). Any problem stops the build and is
listed by file and field.

### `data/console/languages.json`

The languages the site offers. Shape: `LanguagesData` in
`src/console/schema.ts`.

```json
{
  "languages": ["en", "fr", "es", "pt", "pcm", "ha", "yo", "ig", "de"]
}
```

| Field | Type | Rules |
|---|---|---|
| `languages` | array of language codes | At least one. English (`en`) first: every other language falls back to it. No code twice. Each code one of the site's 20: `en es pt fr ha yo ig pcm sw ar zh hi de id tr ja ru am zu tw`. |

`check:console` also fails when a language after English has not been translated (it has no
`translations/<code>.lock.json`). A language that is not listed has no pages, is not in the language menu and is not
in the sitemaps.

### `data/console/locations.json`

The locations whose price lists the build reads, their currencies and payment gateways, and the one whose list stands for
every country with none of its own. Prices are not
here: they come from the API's published list. Shape: `LocationsData` in `src/console/schema.ts`.

```json
{
  "default": "global",
  "locations": [
    {
      "code": "global",
      "currency": "USD",
      "gateways": []
    },
    {
      "code": "ng",
      "currency": "NGN",
      "gateways": []
    }
  ]
}
```

| Field | Type | Rules |
|---|---|---|
| `default` | string | The code of one of the `locations`. |
| `locations` | array | At least one. No `code` twice. |
| `locations[].code` | string | 2 to 12 lowercase letters, such as `ng` or `global`. |
| `locations[].currency` | string | An ISO 4217 code in capitals, such as `USD` or `NGN`. |
| `locations[].gateways` | array of strings | The payment gateways the location takes, as lowercase ids such as `paystack`. May be empty. |

---

## Forms: `POST /api/lead`

The enquiry forms post here: Book a demo (`/demo/`), Contact sales (`/contact-sales/`), Become a partner
(`/partners/apply/`) and the developer sign-up (`/developers/sign-up/`). The function checks the enquiry, checks
Cloudflare Turnstile, and forwards it to the CRM. It never says an enquiry was received unless the CRM accepted it,
and it stores nothing itself.

### Settings

Set on the Cloudflare Pages project (Settings → Environment variables), not in the site's code.

| Name | Required | What it is |
|---|---|---|
| `CRM_ENDPOINT` | yes | Where enquiries are forwarded: Clafina's CRM endpoint, or a webhook. |
| `TURNSTILE_SECRET` | yes | The Cloudflare Turnstile secret key, for the bot check. |
| `CRM_TOKEN` | no | Sent to the CRM as `Authorization: Bearer <token>`. |

The matching public Turnstile site key is `SITE.turnstileSiteKey` in `src/config/site.ts`; it puts the bot check on
the form. With either required setting missing, every enquiry gets `503 not_connected` and the form says it is not
connected.

### Request

`Content-Type: application/json`, at most 16 KB. Shape: `LeadSchema` in `src/lib/lead.ts`, checked in the browser and
again in the function. Unknown fields are refused.

```json
{
  "kind": "demo",
  "name": "Ada Obi",
  "email": "ada@example.com",
  "company": "Lagoon Foods",
  "country": "NG",
  "industry": "industry-restaurant",
  "teamSize": "6-20",
  "slot": "Tuesday morning",
  "message": "We run two branches.",
  "locale": "en",
  "campaign": { "utm_source": "newsletter", "utm_campaign": "launch" },
  "turnstileToken": "<token from the Turnstile widget>"
}
```

| Field | Type | Required | Rules |
|---|---|---|---|
| `kind` | string | yes | `demo`, `sales`, `partner` or `developer`: which form sent it. |
| `name` | string | yes | 1 to 120 characters after trimming. |
| `email` | string | yes | An email address, at most 200 characters. |
| `company` | string | yes | 1 to 160 characters after trimming. |
| `country` | string | yes | Two capital letters (ISO 3166-1), such as `NG`. |
| `industry` | string | yes | `other` or an industry page id: `industry-retail`, `industry-restaurant`, `industry-accommodation`, `industry-events`, `industry-memberships`, `industry-classes`, `industry-courses`, `industry-client-records`, `industry-property`, `industry-construction`, `industry-field-service`, `industry-rentals`, `industry-distribution`, `industry-farm`, `industry-manufacturing`, `industry-fundraising`, `industry-configurator`. |
| `teamSize` | string | yes | `1-5`, `6-20`, `21-100`, `101-500` or `500+`. |
| `locale` | string | yes | The page's language code (one of the 20 above). |
| `message` | string | no | At most 2,000 characters. |
| `slot` | string | no | When they would like the demo, in their words. At most 120 characters. |
| `campaign` | object | no | Campaign tags from the link they arrived by: any of `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `ref`, each at most 100 characters. No other keys. |
| `turnstileToken` | string | yes | The Turnstile widget's response, 1 to 2,048 characters. |

### Responses

Every response is JSON with `Cache-Control: no-store`.

| Status | Body | When | The form shows |
|---|---|---|---|
| `202` | `{ "ok": true }` | The CRM accepted the enquiry. | the sent message |
| `400` | `{ "error": "invalid", "fields": { "<field>": "<reason>" } }` | The body is not JSON, a field breaks its rule, or there is an unknown field. `fields` has one reason per field; `_` is used for the body as a whole or unknown fields. | the failure message |
| `403` | `{ "error": "bot_check_failed" }` | Turnstile did not pass the token. | the bot-check message |
| `405` | (empty), `Allow: POST` | Any method other than POST. | |
| `413` | `{ "error": "too_large" }` | The body is over 16 KB. | the failure message |
| `502` | `{ "error": "crm_failed" }` | The CRM answered with an error. | the failure message |
| `503` | `{ "error": "not_connected" }` | `CRM_ENDPOINT` or `TURNSTILE_SECRET` is not set. | the not-connected message |

### What the CRM receives

`POST {CRM_ENDPOINT}`, `Content-Type: application/json`, with `Authorization: Bearer {CRM_TOKEN}` when that is set.
The body is the request above without `turnstileToken`, plus two fields:

```json
{
  "kind": "demo",
  "name": "Ada Obi",
  "email": "ada@example.com",
  "company": "Lagoon Foods",
  "country": "NG",
  "industry": "industry-restaurant",
  "teamSize": "6-20",
  "slot": "Tuesday morning",
  "message": "We run two branches.",
  "locale": "en",
  "campaign": { "utm_source": "newsletter", "utm_campaign": "launch" },
  "source": "website",
  "receivedAt": "2026-12-10T09:30:00.000Z"
}
```

| Added field | What it is |
|---|---|
| `source` | Always `website`. |
| `receivedAt` | When the function received it, ISO 8601 in UTC. |

Any `2xx` from the CRM counts as accepted; anything else makes the visitor's request fail with `502`.

---

## Visitor's country: `GET /api/where`

The visitor's country, from Cloudflare's view of their connection. The site uses it to make its illustrated stories
local (names, city, currency, tax) and to show prices for where the visitor is. Nothing is stored or logged by the function;
the visitor's own browser may keep the answer for an hour.

### Request

`GET /api/where`, no parameters.

### Response

`200`, `Content-Type: application/json`, `Cache-Control: private, max-age=3600`.

```json
{ "country": "NG" }
```

| Field | Type | What it is |
|---|---|---|
| `country` | string or `null` | Two capital letters (ISO 3166-1), or `null` when Cloudflare cannot tell. |

When the request fails or there is no function (as on a plain static server), the page stays as it was built.
