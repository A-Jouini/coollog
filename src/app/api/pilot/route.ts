import { createClient } from "@supabase/supabase-js";
import { run, visible, type Data, input } from "@/lib/pilot";
import { getServerEnv } from "@/lib/env";
const reply = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
export async function POST(req: Request) {
  try {
    const env = getServerEnv();
    const token = req.headers.get("authorization")?.match(/^Bearer ([^ ]+)$/)?.[1];
    if (!token) return reply("login", 401);
    const db = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const {
      data: { user },
    } = await db.auth.getUser(token);
    if (!user?.email_confirmed_at) return reply("login", 401);
    const raw = await req.text();
    if (raw.length > 8000) return reply("invalid", 413);
    const command = JSON.parse(raw);
    const { data, error } = await db.rpc("pilot_read");
    if (error || !data) return reply("offline", 503);
    const before: Data = data;
    const actor = user.id;
    if (
      before.members.some((m) => m.id === actor && m.role === "admin") &&
      JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()).aal !== "aal2"
    )
      return reply("mfa", 403);
    if (!command) return reply(visible(before, actor));
    const parsed = input.safeParse(command);
    if (!parsed.success) return reply("invalid", 400);
    if (before.events.filter((e) => e.actor === actor && Date.parse(e.at) > Date.now() - 60000).length >= 40)
      return reply("slow", 429);
    let after: Data;
    try {
      after = run(before, actor, parsed.data);
    } catch (e) {
      return reply(
        e instanceof Error && ["capacity", "crop", "forbidden", "conflict"].includes(e.message)
          ? e.message
          : "invalid",
        422,
      );
    }
    if (after.events.length === before.events.length) return reply(visible(before, actor));
    const diff = (old: unknown[], rows: unknown[]) =>
      rows.filter((row, i) => JSON.stringify(old[i]) !== JSON.stringify(row));
    const saved = await db.rpc("pilot_commit", {
      expected: data.revision,
      commission: after.fees,
      people: diff(before.members, after.members),
      records: diff(before.items, after.items),
      entry: after.events.at(-1),
    });
    if (saved.error) return reply("offline", 503);
    if (!saved.data) return reply("conflict", 409);
    return reply(visible(after, actor));
  } catch {
    return reply("offline", 503);
  }
}
