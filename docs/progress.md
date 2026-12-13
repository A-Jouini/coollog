# COOLOG implementation and release gates

## Runnable locally

- Local synthetic demonstration and a separate Supabase API with confirmed accounts, password reset and administrator MFA.
- One role per account. Participant applications, manual verification records, approval, suspension and reapplication.
- Harvest lots, daily and calendar-month storage estimates, extensions, intake, release and temperature records.
- Factory windows with truck and weight limits, check-in and partial acceptance.
- Carrier offers, vehicle and driver allocation, milestones, text proof and grower confirmation.
- Optional transport destination links, per-lot summaries, operational alerts, text messages, reviews and disputes.
- Commission configuration, partial offline receipts, reversals, reports, CSV and browser printing. No money is transferred.
- French, English and Arabic interfaces. The offline fallback avoids caching authenticated pages.

## Before an operational pilot

1. Validate hosted Auth, MFA, password recovery, concurrent requests and tenant isolation in staging. Add multi-organisation memberships, operator invitations, carrier-scoped drivers and separate staff permissions. Current administrators have global access.
2. Add private document uploads, quarantine, expiry, audited access and approved multilingual templates. The print view is an activity record. It cannot replace approved contracts or proof of legal compliance.
3. Complete facility details, structured crop suitability, location and temperature filters, own-use blocks, maintenance, saved searches, rescheduling, interruption handling and robust quantity reconciliation. Validate lot allocation across service types, overdue inventory and partial delivery exceptions in the field.
4. Add durable notifications, email delivery, offline drafts, queued driver updates and retry handling. Current changes require refresh and a connection. Add independent verification of delivery evidence, signature or confirmation code and rejection handling.
5. Complete monthly statements, per-service commission policies, provider reconciliation, granular admin analytics and observed impact baselines. Do not report stored volume as avoided waste.
6. Finish public information, consent and privacy pages. Commission qualified local review of contracts, data processing, hosting, logistics, taxation and liability. Validate pricing and crop-specific handling with participating professionals.
7. Run accessibility, Arabic language, performance, security, concurrency and failure testing. Configure production monitoring, backups, restore rehearsal and incident escalation. Stage and verify rollback before launch.
8. Recruit and train approved partners, run supervised simulations, and obtain launch sign-off. No public deployment, partner communication or real transaction has been performed.

## Operational guidance for simulation

If a destination is cancelled, check Alerts and Journeys. Contact the other parties and reconcile transport independently. Do not assume another service has been cancelled. Pause unavailable resources, inspect existing commitments, and record issues using the dispute action. Correct receipts using a reversal with a reason. Preserve the history. If a server response is uncertain, refresh and check the record before submitting again.

## Pass: guided pages (E13.1), branch `feat/guided-pages`

**Done.** The single workspace page is now separate addresses. `/demo` asks who you are; growers are then asked what they need, and transport users whether they manage trucks or drive. Each profile has its own home (tasks first), a menu of at most five entries, and one page per item (`/item/<id>`) and per form (`/do/<action>/<id>`). `/pilot` and `/admin` use the same screens as the demo. New logo and icons in `public/brand` and `public/icons`.

**Decisions.** Business rules, API and database are unchanged; `src/lib/guide.ts` only decides what to show first. The demo stays in the browser under a new storage key, so older demo data is not carried over. `/demo?view=<role>` links redirect.

**Known issues.** Dark theme is not designed for these pages (light only, as before). The new Arabic copy needs a native review.
