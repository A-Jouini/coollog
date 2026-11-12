# Bared: Product Requirements Document

| | |
|---|---|
| **Product** | Bared, a B2B marketplace for cold-room space in Tunisia |
| **Owner** | Aziz, Team Leader, Enactus ESPRIT ICT 2026/27 |
| **Version / date** | v1.0 draft, 12 Nov 2026 |
| **Status** | Ready for build. Several inputs are assumptions (section 15) and must be validated in the pilot. |
| **Sources** | `reference/bared-problem-study.md` (evidence), `reference/bared-prototype.html` (UX prototype), `data/providers.csv` (42 potential listers) |

**Evidence labels used in this document.** *Sourced* = stated in the problem study with a link there. *Assumption* = a working number or rule chosen by the team, not yet validated. *Target* = a goal to calibrate after the pilot. Nothing labelled Assumption or Target should be shown to users as fact.

---

## 1. Summary

Bared lets people who need cold storage (**seekers**) find and book space in cold rooms that have room to spare (**owners**), and gives both sides the paper trail Tunisian anti-speculation rules demand. It is asset-light: Bared never owns goods, never owns rooms, and in year 1 never holds customer money.

**One-line pitch.** Find cold space by crop, temperature and region, book it by the tonne-month, and keep a compliant per-tenant stock record automatically.

**Why this design.** The study found the pain is documented but the supply gap is not measured, and that regulation is both the main barrier (owners fear being accused of speculation) and the strongest reason for the product to exist (a documented rental looks like a service, not hoarding). So the product leads with **compliance records and measurement of idle capacity**, and treats price and payments conservatively.

### 1.1 Goals
1. Let a seeker find a suitable room and request a booking in under 3 minutes on a mid-range phone.
2. Let an owner list a room in under 5 minutes and handle requests without leaving the app.
3. Generate, for every booking, a contract, an intake and release record, and a per-tenant stock ledger exportable for authorities.
4. Measure real idle capacity by room and month, so the team learns whether the central supply claim is true.
5. Run a pilot (section 13) that answers the ten open questions in section 15 with real data.

### 1.2 Non-goals (v1)
- Owning or operating cold rooms, trucking, or trading produce. Never take title to goods.
- Holding customer funds, escrow, or credit to suppliers (payments licensing and counterparty risk, see risks R9 and R12).
- Consumer (B2C) users. B2B only.
- Real-time IoT temperature monitoring (manual logs only in v1; logger integration is later).
- Native iOS/Android apps. v1 is a mobile-first PWA.
- Legal advice or any claim that using Bared satisfies the law. Compliance outputs are record-keeping aids pending a legal opinion (open question Q3).

---

## 2. Problem and evidence

Condensed from the problem study (links and caveats are there).

- **Pain is documented.** Officials, the farmers' union (UTAP) and press call Tunisian storage "insufficient". Four distinct pains appear: no room at the right time (potatoes, Nabeul citrus), rooms full so stock cannot move (Kebili dates, April 2026), unreliable rooms (power cuts, summer 2026), and the long tail of micro-owners. *Only the first and part of the second fit a space-sharing marketplace.*
- **Supply is a long tail.** 784 cold stores, 590 with fewer than 10 staff (IIR, Oct 2016); capacity about 1.6M m3 (2014) to 2.4M m3 (2018), private share about 89%. Nothing newer was found. *Sourced, old.*
- **Idle capacity is unproven.** No national utilisation figure was found. The "50-60% utilisation" figure is unverified.
- **Regulation shapes behaviour.** A Ministry of Commerce cold-store registry has been mandatory since 16 Aug 2021; Decree-law 14 of 2022 on illicit speculation requires contracts, registers, storage sheets and invoices; penalties include prosecution and seizure. *Sourced; whether renting space to third parties changes an owner's duties is unconfirmed.*
- **No Tunisian price benchmark.** The prototype's 38-95 DT per tonne-month and the 10% owner-side commission are **assumptions**.

**Design consequence.** The first release must (a) make listing safe-looking and quick for owners, (b) produce records, and (c) collect occupancy and price data from day 1.

---

## 3. Users and roles

| Role | Who | Core need | Success looks like |
|---|---|---|---|
| **Seeker** | Growers and cooperatives, packers and exporters, traders, food processors, hotels/restaurants/caterers (B2B), fishing and dairy operators | Find space near the harvest, right temperature, fair price, no surprises | Booking confirmed, goods stored at the right temperature, receipt and records in hand |
| **Owner** | Owners of cold stores, packhouses and dairies with seasonal gaps; operators of freezers | Fill idle months without legal or quality risk; get paid | Requests that fit, a clear record of each tenant, income they can see |
| **Verifier** (Bared field agent) | Enactus member or partner | Check a room exists and matches its listing | Verification badge issued with photos and date |
| **Admin** (Bared ops) | Core team | Moderate, resolve disputes, watch metrics | Queue cleared, KPIs visible, data exportable |

A user may be both seeker and owner (the prototype's role switch is kept). Accounts belong to an **organisation** (business), not just a person. Several staff can act for one organisation.

### 3.1 Primary scenarios
- **S1. Potato cooperative, Nabeul.** Needs 60 t of 2-8 C space for 4 months from harvest. Filters by product, temperature and governorate, compares three rooms, requests one, gets confirmation, delivers goods, owner weighs in and logs temperature, cooperative downloads its stock record.
- **S2. Date packhouse, Tozeur.** Lists 90 t capacity with 60 t used; sets availability by month; accepts only verified tenants; sees monthly occupancy and income.
- **S3. Hotel group.** Needs a small freezer lot for 2 months; searches frozen rooms in Greater Tunis.

---

## 4. Product principles

1. **Compliance first.** Every booking produces records. Lead with this when speaking to owners.
2. **Asset-light.** Never take title to goods, never hold supplier credit, no cash float in year 1.
3. **Measure first.** Every room-month of availability and occupancy is data; log funnel events.
4. **Mobile first, low bandwidth.** Usable on mid-range Android over weak networks.
5. **Trilingual from day 1.** French (default), Arabic (RTL), English.
6. **Trust is explicit.** Verification tiers are visible; unverified is labelled, never hidden.
7. **Honest numbers.** Prices and estimates are labelled as the owner's price or an estimate.

---

## 5. Scope and release slices

MoSCoW per slice. Slices map to the build passes in `MASTER_PROMPT.md`.

| Capability | v0.1 Internal alpha | v0.5 Pilot | v1.0 Public launch | Later |
|---|---|---|---|---|
| Accounts, organisations, roles | Must | Must | Must | SSO for cooperatives |
| Room listing with availability by month | Must | Must | Must | Pallet pricing, tiers |
| Search and filters, room detail | Must | Must | Must | Map view, saved searches |
| Booking request / confirm / decline / cancel | Must | Must | Must | Recurring bookings |
| Intake (weigh-in, temperature, photos) and release | Should | Must | Must | Mobile offline queue |
| Contract PDF and per-tenant ledger, CSV/PDF export | Should | Must | Must | Registry-format export if confirmed |
| Verification tiers and admin queue | Should | Must | Must | Third-party certificate checks |
| Notifications (in-app, email, WhatsApp/SMS) | Could | Must | Must | Templates by event |
| Ratings and issue reporting | Won't | Should | Must | Dispute mediation tooling |
| Temperature logs (manual) | Won't | Should | Must | Logger integration |
| Occupancy analytics and KPI dashboard | Should | Must | Must | Benchmarks per crop |
| Commission tracking and invoice records | Won't | Should | Must | Online payments via licensed PSP |
| Online payments / escrow | Won't | Won't | Won't | Only with licensed partner |

---

## 6. Functional requirements

IDs are stable; use them in tickets, tests and commit messages. "AC" = acceptance criteria.

### E1. Accounts and organisations
- **E1.1** Sign up and sign in with email plus password, and phone OTP when an SMS provider is configured. AC: a new user reaches the role chooser in under 1 minute; sessions persist; password reset works.
- **E1.2** Each user belongs to one or more organisations with a role (`owner_admin`, `staff`). AC: staff can act for the organisation; an outsider cannot read its private data (verified by automated policy tests).
- **E1.3** Organisation profile: legal name, type, governorate, tax ID (matricule fiscal) optional at signup and required for Tier 2 verification, contact phone, language preference.
- **E1.4** Global role switch "I need space / I have space" as in the prototype; a user without a listed room sees an onboarding prompt in owner mode.

### E2. Verification tiers
| Tier | Label | Requirement |
|---|---|---|
| 0 | Unverified | Phone or email confirmed |
| 1 | Documents | Tax ID plus registry declaration reference (where applicable) and, if the room handles food requiring approval, the certificate upload. Reviewed by an admin |
| 2 | Site-verified | Verifier visited, photos and temperature reading recorded |
- **E2.1** Owner uploads documents (PDF/JPG); admin approves or rejects with a reason. AC: status and reason visible to owner; audit log entry written.
- **E2.2** Listings may require a minimum tier set by the owner for tenants (e.g. "Tier 1 tenants only").
- **E2.3** Which documents are legally required for pure cold storage is unconfirmed (Q9); the document types are configurable by admin, not hard-coded.

### E3. Room listing (owner)
Fields (carried over from the prototype, extended):
- Name, governorate, city/address, optional map pin.
- `kind`: chilled or frozen; temperature range `tmin`/`tmax` in C; capacity in tonnes (pallet count optional).
- Products accepted (potatoes, vegetables, fruit, dates, citrus, fish, dairy, meat, other); minimum lot (t) and minimum duration (months).
- Price in DT per tonne-month (owner-set), with an optional note on what is included (handling, electricity, loading).
- Backup power: none, generator, solar. Temperature logger on site: yes/no. Registry declared: yes/no (reference number optional).
- **Availability by month**: for each month of a rolling 24-month horizon, free tonnes. Default derives from capacity minus declared own use minus reserved bookings.
- Photos (up to 8), opening hours, notes, phone for coordination.
- **E3.1** Create, edit, pause, and archive a room. AC: a paused room is invisible to search; open bookings remain valid.
- **E3.2** "Own use" can be changed monthly; changes are recorded with timestamp (feeds idle-capacity analytics).
- **E3.3** Validation: tmin < tmax; frozen implies tmax <= -15 C is a warning not a block (Assumption: thresholds editable by admin); price > 0; capacity > 0.

### E4. Search and discovery (seeker)
- **E4.1** Filters: product, kind, governorate, required temperature window, max price, backup power, registry declared, minimum verification tier, required tonnes and period (checks availability for every month in the period).
- **E4.2** Sort by lowest price, most free space, nearest governorate, highest rating.
- **E4.3** Results show temperature bar, free tonnes for the selected period, price, badges (tier, backup, registry). Empty state suggests widening filters and offers "notify me" (stored as a saved request).
- **E4.4** Room detail: photos, details, availability calendar, owner organisation and tier, reviews, booking estimate.
- AC: search returns in under 1 s for 1,000 rooms in tests (Target); works at 360 px width; filter state survives refresh.

### E5. Booking lifecycle
The seeker requests; the owner confirms; goods arrive and are recorded; goods leave and the space frees.

**States:** `requested` -> `confirmed` -> `stored` -> `released`; side exits `declined`, `cancelled`, `expired`, `disputed`.

| From | To | Actor | Rule |
|---|---|---|---|
| (new) | requested | Seeker | Free tonnes must cover the request for every month; stores product, tonnes, start, months, price snapshot, purpose declaration |
| requested | confirmed | Owner | Within 72 h (Assumption, configurable) else auto `expired`; reserves capacity |
| requested | declined | Owner | Reason optional; no capacity reserved |
| requested/confirmed | cancelled | Seeker or Owner | Cancellation window and reason recorded; policy configurable |
| confirmed | stored | Owner | Intake record: weighed tonnes, room temperature, photos, note; issues receipt |
| stored | released | Owner (seeker confirms) | Release record: temperature, note, photos; frees capacity |
| any open | disputed | Seeker or Owner | Raises an issue; admin notified; ledger entries become read-only |

- **E5.1** Capacity is computed per month: `free = capacity - own_use - sum(tonnes of confirmed and stored bookings overlapping that month)`. A request or confirmation that makes any month negative must be rejected atomically (no overbooking under concurrency; tested).
- **E5.2** Price is snapshotted at request time. Total estimate = tonnes x months x price. The estimate is labelled as an estimate.
- **E5.3** Every transition writes an immutable event (who, when, from, to, payload).
- **E5.4** Extension: seeker requests extra months; same flow on the delta.
- **E5.5** Purpose declaration at request: the seeker states the product, origin or ownership type (e.g. own harvest, purchased, third-party) in a controlled list. This supports the paper trail; it is not a legal determination.

### E6. Compliance ledger, contracts and exports
- **E6.1** On confirmation, generate a booking contract (PDF) from a standard template with both parties' details, product, tonnes, period, price, responsibilities, temperature commitments and cancellation terms. Template text is a placeholder pending legal review (Q3). AC: PDF available in all three languages (French authoritative).
- **E6.2** Per-owner, per-tenant stock ledger: date, movement (in/out), product, tonnes, temperature, reference. Running balance per tenant and per room.
- **E6.3** Exports: CSV and PDF for a period, per room or per tenant. If the registry's format is confirmed (Q3) add a matching export.
- **E6.4** Storage and invoice records: store invoice number and date entered by the owner; optional upload. (E-invoicing integration is later; the e-invoicing rules need confirmation.)
- **E6.5** Audit log is append-only and not editable by any role except through a documented correction event.

### E7. Pricing, commission, payments
- **E7.1** v1: payment happens **outside** the platform (bank transfer or cash) between the parties. Bared records the agreed total and marks "payment received" by the owner.
- **E7.2** Commission: configurable take rate on confirmed bookings, default 10% owner-side (Assumption; test 5%, 10% and a flat listing fee in the pilot). The platform records commission due per booking and issues a monthly statement to the owner.
- **E7.3** Future: online payment through a licensed payment provider or bank partner (rules for payment institutions changed in Sep 2026, Q10); behind a `PaymentProvider` interface so it can be added without schema changes.

### E8. Messaging and notifications
- **E8.1** Per-booking message thread (text, attachments), visible to both parties and admins.
- **E8.2** Notifications on: request received, confirmed/declined, expiring soon, intake recorded, release recorded, document reviewed, dispute opened. Channels: in-app and email in v0.5; WhatsApp or SMS via a provider interface when a provider is chosen (Tunisian provider selection is an open task).
- **E8.3** Users set channel and language preferences; templates exist for fr, ar, en.

### E9. Temperature logs
- **E9.1** Owner or verifier records readings (value, time, note) per room; seeker can see logs for the period of their booking.
- **E9.2** Out-of-range readings (outside the room's declared range) flag the room and notify the owner; repeated flags lower a room's quality indicator (shown only to admins in v0.5).

### E10. Ratings and issues
- **E10.1** After release, both parties can rate (1-5) and comment. Ratings are shown after both submit or after 14 days.
- **E10.2** Issue reports (quality, temperature, delay, payment) create an admin ticket linked to the booking.

### E11. Admin console
- Verification queue; listing moderation; booking and dispute viewer; user and organisation search; configuration (commission, expiry hours, document types, thresholds); KPI dashboard; data export; announcement banner.
- **E11.1** Role-based access (`admin`, `verifier`). Every admin action is logged.

### E12. Analytics and measurement
- **E12.1** Track events: sign-up, room created, room viewed, search, request, confirm, intake, release, rating. No third-party ad trackers.
- **E12.2** **Idle-capacity report**: for each room and month, capacity, own use, reserved, stored, idle share. This is the key evidence the team still lacks (Q2).
- **E12.3** Price discovery report: distribution of listed and booked prices by crop, governorate and month (feeds Q1).

### E13. Internationalisation, accessibility, performance
- **E13.1** All strings externalised; fr default, ar with full RTL layout, en. Dates, numbers and DT currency formatted per locale. Temperature in C; weights in tonnes (kg for intake input).
- **E13.2** WCAG 2.1 AA target for core flows; keyboard operable; visible focus; labels on inputs.
- **E13.3** Performance Targets on a mid-range Android over throttled 3G: LCP under 3 s on search; initial JS under 200 KB gzipped on the main routes.
- **E13.4** PWA: installable, caches shell and recent results, shows clear offline state; booking actions queue is Later.

---

## 7. Data model (logical)

Postgres. All tables have `id` (uuid), `created_at`, `updated_at`. Row-level security on every table.

| Entity | Key fields | Notes |
|---|---|---|
| `profiles` | user id, name, phone, locale | One per auth user |
| `organisations` | legal name, type, tax_id, governorate, verification_tier, phone | Business account |
| `memberships` | user, organisation, role | Many to many |
| `verification_documents` | org, type, file path, status, reviewer, reason | Private storage bucket |
| `rooms` | org, name, governorate, city, geo, kind, tmin, tmax, capacity_t, price_dt_tm, products[], min_lot_t, min_months, backup, logger, registry_declared, registry_ref, status | Prototype fields plus extensions |
| `room_months` | room, month, own_use_t | Monthly own-use override; free tonnes derived |
| `room_photos` | room, path, order | |
| `bookings` | room, seeker org, product, purpose, tonnes, start, months, price_snapshot, total_estimate, status, commission_rate, commission_due | |
| `booking_events` | booking, actor, from, to, payload, at | Append-only |
| `intakes` / `releases` | booking, tonnes, temperature, photos, note, at | Intake issues receipt |
| `ledger_entries` | room, tenant org, booking, movement, tonnes, balance, at | Append-only |
| `contracts` | booking, language, file path, version | |
| `messages` | booking, sender, body, attachments | |
| `temperature_logs` | room, value, at, recorded_by | |
| `ratings` | booking, rater org, score, comment | |
| `issues` | booking, reporter, category, status | |
| `notifications` | user, type, channel, payload, sent_at | |
| `saved_requests` | seeker, filters json | "Notify me" |
| `audit_log` | actor, action, entity, before/after | Append-only |
| `config` | key, value | Commission, expiry hours, thresholds |

**Derived view:** `room_month_availability(room, month, capacity, own_use, reserved, stored, free)`.

**Prototype carry-over.** The prototype stores rooms with: name, gov, city, kind, tmin, tmax, cap, used, price, products, backup, reg, phone, notes; and bookings with: roomId, product, tonnes, start, months, priceTM, total, status (requested, confirmed, stored, completed, declined, cancelled), note, checkin (tonnes, temp, note, at), release (temp, note, at). The prototype's `completed` becomes `released`; `used` becomes monthly `own_use_t`.

---

## 8. Non-functional requirements

- **Security.** Row-level security on all tables with automated tests for each role; least-privilege service keys never in the client; private buckets for documents; rate limiting on auth and messaging; input validation on server; dependency and secret scanning in CI; no secrets in the repo.
- **Privacy.** Collect the minimum personal data. Law 2004-63 is in force and a replacement bill was in committee (Feb 2026); confirm obligations including any approval needed to host data abroad and the hosting region before launch (Q3). Provide data export and deletion on request. Consent text in fr/ar.
- **Reliability.** Daily backups with a tested restore; migrations are reversible; health endpoint; error tracking.
- **Observability.** Structured logs, error monitoring, uptime check, product event pipeline.
- **Concurrency.** Booking confirmation uses database-level constraints or transactions so two owners/requests cannot over-reserve.
- **Maintainability.** Typed end to end; migrations in version control; seed script; ADRs for decisions; student-friendly README.
- **Cost.** Target of free-tier or low-cost hosting for the pilot (Assumption; verify current plan limits when deploying).

---

## 9. Technical direction (recommended, changeable by ADR)

- **App:** Next.js (App Router) with TypeScript, Tailwind CSS and shadcn/ui, PWA.
- **Backend:** Supabase (Postgres, Auth, Row Level Security, Storage, Realtime) with migrations via the Supabase CLI.
- **i18n:** `next-intl` with fr/ar/en and RTL.
- **Validation:** Zod shared between client and server.
- **Tests:** Vitest (unit and policy tests against local Postgres), Playwright (end-to-end, including Arabic/RTL and mobile viewport).
- **PDF:** server-side generation with a library supporting Arabic shaping and RTL (to be verified in Pass 5).
- **Email/notifications:** provider interface; start with one email provider; WhatsApp or SMS provider chosen later.
- **Hosting:** Vercel for the app (or equivalent) and Supabase cloud in an EU region; confirm free-tier limits and data-law implications.
- **CI:** GitHub Actions: typecheck, lint, unit tests, policy tests, e2e smoke, build.

Rationale: one repo, one language, row-level security gives strong multi-tenant isolation with little code, and the team (students) can maintain it.

---

## 10. UX requirements

- Preserve the prototype's strengths: role switch, temperature range bars, price in DT per tonne-month, estimate line, status stepper, receipt text.
- Four main screens per role. Seeker: Find, My bookings. Owner: My rooms, Requests, Earnings.
- Every list has loading, empty and error states. Every destructive action asks for confirmation inside the page (no browser dialogs).
- Design identity: cold-room ledger feel (slate-teal for cold, amber for price), light and dark themes, large tap targets (44 px).
- Copy is plain French first; Arabic is written natively, not machine-pasted (review by a native speaker before launch).

---

## 11. KPIs

North star: **tonne-months stored through Bared per month** (Target to calibrate).

| Layer | Metric | Initial Target (calibrate) |
|---|---|---|
| Supply | Rooms listed and verified (Tier 1+); share with availability updated in last 30 days | 15-20 owners interviewed and 10 rooms live in pilot |
| Demand | Seekers registered; searches per week; request rate per search | tracked, no target until baseline |
| Conversion | Request to confirmed (%); median time to owner response | under 24 h median |
| Throughput | Tonne-months stored; bookings completed | pilot baseline |
| Quality | Out-of-range temperature readings per 1,000 logs; dispute rate; average rating | dispute rate under 5% |
| Money | Listed vs booked price by crop; commission due | informs Q1 and Q4 |
| Evidence | Idle share by room-month | answers Q2 |

Break-even logic from the study: break-even tonne-months per month = fixed cost / (price x take rate); at 65 DT and 10%, about 385 tonne-months per month for 2,500 DT of monthly fixed cost, rising to about 556 if variable costs are 2 DT per tonne-month. These are model outputs on assumed prices.

---

## 12. Compliance and legal stance

- Bared produces records; it does not certify legality. A legal opinion is required before public launch (Q3) on: the owner's duties when renting space; Bared's status as a storage intermediary; contract template; data hosting.
- Keep a **terms of use** that prohibits using the platform to hoard goods for speculative price manipulation; the purpose declaration (E5.5) and admin ability to suspend accounts support this.
- Payments are off-platform in v1 to avoid licensing issues.
- The Enactus association's legal capacity to trade is unconfirmed; plan the legal entity (for example a startup under the Startup Act label) before collecting commission.

---

## 13. Pilot plan

- **Where and what.** Nabeul/Cap Bon (potatoes, citrus) and Kebili/Tozeur (dates in season), plus Greater Tunis for processors and traders.
- **Before code is final.** Run the interviews in Q4 and Q5 (15-20 owners, 15-20 seekers) and collect 3-5 real price quotes (Q1). Use `data/providers.csv` as the outreach list (it is an outreach CRM seed, not a public directory; contact owners before listing them).
- **Gates.** (G1) At least 8 owners say they would list under the proposed terms. (G2) At least 10 seekers have a concrete near-term need. (G3) A legal opinion exists. If G1 or G2 fail, reposition as "find space" (a directory with request forwarding) and drop commission.
- **Success after 3 months.** Rooms live with monthly availability maintained, first bookings completed end to end with records, idle-capacity report produced for at least 10 rooms.

---

## 14. Risks and product mitigations

| ID | Risk | Mitigation in product |
|---|---|---|
| R1 | Owners refuse to list: fear of speculation exposure | Per-tenant ledger, contracts, registry reference field, minimum tier for tenants, legal opinion |
| R2 | Idle capacity is smaller than assumed | Idle-capacity report from day 1; fallback to "find space" positioning |
| R3 | Disintermediation after first match | Records, receipts, ratings and temperature logs live in Bared; commission statement; value-add features |
| R4 | Prices lower than assumed | Price discovery report; per-booking minimum; flat-fee test |
| R5 | Seasonality leaves long idle months | Multi-crop mix; month-level availability; planning in annual tonne-months |
| R6 | Quality and liability disputes | Intake photos, temperature logs, standard terms, dispute flow |
| R7 | Missing sanitary approvals at listing rooms | Tiered verification with document upload |
| R8 | Data protection rule changes | Data minimisation, deletion/export, review at launch |
| R9 | Payments need a licence | Off-platform payments in v1, `PaymentProvider` interface |
| R10 | Competition from public programmes | Partner as anchor demand; focus on long-tail small lots |
| R11 | Power cuts, energy price rises | Backup-power field; price clause note; owner-declared |
| R12 | Counterparty and working-capital risk | Never take title; no supplier credit; no cash float |
| R13 | Team capacity | Small passes, strong automation, ADRs, documented runbooks |

---

## 15. Open questions and assumptions register

Each open question gates a specific product decision. Owners are team members assigned by Aziz.

| # | Question (from the study) | Gates |
|---|---|---|
| Q1 | Storage price per tonne-month in DT by crop and region | Default price hints, commission model, E12.3 |
| Q2 | Idle share and idle months of rooms | Whether the product is a marketplace or a directory |
| Q3 | Registry status; legal treatment of third-party storage; contract text; data hosting | E6 templates and exports, terms, launch gate |
| Q4 | Owner willingness to list and conditions | Verification tiers, commission, onboarding |
| Q5 | Seeker demand and willingness to pay | Search defaults, feature priorities |
| Q6 | A Tunisian loss rate or price spread | Impact model, pitch |
| Q7 | Current national cold-store count and capacity | Market sizing |
| Q8 | Energy tariff and kWh per tonne-month | Owner floor price guidance |
| Q9 | Sanitary approval needed for pure cold storage | Required documents (E2.3) |
| Q10 | Funding amounts; payment-institution rules | Roadmap for online payments |

**Assumptions in this PRD:** 38-95 DT/tonne-month price range; 10% owner-side commission; 72 h confirmation expiry; frozen threshold of -15 C; free-tier hosting adequacy; all KPI Targets.

---

## 16. Definition of done (any feature)

1. Acceptance criteria above pass in automated tests (unit, policy, or e2e as relevant).
2. Works at 360 px width, in fr and ar (RTL), light and dark.
3. No new lint, type or accessibility errors; no secrets in code.
4. Migrations are reversible and seed data updated.
5. Audit/event records written for every state change.
6. Docs updated: `docs/progress.md`, ADR if a decision was made, README if setup changed.
7. Reviewed by a separate review pass (see master prompt) and merged via PR with a clear description.
