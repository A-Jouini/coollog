# COOLOG · Cap Bon logistics pilot

This is a working prototype with two isolated modes. Keep real transactions out until the release gates in [the progress report](docs/progress.md) are met.

## Run the demo

Use Node 22 and pnpm 12.18. Run `pnpm install --frozen-lockfile` then `pnpm dev`. Open http://localhost:3000/en/demo or replace en with fr or ar. No credentials are needed. All demo roles share synthetic records in this browser's local storage. Use Reset demo to discard the simulation. Never enter private data here.

1. As Grower, request a factory appointment using the seeded tomato lot. Choose Factory and confirm it. Return to Grower to link a transport request to that appointment. Use the day of delivery as the start and the next day as the exclusive end.
2. As Transport, quote a job using the sample vehicle. Switch to Grower to accept. Switch back to Transport to assign a driver. As Driver, advance the trip and add delivery evidence. As Grower, confirm completion. As Factory, check in the truck and record accepted quantities.
3. Test storage separately by choosing today's date and tomorrow. Switch to Cold storage to confirm, record intake, log temperature, release goods and acknowledge cash or bank transfers.
4. Choose Administration to review applicants, publish announcements, inspect activity, resolve disputes and configure commission. Rates are whole percentages. Zero disables new fees. Fees accrue on completed service amounts.

## Connected development

Use a new isolated Supabase project. Set up Docker and Supabase CLI for local development or apply the migration in a dedicated development project. Never reset a shared database. Copy .env.example to .env.local. Both URL variables must name the same project and both anonymous key variables must match. Only server-side code receives the service role key. Rebuild after changing public values.

Enable confirmed email, TOTP and the exact application recovery redirect URL in Supabase Auth. Start at /en/pilot. Sign up and verify a dedicated administrator email before applying as a participant. A database operator must verify the user's UUID and insert a bootstrap membership in the isolated database. Replace the placeholder before running.

```sql
insert into public.pilot_members(id,body)
select id,jsonb_build_object('id',id,'name','COOLOG','region','Cap Bon','role','admin','status','approved')
from auth.users where id='<verified-user-uuid>'::uuid and email_confirmed_at is not null;
```

Visit /en/admin and complete authenticator enrollment. Register other test users separately at /en/pilot. Provider approval requires a recorded document review. Review evidence outside the application for now. Never store identification numbers or copies in notes. Refresh after another account acts.

## Engineering checks

Run `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` and `pnpm e2e`. Playwright uses Edge on Windows and Chromium elsewhere. The PostgreSQL test uses PGlite with simulated Supabase roles. It does not exercise hosted Auth, delivery of email or storage buckets.

The server verifies access tokens, projects participant-specific data and commits changes through service-only PostgreSQL functions. A global revision rejects stale writes. Refresh and recheck the transaction before retrying. This small-pilot design reads all pilot records per request. It needs query-level partitioning and load testing before larger use. Browser roles cannot query the private tables or call the privileged functions.

The original PRD and research describe the earlier storage concept. See the progress report for implemented scope."# coollog" 
