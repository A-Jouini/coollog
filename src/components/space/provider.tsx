"use client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { useLocale } from "next-intl";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "@/i18n/navigation";
import { guide, tunisDay } from "@/lib/guide";
import { labels } from "@/lib/labels";
import { roles, run, visible, type Command, type Data, type Member } from "@/lib/pilot";
import { sample } from "@/lib/sample";

export type Mode = "demo" | "pilot" | "admin";
export type Auth = "login" | "signup" | "forgot" | "change" | "mfa" | "setup";
type Result = { ok: true; id: string } | { ok: false; error: string };
type Space = {
  mode: Mode;
  base: string;
  path: string[];
  today: string;
  data?: Data;
  actor: string;
  me?: Member;
  busy: boolean;
  status: string;
  setStatus: (s: string) => void;
  auth: Auth;
  setAuth: (a: Auth) => void;
  client: () => SupabaseClient | null;
  reload: () => Promise<void>;
  reset: () => void;
  send: (action: string, id?: string, fields?: Record<string, string>) => Promise<Result>;
  flash: string;
  notify: (text: string, path: string) => void;
};
const Context = createContext<Space | null>(null);
export const useSpace = () => useContext(Context)!;
/** For screens shown only once the member is approved. */
export function useWork() {
  const s = useSpace();
  return { ...s, data: s.data!, me: s.me!, role: s.me!.role };
}
export function useCopy() {
  const l = useLocale();
  return { l, t: labels(l), g: guide(l) };
}

const KEY = "coolog-demo-2";
const known = ["invalid", "capacity", "crop", "conflict", "slow", "forbidden"];
function stored(): Data {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "") as Data;
    // Sample dates are relative to today, so an old demo starts again.
    if (Date.now() - Date.parse(saved.events[0].at) < 86400000) return saved;
  } catch {
    /* nothing usable saved */
  }
  return sample();
}

export function SpaceProvider({ mode, children }: { mode: Mode; children: ReactNode }) {
  const pathname = usePathname();
  const parts = pathname.split("/").filter(Boolean).slice(1);
  const demo = mode === "demo";
  const demoRole = demo ? roles.find((r) => r === parts[0]) : undefined;
  const base = demo ? "/demo/" + (demoRole ?? "") : "/" + mode;
  const path = demo ? parts.slice(1) : parts;

  const [all, setAll] = useState<Data>(); // demo: everyone's data; real accounts: what the server lets us see
  const [account, setAccount] = useState("");
  const [status, setStatus] = useState("");
  const [auth, setAuth] = useState<Auth>("login");
  const [busy, setBusy] = useState(false);
  const [today, setToday] = useState(() => tunisDay());
  const [note, setNote] = useState({ text: "", path: "" });
  const db = useRef<SupabaseClient | null>(null);

  const actor = demo ? (demoRole ?? "") : account;
  const data = useMemo(
    () => (demo && all ? (actor ? visible(all, actor) : undefined) : all),
    [demo, all, actor],
  );

  const keep = useCallback((next: Data) => {
    localStorage.setItem(KEY, JSON.stringify(next));
    setAll(next);
  }, []);

  const remote = useCallback(async (command?: Command) => {
    const client = db.current!;
    const {
      data: { session },
    } = await client.auth.getSession();
    if (!session) {
      setAll(undefined);
      setAccount("");
      return;
    }
    const res = await fetch("/api/pilot", {
      method: "POST",
      headers: { Authorization: "Bearer " + session.access_token },
      body: JSON.stringify(command ?? null),
    });
    const payload = await res.json();
    if (!res.ok) {
      if (payload !== "mfa") throw Error(payload);
      setAll(undefined);
      const { data: factors, error } = await client.auth.mfa.listFactors();
      if (error) throw Error("offline");
      setAuth(factors.totp.length ? "mfa" : "setup");
      setStatus("");
      return;
    }
    setAccount(session.user.id);
    setAll(payload);
  }, []);

  useEffect(() => {
    async function start() {
      if (demo) return keep(stored());
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
        key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (!url || !key) return setStatus("unconfigured");
      const recovery = new URLSearchParams(location.hash.slice(1)).get("type") === "recovery";
      db.current = createClient(url, key);
      if (recovery) {
        await db.current.auth.getSession();
        return setAuth("change");
      }
      await remote();
    }
    void start().catch(() => setStatus("offline"));
    const timer = setInterval(() => setToday(tunisDay()), 60000);
    return () => clearInterval(timer);
  }, [demo, keep, remote]);

  async function reload() {
    setBusy(true);
    setStatus("");
    try {
      if (demo) keep(stored());
      else await remote();
    } catch {
      setStatus("offline");
    } finally {
      setBusy(false);
    }
  }

  async function send(action: string, id = "", fields: Record<string, string> = {}): Promise<Result> {
    if (busy) return { ok: false, error: "slow" };
    setBusy(true);
    const command = { action, id, fields, request: crypto.randomUUID() };
    try {
      if (demo) keep(run(all!, actor, command));
      else await remote(command);
      return { ok: true, id: command.request };
    } catch (e) {
      const code = e instanceof Error && known.includes(e.message) ? e.message : "offline";
      return { ok: false, error: code };
    } finally {
      setBusy(false);
    }
  }

  return (
    <Context.Provider
      value={{
        mode,
        base,
        path,
        today,
        data,
        actor,
        me: data?.members.find((m) => m.id === actor),
        busy,
        status,
        setStatus,
        auth,
        setAuth,
        client: () => db.current,
        reload,
        reset: () => keep(sample()),
        send,
        flash: note.path === pathname ? note.text : "",
        notify: (text, to) => setNote({ text, path: to }),
      }}
    >
      {children}
    </Context.Provider>
  );
}
