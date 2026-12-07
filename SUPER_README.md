# SUPER README — Offer, Funnel, Admin, Member, Deployment, and Agent Handoff

> **READ THIS FILE COMPLETELY BEFORE TOUCHING ANY PROJECT.**
>
> This is the operational handoff for the offer ecosystem as of **December 7, 2026**. A new agent should begin every session by reading this file, checking the current Git state, and verifying live production behavior before making changes.

## 1. Non-negotiable operating rules

1. **There must be no JVZoo checkout, tracking, webhook, or integration in any active flow.** Some older source text or README content may still mention JVZoo. Treat that as stale legacy material, not an instruction to use it.
2. **Do not recreate established pages.** The sales pages, VSLs, OTOs, downsells, thank-you pages, Campaign Command admin, and member areas are established implementations. Preserve their visual layout and behavior unless the owner explicitly requests a redesign.
3. **Do not mix offers.** Every offer has its own repository, deployment project, database, customer records, gateway configuration, tracking, and admin. Never copy a `DATABASE_URL`, gateway key, or production environment wholesale from another offer.
4. **Do not put secrets in source control or documentation.** This file lists variable names and where they belong, never secret values. Retrieve live values from the correct Vercel/Render environment or the project’s ignored `.env.local` only when authorized.
5. **Never infer a payment succeeded from a redirect.** A successful order requires a processor approval, a unique processor transaction ID, and a matching paid order record.
6. **Database/reporting must be available before charging.** The established checkout pattern creates or reserves the reporting record before calling the gateway. Once the gateway approves a payment, a later email/reporting problem must never be shown to the buyer as a payment decline.
7. **Never test production by guessing card data or repeatedly charging.** Use read-only health/config checks first. Only run a live transaction when the owner explicitly authorizes the amount and test.
8. **Preserve customer privacy.** Admin pages contain full names, emails, phone numbers, transactions, and IP data. Do not paste customer data into public issues, commits, or logs.
9. **Before deploying:** inspect `git status`, preserve unrelated user changes, run syntax/tests, verify environment ownership, and confirm the intended production project/domain.
10. **After deploying:** verify the live domain, API health, checkout config, static assets, admin login, admin APIs, funnel routing, and thank-you page. A successful Git push is not proof that production works.

## 2. Workspace map and canonical repositories

The parent workspace is:

`C:\Users\josh\OneDrive\Desktop-home Pc`

| Product | Local folder | GitHub repository | Production host/project | Primary domain |
|---|---|---|---|---|
| WiFiCode | `wificode` | `https://github.com/codelist99/wificode` | Vercel project `wificode` | `https://wificode.dev` |
| Digital WiFi / Wifi Digital System | `digitalwifi` | `https://github.com/codelist99/digitalwifi` | Vercel project `digitalwifi` | `https://digitalwifi.dev` (`www` is canonical in current redirects) |
| QLabs / MoneyLabs | `getqlabs` | `https://github.com/codelist99/getqlabs` | Vercel project `getqlabs` | `https://getqlabs.dev` (`www` is canonical in current redirects) |
| CashTap AI | `cashtapai` | `https://github.com/codelist99/cashtapai` | Vercel project `cashtapai` | Verify the assigned CashTap domain in Vercel before work |
| MoneyLabs NMI | `moneylabs-nmi` | `https://github.com/codelist99/moneylabs2` | Render service `moneylabs2` | `https://get1tap.dev` |
| BuildMyStore Shopify app | `wificode\storebuilder` | `https://github.com/codelist99/storebuilder` | Vercel project `storebuilder`; Shopify Partner app `Buildmystore` | `https://www.buildmystore.dev` |
| Make Me Lean | `makelean` | `https://github.com/codelist99/makelander1` | Vercel project `makelean` | `https://makemelean.app` |
| Emerald City Investors | `sellyourhome` | `https://github.com/codelist99/nexushomes` | Vercel project remains named `nexushomes` | `https://emeraldcityinvestors.com` |

### Vercel project identifiers

These IDs help prevent deploying one repository into the wrong project:

- WiFiCode: `prj_9su1U5c2taWVcSKkhc6HqyvbPT0i`
- Digital WiFi: `prj_UNRdAEhuOAnFUDNoAIzeUcfC05qc`
- QLabs: `prj_1uro83nIcRNcwPdOMUJrlmowmtzV`
- CashTap AI: `prj_UUXlnEROg6rVeMiU3g0LsNKQJG4h`
- BuildMyStore: `prj_6IiN1OcymUTleNHFQoKvLwGHYfOR`
- Make Me Lean: `prj_4NPyZkFvRiLQzILuww26pCJ9G87j`
- Emerald City Investors: `prj_0Aw8br2PEHp3UxAXs4Oc7XHdJE8G`

All listed Vercel projects currently belong to team/org ID `team_hKqS4as4jvNqtl2JfdPryex5`.

## 3. Shared architecture pattern

The mature offers use this model:

```text
Traffic/VSL
  -> lead capture and attribution
  -> secure front-end checkout
  -> processor approval + stored customer profile/vault
  -> one-click OTO/downsell sequence
  -> thank-you/onboarding page
  -> member-account creation where applicable
  -> Campaign Command admin/reporting
```

### Data model

The mature offer databases generally include:

- `leads`: name, email, phone, consent, source, affiliate and UTM data.
- `events`: page views, checkout starts, video engagement, CTA clicks, sales/refunds.
- `orders`: product, amount, status, gateway, transaction ID, response code/message.
- `gateway_profiles`: stored Authorize.Net profile IDs or NMI vault IDs.
- `refunds`: refund/void audit records.
- `chargebacks`: synchronized processor dispute records.
- `traffic_spend`: spend, clicks, impressions, source, notes.
- `automations` and `messages`: follow-up configuration, sends, failures, and opens where implemented.
- Offer-specific member account/session/content tables.
- `sync_state`: external reconciliation checkpoints.

### Campaign Command admin

The standard admin is the full Campaign Command interface used by QLabs and Digital WiFi. It contains:

- Overview KPIs and alerts
- Funnel/VSL reporting
- Payment attempts, approvals, declines, gateway messages
- Offer/product revenue
- Acquisition and attribution
- Leads with source/tracking
- Buyers, product history, refunds, and member activity
- Traffic spend, profit, refunds, and chargebacks
- Follow-up automation and email center

Do not replace it with a simplified dashboard. One Tap was initially given a simplified dashboard; that was corrected on December 3–7, 2026 by porting the full Campaign Command UI and APIs.

### Reporting definitions

- **Gross revenue:** sum of locally recorded `paid` orders in the selected reporting period.
- **Net revenue:** gross revenue minus synchronized refunds and chargebacks.
- **Attempts:** gateway charge records, including paid and declined records.
- **Approval rate:** approvals divided by attempts.
- **Buyers:** unique leads with at least one paid order.
- **Merchant totals can differ** because the merchant portal may use settlement date, batch date, gross processing volume, net deposits, fees, reserves, refunds, chargebacks, or multiple MID/DBA filters. Reconcile by unique transaction ID, amount, gateway, and processor timestamp—not headline totals.

## 4. Offer-specific operational details

### 4.1 WiFiCode

**Repository/folder:** `wificode`

**Production:** Vercel, `https://wificode.dev`

**Gateway:** Authorize.Net for the active flow. The code also contains internal CashTap gateway support and historical reconciliation logic. Do not switch gateways without explicit instruction.

**Database:** dedicated Neon Postgres. It must remain separate from every other offer.

**Funnel routes:** `/`, `/checkout`, `/oto1` through `/oto7`, `/thankyou`.

**Member area:**

- Account entry: `/member-login`
- Buyers create an account with the email used for an approved purchase.
- Password minimum is eight characters.
- Session cookie: `wifi_member`
- The server records member sessions and activity heartbeat data.
- Admin buyer rows can expand to show account creation, logins, total activity time, last activity, and recent sessions.

**Thank-you/onboarding:**

- Phone: `(206) 703-2153`
- Onboarding calendar: `https://cal.com/jon19/wificode-onboarding`
- Support/refunds: `support@kairostechnologylabs.com`
- The thank-you page includes a member-account creation CTA.

**Admin:** `/admin`. The current code uses admin PIN `67` and separate protected-lead PIN `0720`. Treat PINs as credentials and rotate through code/environment deliberately if changed.

**Important warning:** the current root README contains a legacy JVZoo webhook section. The owner has explicitly stated there must be no JVZoo integration. Do not configure or depend on that route. Audit/remove legacy JVZoo references only as a controlled, tested cleanup.

### 4.2 Digital WiFi / Wifi Digital System

**Repository/folder:** `digitalwifi`

**Production:** Vercel, `https://digitalwifi.dev` with redirects currently resolving to `https://www.digitalwifi.dev`.

**Active gateway:** NMI for the Digital WiFi purchase flow. Historical/migration support for Authorize.Net exists; refunds must route through the gateway recorded on the original order.

**Flow:**

`/` -> `/checkout` -> `/oto1` -> `/oto2` -> `/oto3` -> `/oto4` -> `/oto5` -> `/oto6` -> `/oto7` -> `/thankyou`

The first post-purchase page is **OTO1**, even if old assets or internal variables call a coupon variation a downsell. A true downsell is shown only after the buyer declines/skips its corresponding full-price offer.

**Normal front-end price:** `$17`.

**Known backend prices include:**

- OTO1 full: `$197`; OTO1 discount: `$97`
- OTO2 full: `$97`; OTO2 discount: `$47`
- OTO3 full: `$67`; OTO3 discount: `$37`
- OTO4 full: `$127`; OTO4 discount: `$97`
- OTO5 full: `$147`; OTO5 discount: `$47`
- OTO6 full: `$97`; OTO6 discount: `$47`
- OTO7 full: `$167`; OTO7 discount: `$67`

Verify `lib/products.mjs` before changing any price. Temporary `$1` tests must always be reverted in code, pushed, deployed, and checked live.

**Gateway behavior:**

- Initial checkout tokenizes the card with NMI and creates a customer vault/profile.
- OTOs use that saved profile for one-click purchases.
- Full billing address and CVV are collected on the initial charge.
- Declines must retain the exact NMI response code/message in the order record.
- Fraud rules should prevent abusive repeated attempts without blocking legitimate funnel upsells from the same IP/card.

**Fraud settings history:** aggressive daily card/IP attempt rules caused concern. Rules were relaxed so legitimate sequential funnel charges are not automatically denied. Never “hide” a decline; diagnose it by response code, user, attempt grouping, address/AVS/CVV, issuer message, and whether it was front-end or OTO.

**Thank-you/onboarding:** should use the same current phone and onboarding calendar as QLabs when requested by the owner. Verify live page constants before editing; do not trust old embedded source text.

**Admin:** full Campaign Command at `/admin`; current code PIN `67`, lead-data PIN `0720`. Buyer contact information was requested to be visible rather than hidden by order value.

**Reporting guardrail:** transactions above `$2,000` are excluded from Digital WiFi campaign reporting because they are separate high-ticket deals. Chargebacks are filtered by offer/order identity so another offer’s Zen cases do not leak into Digital WiFi.

### 4.3 QLabs / MoneyLabs

**Repository/folder:** `getqlabs`

**Production:** Vercel, `https://getqlabs.dev` with redirects currently resolving to `https://www.getqlabs.dev`.

**Active gateway:** Authorize.Net Accept.js with Customer Profiles/CIM for checkout and one-click upgrades. Historical NMI transactions/refunds remain supported. CIM must remain enabled in the Authorize.Net merchant account.

**Current catalog:**

| Route/product | Full price | Downsell |
|---|---:|---:|
| Front-end MoneyLabs | `$47` | — |
| OTO1 Done-For-You | `$197` | `$97` |
| OTO2 Automated Profits | `$97` | `$47` |
| OTO3 Instant Income | `$67` | `$37` |
| OTO4 Cyber Protection | `$127` | `$97` |
| OTO5 Autopilot Earnings | `$147` | `$47` |
| OTO6 High-Ticket Payout | `$97` | `$47` |
| OTO7 Reseller & License Rights | `$167` | `$67` |

**Flow:** `/` or `/fe` -> checkout -> `/oto1` … `/oto7` -> `/thankyou`.

**Critical historical failure:** checkout returned `there is no unique or exclusion constraint matching the ON CONFLICT specification`. That was a database/schema conflict, not an Authorize.Net gateway decline. Ensure migrations/unique indexes match every `ON CONFLICT` clause.

**Thank-you page:** this is the canonical custom thank-you/onboarding design reused as the basis for other offers. It contains congratulations, refund/support notice, phone/onboarding actions, member access, and bonus/training sections. Do not rebuild it from scratch; clone and minimally rebrand it.

**Member area:** QLabs includes buyer-account/member-session tracking similar to WiFiCode. Buyer account access must verify a paid QLabs order before account creation. Admin buyer rows expose member activity.

**Admin:** full Campaign Command at `/admin`. The repository README says PIN `67`; verify the live configured behavior before relying on a remembered PIN. Lead data historically used PIN `0720`, but the owner requested all buyer information be shown. Do not reintroduce value-based hiding.

### 4.4 CashTap AI

**Repository/folder:** `cashtapai`

**Hosting:** Vercel.

**Flow:** `/fe-e` -> `/checkout` -> `/oto1-e` … `/oto7-e` -> `/thankyou-e`.

**Gateway:** active new orders use Authorize.Net customer profiles. Historical NMI transactions/refunds and MX Merchant chargebacks remain reconciled. Every order stores its gateway, and refunds must go back through that original gateway.

**Catalog:**

- Front: `$17`
- OTO1: `$197`, discount `$97`
- OTO2: `$99`, discount `$47`
- OTO3: `$67`, discount `$37`
- OTO4: `$127`, discount `$79`
- OTO5: `$147`, discount `$47`
- OTO6: `$89`, discount `$47`
- OTO7: `$167`, discount `$67`

**Member area:** `/member-login`. Account creation verifies a paid CashTap order. The thank-you page has a “Create Your Account” CTA.

**Thank-you/onboarding:** current code replaces legacy details at runtime. It uses CashTap branding, phone `(206) 703-2153`, and a CashTap onboarding calendar under the `jon19` Cal.com account.

### 4.5 MoneyLabs NMI (replaced/shelved One Tap)

**Repository/folder:** `C:\Users\josh\OneDrive\Desktop-home Pc\moneylabs-nmi`

**GitHub:** `https://github.com/codelist99/moneylabs2`

**Hosting:** Render service ID `srv-dc91b1navr4c73cmddeg`, named `moneylabs2`, in Ohio with auto-deploy from the `moneylabs2` repository. Health check: `/`.

**Domain:** `https://get1tap.dev`. Apex and `www` are verified on Render. The domain name is retained even though the One Tap offer is shelved.

**Database:** dedicated Neon resource `moneylabs2-data`, connected to Render with `DATABASE_URL`. The old Render Postgres `onetap-db` is disconnected and preserved only as an archive; its free plan expires January 3, 2027.

**Current production flow:** the active site is now the exact MoneyLabs clone: `$47` front end, `/oto1` through `/oto7` with prices sourced from `lib/products.mjs`, then `/thankyou`. NMI Collect.js handles the first charge and creates the vault; subsequent accepted upgrades use one-click NMI vault charges. Any One Tap pricing or flow notes below this point are archived history and are not the current production configuration.

**Gateway:** NMI production.

**Checkout:** `/checkout/`, base `$67`, with three optional checkout additions:

- `vip`: `$27`
- `roadmap`: `$67`
- `empire`: `$147`

The cloned source offer’s public API reported no separate post-purchase funnel. These are order bumps/add-ons on checkout, not a fabricated OTO sequence. Do not invent missing upsell pages unless the owner supplies/approves them.

**Flow:** `/fb/` -> `/checkout/` -> `/thankyou/`.

**Thank-you page:**

- Exact QLabs-style page clone, rebranded to One Tap.
- Phone: `(808) 500-6015`
- Calendar: `/api/onboarding/schedule`, redirecting to `https://cal.com/moneylabs/30min`
- Support/refunds: `support@kairostechnologylabs.com`
- Welcome MP3: `assets/audio/onetap-welcome.mp3`
- Browser policy prevents guaranteed unmuted autoplay on a newly loaded page. The current approved behavior uses a prominent play control/fallback. A VSL-style muted-autoplay experiment was explicitly reverted.

**Welcome email:** sent through Resend after approval. Current sender configuration used a verified `mail.digitalwifi.dev` sender domain. The email links to the One Tap thank-you page and onboarding.

**Admin:** `https://get1tap.dev/admin`, PIN `127`. It now uses the standard Campaign Command UI. Full contact data is visible. The missing `email-center.js` and `email-tutorial.js` assets were restored on December 7, 2026.

**Known admin limitation:** the Email Center reporting endpoint works and displays welcome-email activity, but manual campaign sending currently returns “not enabled for One Tap yet.” Do not claim bulk campaign sending is finished until `/api/admin/email-send` is properly implemented with consent/unsubscribe tracking.

**Last verified One Tap transaction state (December 7, 2026):** four unique paid NMI transaction IDs totaling `$268`; ten declined records totaling `$952`; no duplicate paid transaction IDs. This snapshot will change with traffic.

### 4.6 BuildMyStore Shopify app

**Repository/folder:** `wificode\storebuilder`

**GitHub:** `https://github.com/codelist99/storebuilder`

**Production:** Vercel project `storebuilder`, domain `https://www.buildmystore.dev`.

**Shopify app:**

- Name: `Buildmystore`
- Public app owned by Kairos Technology Labs
- Application URL: `https://www.buildmystore.dev/api/shopify/launch`
- OAuth callback: `https://www.buildmystore.dev/api/shopify/callback`
- Non-embedded app
- Admin API version: `2026-10`
- Scopes: products, themes, content, files, and publications read/write
- Mandatory privacy webhooks and app-uninstalled webhook are configured in `shopify.app.toml`

**Security review work completed:**

- Expiring access tokens enabled.
- Declared allowed sources configured.
- IP allowlist enabled after testing recent API traffic.
- Allowed networks entered included ASNs `16509`, `14618`, and `7018`, limited to the United States.
- The test showed zero Admin API requests would be blocked before the allowlist was enabled.

**Review history/status:** Shopify previously paused review because installation repeatedly returned reviewers to onboarding instead of the app interface. That install/launch flow was repaired. On December 3, 2026, app version `buildmystore-10` was active and the listing had been resubmitted. The latest observed review page said the submission was received and Shopify was assigning a reviewer. Verify the current Partner Dashboard rather than assuming approval.

**Expected install behavior:** after successful OAuth, the app shows “Shopify app connected,” the connected `.myshopify.com` store, “Continue building my store,” and “Return to Shopify admin.” It must not loop back to onboarding after installation.

**Important:** the older README’s “still required” list is partially stale because several security/review items were subsequently completed. Inspect current code, Shopify Partner status, active version, and live test store before deciding what remains.

### 4.7 Make Me Lean

**Repository/folder:** `makelean`

**GitHub:** `https://github.com/codelist99/makelander1`

**Production:** Vercel project `makelean`, `https://makemelean.app`.

**Current scope:** first-page opt-ins are stored in a dedicated database and displayed in the offer admin. Before changing the landing form, verify that it continues posting to the lead API and that the admin shows the captured record.

### 4.8 Emerald City Investors

**Repository/folder:** `sellyourhome`

**GitHub:** repository is still named `nexushomes`; the product/brand is Emerald City Investors.

**Production:** Vercel project still named `nexushomes`, domain `https://emeraldcityinvestors.com`.

**Brand rules/current content:**

- Emerald City branding/logo must be used across every page.
- Phone: `(425) 949-4039`.
- Seattle and surrounding areas only.
- Sacramento/California content and region cards were explicitly removed.
- All internal links must remain on `emeraldcityinvestors.com` and preserve the corresponding path. No link should send visitors to `nexushomeoffers.com`.
- Footer business/address/disclaimer blocks called out by the owner were removed.
- Forms store leads in dedicated Neon Postgres and must redirect/complete rather than spin indefinitely.
- Admin is `/admin`; live access depends on the Vercel `ADMIN_PIN` environment value. Do not hardcode or guess it.

## 5. Thank-you page standard

QLabs is the canonical design reference unless the owner says otherwise.

A production thank-you page should include:

1. Confirmation that the order completed.
2. Correct product branding and no stale source-offer names.
3. Current support/refund email.
4. Current phone number.
5. Current onboarding calendar.
6. Member-account CTA when the offer has a member area.
7. Training/bonus material preserved from the approved clone.
8. Privacy, terms, refund, compliance, and earnings links pointing to the current domain.
9. Page-view and CTA tracking.
10. A matching welcome email linking back to the same thank-you/onboarding content.

### Dynamic/source-page warning

Several thank-you pages are large mirrored HTML snapshots containing stale text inside serialized framework data. Runtime replacement scripts currently repair some of it. When changing branding:

- Search both visible HTML and escaped strings such as `https:\u002F\u002F...`.
- Search runtime-generated DOM after load, not only the source file.
- Check mobile layout.
- Do not remove the approved training/bonus sections while fixing the header/callout.

## 6. Member-area standard

Where member access exists:

1. Account creation must verify an approved purchase by email.
2. Never grant access only because someone reached the thank-you URL.
3. Passwords must be salted/hashed.
4. Sessions must be signed, HTTP-only, secure in production, and expire.
5. Entitlements come from paid products in the local offer database.
6. Member activity may be shown in admin, but must remain scoped to the correct offer.
7. A buyer from one offer must not gain access to another offer’s member area.

## 7. Payment and gateway rules

### Authorize.Net

Required variables usually include:

- `AUTHORIZE_NET_ENV`
- `AUTHORIZE_NET_API_LOGIN_ID`
- `AUTHORIZE_NET_TRANSACTION_KEY`
- `AUTHORIZE_NET_PUBLIC_CLIENT_KEY`
- `AUTHORIZE_NET_SIGNATURE_KEY` where reconciliation requires it

Accept.js handles tokenization. One-click upgrades depend on Customer Profiles/CIM. Never log raw card data or store PAN/CVV.

### NMI

Required variables:

- `NMI_ENV`
- `NMI_PUBLIC_KEY`
- `NMI_PRIVATE_KEY`

Collect.js/hosted fields tokenize card data. Initial charges create the customer vault when the funnel needs one-click upgrades. Refunds use the original NMI transaction ID.

### Decline analysis

Always split declines by:

- Front-end versus each OTO/downsell
- Unique people versus repeated attempts
- Unique card versus repeated card
- IP concentration
- Response code/message
- AVS/CVV/address completeness
- Issuer decline versus fraud-rule decline versus application/system failure

Do not call database errors, missing constraints, expired sessions, or reporting failures “bank declines.” Do not suppress a processor decline from the buyer; display a useful message while retaining the detailed processor response privately.

## 8. Email, automation, and open tracking

Mature offers use Resend with a verified sending domain. Typical variables:

- `RESEND_API_KEY`
- `EMAIL_FROM`
- Optional relay variables such as `EMAIL_RELAY_URL` and `EMAIL_RELAY_SECRET`

Rules:

- Purchase emails are transactional and should send after processor approval.
- Marketing sequences require recorded consent and unsubscribe handling.
- Store provider message IDs and delivery status.
- Open tracking is approximate because clients may block/proxy images.
- A zero-open result does not alone prove mail went to spam; verify provider acceptance, DNS authentication, delivered/bounced status, suppression lists, content, and recipient tests.

## 9. Deployment procedures

### Vercel projects

1. `cd` to the exact offer repository.
2. Confirm `.vercel/project.json` matches the intended project ID/name.
3. Run `git status`, tests, and syntax checks.
4. Verify required environment names exist in Production, Preview, and Development as appropriate.
5. Push the intended commit or deploy through the linked project.
6. Verify the custom domain, not only the generated Vercel URL.
7. Test `/api/health` or the offer’s equivalent.
8. Test admin login plus report/leads/orders endpoints.
9. Test checkout config without charging.
10. Inspect Vercel logs for 4xx/5xx/runtime errors.

### MoneyLabs NMI on Render

1. Work only in `C:\Users\josh\OneDrive\Desktop-home Pc\moneylabs-nmi`.
2. Push to `https://github.com/codelist99/moneylabs2` main; Render auto-deploys.
3. Confirm Render health is green at `/`.
4. Verify `get1tap.dev` serves the new commit.
5. Confirm `DATABASE_URL` points to `moneylabs2-data`, never QLabs or the archived One Tap database.
6. Verify NMI, database, and email flags are all true.
7. Verify `/admin`, `/checkout`, `/oto1` through `/oto7`, `/thankyou`, and `/member-login`.

## 10. Required environment ownership

Each offer needs its own:

- `DATABASE_URL` and, when used, `DATABASE_URL_UNPOOLED`
- `SESSION_SECRET`
- App/public URL variables
- Gateway credentials appropriate to that offer
- Admin credentials/PIN configuration
- Email configuration
- Chargeback/processor reconciliation configuration

Never copy an entire environment between offers. If a merchant account intentionally serves more than one offer, copy only the explicitly approved gateway variables and still keep separate databases, app secrets, and reporting.

## 11. Production verification checklist

Run this after any meaningful offer change:

### Sales page and tracking

- [ ] Correct domain and branding
- [ ] No source-domain links
- [ ] No JVZoo references/integration
- [ ] Lead form saves exactly one usable lead
- [ ] Affiliate/UTM parameters persist into checkout/order records
- [ ] Page views and CTA clicks appear in admin

### Checkout

- [ ] Correct gateway and environment
- [ ] Correct normal prices, not `$1` test prices
- [ ] All required contact/address/card fields present
- [ ] Tokenization loads successfully
- [ ] Duplicate-submit protection works
- [ ] Application/reporting failure cannot create a false processor decline
- [ ] Approved transaction ID is unique and stored

### OTO/downsell flow

- [ ] Correct next route for Yes and No/skip
- [ ] Yes charges the correct product/price once
- [ ] No does not charge and goes to the correct next/downsell page
- [ ] Saved profile/vault belongs to the same buyer/session
- [ ] Final route reaches the approved thank-you page

### Thank-you/member/email

- [ ] Correct phone/calendar/support information
- [ ] Member creation verifies paid purchase
- [ ] Welcome email sends and links to the correct page
- [ ] No broken mobile layout or 404 assets

### Admin

- [ ] Login works
- [ ] Overview/report/orders/leads/buyers endpoints return 200
- [ ] Full buyer data is displayed where requested
- [ ] Revenue uses paid orders only
- [ ] Refunds/chargebacks are not double-counted
- [ ] Unique paid transaction IDs reconcile with the merchant portal

## 12. Current unresolved issues and active investigations

1. **Merchant versus app revenue mismatch:** the owner reported one app showing about `$6,000` while the merchant showed `$3,280`. The exact app, merchant portal, and selected date range were not yet supplied. One Tap was ruled out: its December 7 snapshot was `$268`. Digital WiFi Dec 1–7 was `$498`, and Nov 1–Dec 7 was `$39,343`, so neither matched the reported `$6,000` at the time checked. Continue only after obtaining a screenshot/URL/date range, then reconcile unique transaction IDs.
2. **One Tap Email Center:** read/reporting works; manual campaign sending is not implemented.
3. **One Tap Render Postgres:** verify that the database is no longer on an expiring free plan.
4. **BuildMyStore:** review was resubmitted and pending reviewer assignment at last check. Check the Partner Dashboard for current status and new action items.
5. **Legacy/stale references:** mirrored pages and some READMEs still contain old source brands, links, or JVZoo text. Do not make broad replacements without checking runtime HTML and funnel behavior.

## 13. First steps for any new agent

When the owner says “read the super README,” do this in order:

1. Read this entire file.
2. Identify the exact offer/domain in the request.
3. `cd` into its dedicated repository.
4. Read that repository’s current README, `package.json`, deployment config, and relevant server/database files.
5. Run `git status`; preserve existing work.
6. Inspect the live domain read-only before editing.
7. Confirm gateway, database, and deployment ownership.
8. State the evidence-backed diagnosis before making risky changes.
9. Implement the smallest scoped fix.
10. Test locally, deploy to the correct project, and verify production end-to-end.

## 14. What “finished” means

A task is not finished because code was edited or pushed. It is finished only when:

- The correct repository contains the intended change.
- Tests/syntax checks pass.
- The correct production deployment contains that commit.
- The custom domain serves it.
- Required APIs/assets return successfully.
- Checkout/reporting/admin/member/email behavior is verified in proportion to risk.
- Normal prices and production credentials remain correct.
- No unrelated offer was changed.
- The owner receives the exact link and any remaining limitation is disclosed.

