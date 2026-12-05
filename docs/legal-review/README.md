# Clafina legal drafts and repository review

Revised 26 November 2026. Working drafts for counsel and owner approval. Nigerian law is the drafting baseline because the product materials identify Nigerian pricing and payment verification flows. Confirm the contracting entity, operating territories and mandatory local rules before release. Drafts are standalone Markdown under the website repository's documentation. The live site, application and checkout were not changed.

## Documents

| Document | Intended use |
| --- | --- |
| [Terms of Service](terms-of-service.md) | Workspace sign-up and order incorporation |
| [Privacy Policy](privacy-policy.md) | Public controller notice |
| [Data Deletion](data-deletion.md) | Public request page, linked from sign-in, settings, checkout and relevant stores |
| [Data Processing Addendum](data-processing-addendum.md) | Workspace agreement and enterprise order |
| [Cookie and Device Storage Notice](cookies-and-storage.md) | Public notice for website, hosted stores and clients |
| [Acceptable Use Policy](acceptable-use.md) | Workspace, storefront, communications and integrations |
| [Merchant terms, delivery, returns and privacy](storefront-merchant-template.md) | Merchant-configured checkout and shop footer |
| [Financial services schedule](financial-services-schedule.md) | Feature-specific terms after verifying provider and regulatory responsibilities |
| [Feature notice templates](feature-notice-templates.md) | At collection for recordings, AI, verification and sensitive data |
| [Service description and subscription order](service-description-and-order.md) | Enterprise order, enablement, support and exit schedule |
| [Product workflow review](product-workflow-review.md) | Evidence and drafting implications by business workflow |
| [Vendor benchmark](vendor-benchmark.md) | Zoho, Odoo, QuickBooks and SAP precedents and Clafina drafting decisions |
| [Privacy operations](privacy-operations.md) | Internal rights intake, retention, breach response and litigation holds |

## Findings and publication decisions

| Priority | Finding and evidence | Decision or verification needed |
| --- | --- | --- |
| Before publication | The site config lists the entity, office, contact inboxes and app listings as placeholders. Existing content includes five draft legal notices and preview-gated compliance and provider claims. [Site configuration](../../src/config/site.ts) · [Feature switches](../../src/config/switches.ts) · [Existing content](../../content/en/docs/) | Verify registration name, address, entity number, monitored contacts, target markets and effective date. Remove unsupported certifications, availability claims and absolute statements before publication. |
| Before app-store submission | The closure use case schedules login retirement and grant termination after 14 days. It needs password confirmation and can refuse the sole owner. The separate admin person-erasure service has its own hold and membership restrictions. [Closure use case](../../../commerce-api/src/modules/tenant/my-account/use-cases/request-account-closure.use-case.ts) · [Person erasure](../../../commerce-api/src/modules/console-admin/privacy/person-privacy.service.ts) | Provide a working, discoverable in-app deletion initiation path where required and a functional external web path for Google Play. Verify actual outcomes and fallback for passwordless, last-owner and inaccessible accounts. Review token revocation if Apple sign-in is used. |
| Before storefront activation | The storefront has separate shopper accounts, guest checkout, merchant-configured social identities and browser analytics. “Forget this browser” hides analytics pending review and can include analytics linked to a signed-in shopper. [Store account flows](../../../commerce-store-service/docs/accounts.md) · [Checkout](../../../commerce-store-service/docs/checkout.md) · [Consent](../../../commerce-storefront/docs/consent.md) | Verify merchant identity and pre-checkout disclosure, account erasure, order and retention boundaries, and country rules. Establish privacy roles for analytics. Validate each merchant's Meta app configuration and data deletion instructions or callback where the specific integration requires it. |
| Before enabling financial rails | ERP documents provider checkout, verified payment status and provider refunds. Wallet service models real-money ledgers with verification, payouts and other optional rails. [Payments](../../../commerce-api/documentation/PAYMENTS.md) · [Wallet verification](../../../commerce-api/documentation/WALLET_VERIFICATION.md) · [Wallet service](../../../wallet-service/README.md) | Counsel and Payments must confirm actual contracting, licensed activity, provider, funds holder, settlement, fees, chargebacks, safeguarding and complaints per country and rail. Check applicable CBN requirements including localisation for regulated participants. Gate escrow and digital assets on separate review. |
| Before promising complete erasure | ERP erasure checks standing and legal holds and removes scoped objects and rows. Analytics, mailbox, payment, audit, offline and storage copies have separate lifecycles. [Workspace erasure](../../../commerce-api/src/modules/console-admin/privacy/organization-eraser.service.ts) · [Audit architecture](../../../commerce-audit/ARCHITECTURE.md) · [Analytics privacy consumer](../../../commerce-insight/internal/adapter/kafka/privacy.go) | Verify active and backup coverage per system, legal exceptions and erasure evidence. Validate restore handling and the published retention summary. |
| Before high-risk modules | The platform supports native AI and attached providers, hosted email, recordings and transcripts, and sensitive client records. [AI processing](../../../commerce-api/documentation/COMMERCE_AI.md) · [Meetings](../../../commerce-api/documentation/MEET.md) · [Client records](../../../commerce-api/documentation/CLIENT_RECORDS.md) · [Hosted mail](../../../commerce-mail/README.md) | Confirm feature availability, retention, provider handling and transfer safeguards. Complete DPIAs where required and assess NDPC registration, audit return and DPO duties under applicable thresholds. Give collection-time notices and document sensitive-processing conditions. |
| Before enforcing terms | Existing terms contemplate acceptance by signing in. This review did not establish versioned affirmative acceptance across all surfaces. | Capture affirmative agreement, user authority, document version, time and notice history. Preserve the checkout terms and refund disclosures shown before acceptance. Resolve commercial decisions such as renewal and bespoke liability limits in the signed order. |

## Repository coverage

The graph was queried first. This was a targeted source and documentation review across the active workspace repositories. Repository heads and release configuration are evidence of available code. Production traffic, provider agreements, release manifests in use, mobile listings and live erasure outcomes require separate verification. Alternate worktrees, archives and backup contents are outside this evidence base.

| Checkouts or tooling reviewed | Scope and repo heads |
| --- | --- |
| Public site | clafina-site `05dfac3`, draft texts, product references, contact and feature switches. |
| ERP and browser | commerce-api `0c5d5f332`, closure and erasure source and module docs. commerce-web `e1f7cf9e`, account settings copy and API contract. |
| Store and analytics | commerce-store-service `6c947b4`, shopper identity, checkout and shop consent. commerce-storefront `9944f6a`, checkout and consent documents. commerce-insight `7445a81`, privacy consumer and ClickHouse boundaries. |
| Staff console and audit | commerce-console `4a231c1`, visitor deletion and retention inventory. commerce-console-web `52d2e88`, retention surfaces. commerce-audit `511f074`, evidence chain and sealing design. |
| Native app, POS and core | commerce-mobile `8e85bb8`, commerce-mobile-app `f7cffb72`, commerce-kmp-core `1585226`, commerce-pos `081973e`, commerce-pos-app `eb689d7`, commerce-pos-web `44c789f`. Readme and targeted feature inventory for account access, permissions, records and offline copies. |
| Realtime and media | commerce-realtime `77765cb`, commerce-meet-media `bd88af9`, commerce-stream `c64c316`. Service descriptions for scoped event delivery, media relay and video playback/access logs. |
| AI, mail and money | commerce-ai `71d9b73`, commerce-mail `b03249a`, payment-orchestrator `f98d51a`, wallet-service `c1aeda6`. Service descriptions and selected ERP integration references for model handling, messaging, provider processing and custody questions. |
| Deploy and local tooling | commerce-deploy `f394976`, environment and release structure. event-gate and security-gate were inventoried as local tooling directories without independent Git heads. |

## Legal sources

- Nigerian data protection and processor obligations, lawful bases, transparency, security and incidents, rights, transfers and major-importance assessment. [Nigeria Data Protection Act 2023](https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf) · [NDPC General Application and Implementation Directive 2025](https://ndpc.gov.ng/wp-content/uploads/2025/03/NDP-ACT-GAID-2025-MARCH-20TH.pdf)
- Consumer disclosures, advance cancellations, return rights, prohibited limitations and quality protections. [Federal Competition and Consumer Protection Act](https://fccpc.gov.ng/wp-content/uploads/2022/07/FCCPA-2018.pdf) · [FCCPC consumer rights overview](https://fccpc.gov.ng/consumers/consumer-rights-responsibilities/rights-responsibilities/)
- Account deletion requirements where the app supports account creation. Store policy applies in addition to privacy law. [Apple account deletion guidance](https://developer.apple.com/go/?id=ar-ad-support) · [Google Play account deletion policy](https://support.google.com/googleplay/android-developer/answer/13327111)
- Social integration deletion requirements depend on the app and platform configuration. [Meta Facebook Login changelog](https://developers.facebook.com/docs/facebook-login/changelog/)
- Verify licence and actual provider authority by rail. [CBN list of payment service providers](https://www.cbn.gov.ng/PaymentsSystem/PSPs.html) · [CBN licensing framework](https://www.cbn.gov.ng/out/2020/ccd/categorization%20of%20psps.pdf)
