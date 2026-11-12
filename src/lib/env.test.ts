import { describe, expect, it } from "vitest";
import { getServerEnv } from "./env";

describe("getServerEnv", () => {
  it("rejects missing keys", () => {
    expect(() => getServerEnv({})).toThrow();
  });
  it("accepts a complete set", () => {
    const env = getServerEnv({
      SUPABASE_URL: "http://127.0.0.1:54321",
      SUPABASE_ANON_KEY: "a",
      SUPABASE_SERVICE_ROLE_KEY: "b",
    });
    expect(env.SUPABASE_URL).toContain("127.0.0.1");
  });
});
