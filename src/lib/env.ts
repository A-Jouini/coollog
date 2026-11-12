import { z } from "zod";

// Public values are safe in the browser. The service role key is server-only and must never be
// prefixed NEXT_PUBLIC_ or imported from client code.
const serverSchema = z.object({
  SUPABASE_URL: z.string().url(),
  SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
});

export function getServerEnv(source: Record<string, string | undefined> = process.env) {
  return serverSchema.parse(source);
}
