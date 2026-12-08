import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
it("isolates pilot tables and rejects stale commits in PostgreSQL", async () => {
  const db = new PGlite();
  try {
    await db.exec(
      "create schema auth;create table auth.users(id uuid primary key);create role anon;create role authenticated;create role service_role;",
    );
    await db.exec(readFileSync("supabase/migrations/202612080001_pilot.sql", "utf8"));
    for (const role of ["anon", "authenticated"]) {
      await db.exec("set role " + role);
      await expect(db.query("select public.pilot_read()")).rejects.toThrow();
      await expect(db.query("select * from public.pilot_members")).rejects.toThrow();
      await db.exec("reset role");
    }
    await db.exec("set role service_role");
    const commit = () =>
      db.query("select public.pilot_commit(0,5,'[]','[]',jsonb_build_object('id',gen_random_uuid())) as ok");
    expect((await commit()).rows).toEqual([{ ok: true }]);
    expect((await commit()).rows).toEqual([{ ok: false }]);
    expect((await db.query("select public.pilot_read()->'fees' as fees")).rows).toEqual([{ fees: 5 }]);
  } finally {
    await db.close();
  }
}, 60000);
