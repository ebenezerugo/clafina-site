# Clafina website APIs

The website is a static site on Cloudflare Pages. It talks to three APIs:

| API | Direction | When | Code |
|---|---|---|---|
| [Console data](#console-data) | the site reads from the console app | at build time | `scripts/console-pull.ts`, `src/console/` |
| [Forms: `POST /api/lead`](#forms-post-apilead) | the visitor's browser posts to the site, the site forwards to the CRM | when a form is sent | `functions/api/lead.ts`, `src/lib/lead.ts` |
| [Visitor's country: `GET /api/where`](#visitors-country-get-apiwhere) | the visitor's browser reads from the site | on page load | `functions/api/where.ts` |

`/api/lead` and `/api/where` are Cloudflare Pages Functions: they run on Cloudflare beside the static pages, not in a
separate server.

---

## Console data

The console app manages the languages on offer, the locations the site sells in, each location's currency and prices,
and its payment gateways. The site builds from the last copy, kept in `data/console/`. Because the site is built ahead
of time, a change in the console shows after the next build.

### Settings

| Name | Where it is set | What it is |
|---|---|---|
| `CONSOLE_API_URL` | build environment (GitHub variable `vars.CONSOLE_API_URL` in the deploy workflow) | The console's base address. Unset or empty: the build uses the files in `data/console/` as they are. |
| `CONSOLE_API_TOKEN` | local environment only | Sent as `Authorization: Bearer <token>` when set. The deploy workflow does not pass a secret into the build (security rule 6.1), so endpoints the deploy reads must answer without a token. |

### How a build uses it

`npm run build` runs these first, in order:

1. `npm run console:pull`: with `CONSOLE_API_URL` set, fetches both endpoints, checks each response against its
   shape, and only then writes `data/console/languages.json` and `data/console/locations.json`. A failed request or
   a response that breaks its shape stops the build and leaves the files as they were.
2. `npm run check:console`: checks both files (below). Any problem stops the build and is listed by file and field.

Both requests send `Accept: application/json` and expect `200` with a JSON body. Anything else stops the build with
the address and status.

### `GET {CONSOLE_API_URL}/site/languages`

The languages the site offers. Written to `data/console/languages.json`. Shape: `LanguagesData` in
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

### `GET {CONSOLE_API_URL}/site/locations`

The locations the site sells in, their prices and payment gateways, and the one a visitor starts in. Written to
`data/console/locations.json`. Shape: `LocationsData` in `src/console/schema.ts`.

```json
{
  "default": "global",
  "locations": [
    {
      "code": "global",
      "currency": "USD",
      "prices": { "free": 0, "growth": 29, "business": 99, "enterprise": null },
      "gateways": []
    },
    {
      "code": "ng",
      "currency": "NGN",
      "prices": { "free": 0, "growth": 25000, "business": 75000, "enterprise": null },
      "gateways": []
    }
  ]
}
```

| Field | Type | Rules |
|---|---|---|
| `default` | string | The code of one of the `locations`. Visitors start here until they choose, or until `/api/where` places them in a location the console sells in. |
| `locations` | array | At least one. No `code` twice. |
| `locations[].code` | string | 2 to 12 lowercase letters, such as `ng` or `global`. |
| `locations[].currency` | string | An ISO 4217 code in capitals, such as `USD` or `NGN`. |
| `locations[].prices` | object | One entry for each plan, no others: `free`, `growth`, `business`, `enterprise`. Each is a whole monthly amount in the location's currency (`0` shows as free), or `null` for "talk to us". |
| `locations[].gateways` | array of strings | The payment gateways the location takes, as lowercase ids such as `paystack`. May be empty. |

`check:console` also fails when a location has no name in `messages/en.json` (`switcher.countries.<code>`) or no note
beside its prices in `content/en/pricing.json` (`editionNote.<code>`). Other languages fall back to English for a
missing name or note.

A location saved in a visitor's browser that the console no longer sends reads as `default`.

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
local (names, city, currency, tax) and to start the prices in the visitor's location when the console sells there,
unless they already chose one. Nothing is stored or logged by the function.

### Request

`GET /api/where`, no parameters.

### Response

`200`, `Content-Type: application/json`, `Cache-Control: private, no-store`.

```json
{ "country": "NG" }
```

| Field | Type | What it is |
|---|---|---|
| `country` | string or `null` | Two capital letters (ISO 3166-1), or `null` when Cloudflare cannot tell. |

When the request fails or there is no function (as on a plain static server), the page stays as it was built.
