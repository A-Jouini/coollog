"use client";
import { useEffect, useState, useRef, type FormEvent } from "react";
import { useLocale } from "next-intl";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { LocaleSwitcher } from "./locale-switcher";
import { type Data, type Command, type Item, run, visible, roles, stages } from "@/lib/pilot";
import { sample } from "@/lib/sample";
import { actions, creates, fields } from "@/lib/forms";
import { labels } from "@/lib/labels";
const key = "coolog-demo-1";
const fmt = (v: number) => (v / 1000).toFixed(3) + " TND";
const values = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
};
export default function Workspace({ demo = false, admin = false }: { demo?: boolean; admin?: boolean }) {
  const l = useLocale(),
    t = labels(l);
  const [data, setData] = useState<Data>(),
    [actor, setActor] = useState(""),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false),
    [tab, setTab] = useState("overview"),
    [q, setQ] = useState(""),
    [form, setForm] = useState({ action: "", id: "" }),
    [detail, setDetail] = useState(""),
    [auth, setAuth] = useState("login"),
    [qr, setQr] = useState("");
  const [secret, setSecret] = useState("");
  const factorId = useRef("");
  const db = useRef<SupabaseClient | null>(null);
  const me = data?.members.find((m) => m.id === actor);
  const role = me?.role;
  function clear() {
    setTab("overview");
    setQ("");
    setDetail("");
    setForm({ action: "", id: "" });
    setStatus("");
  }
  function local(id: string, reset = false, command?: Command) {
    const saved = localStorage.getItem(key);
    let all: Data = !reset && saved ? JSON.parse(saved) : sample();
    if (command) all = run(all, id, command);
    localStorage.setItem(key, JSON.stringify(all));
    setData(visible(all, id));
    setActor(id);
  }
  async function remote(command?: Command) {
    const client = db.current!;
    const {
      data: { session },
    } = await client.auth.getSession();
    if (!session) {
      setData(undefined);
      setActor("");
      return;
    }
    const res = await fetch("/api/pilot", {
      method: "POST",
      headers: { Authorization: "Bearer " + session.access_token },
      body: JSON.stringify(command ?? null),
    });
    const payload = await res.json();
    if (!res.ok) {
      if (payload === "mfa") {
        setData(undefined);
        setQr("");
        setSecret("");
        factorId.current = "";
        const { data: factors, error } = await client.auth.mfa.listFactors();
        if (error) throw Error("offline");
        setAuth(factors.totp.length ? "mfa" : "setup");
        setStatus("");
        return;
      }
      throw Error(payload);
    }
    setActor(session.user.id);
    setData(payload);
  }
  useEffect(() => {
    async function start() {
      if (demo) {
        const v = new URLSearchParams(location.search).get("view");
        local(roles.find((r) => r === v) ?? "grower");
        return;
      }
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
        k = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (!url || !k) {
        setStatus("unconfigured");
        return;
      }
      const recovery = new URLSearchParams(location.hash.slice(1)).get("type") === "recovery";
      db.current = createClient(url, k);
      if (recovery) {
        await db.current.auth.getSession();
        setAuth("change");
        return;
      }
      await remote();
    }
    void start().catch((e) => setStatus(e.message === "mfa" ? "mfa" : "offline"));
    // Initial session loading only.
  }, [demo]);
  async function login(e: FormEvent<HTMLFormElement>) {
    const f = values(e),
      client = db.current;
    if (!client) return;
    setBusy(true);
    try {
      if (auth === "setup") {
        setStatus("");
        const { data: factors, error } = await client.auth.mfa.listFactors();
        if (error) throw Error("setupError");
        if (factors.totp.length) {
          setAuth("mfa");
          return;
        }
        const { data: factor, error: failure } = await client.auth.mfa.enroll({
          factorType: "totp",
          issuer: "COOLOG",
          friendlyName: "COOLOG " + crypto.randomUUID().slice(0, 8),
        });
        if (failure || !factor) throw Error("setupError");
        factorId.current = factor.id;
        const raw = factor.totp.qr_code;
        setQr(
          raw.startsWith("data:image/svg+xml;utf-8,")
            ? "data:image/svg+xml;charset=utf-8," + encodeURIComponent(raw.slice(raw.indexOf(",") + 1))
            : raw,
        );
        setSecret(factor.totp.secret);
        setAuth("mfa");
        return;
      }
      if (auth === "forgot") {
        const { error } = await client.auth.resetPasswordForEmail(f.email, {
          redirectTo: location.origin + "/" + l + "/pilot",
        });
        if (error) throw Error("invalid");
        setStatus("verify");
        setAuth("login");
        return;
      }
      if (auth === "change") {
        const { error } = await client.auth.updateUser({ password: f.password });
        if (error) throw Error("invalid");
        setAuth("login");
        await remote();
        return;
      }
      if (auth === "mfa") {
        const { data } = await client.auth.mfa.listFactors();
        const id = factorId.current || data?.totp[0]?.id;
        if (!id || (await client.auth.mfa.challengeAndVerify({ factorId: id, code: f.code })).error)
          throw Error("invalid");
        setSecret("");
        setQr("");
        factorId.current = "";
      } else {
        const credentials = { email: f.email, password: f.password };
        const result =
          auth === "signup"
            ? await client.auth.signUp(credentials)
            : await client.auth.signInWithPassword(credentials);
        if (result.error) throw Error("invalid");
        if (!result.data.session) {
          setStatus("verify");
          setAuth("login");
          return;
        }
      }
      setStatus("");
      await remote();
    } catch (e) {
      setStatus(auth === "setup" ? "setupError" : auth === "mfa" ? "badCode" : "invalid");
    } finally {
      setBusy(false);
    }
  }
  async function send(e?: FormEvent<HTMLFormElement>) {
    const f = e ? values(e) : {};
    if (busy) return;
    setBusy(true);
    try {
      const cmd = e
        ? {
            ...form,
            action: me?.status === "rejected" ? "resubmit" : me ? form.action : "apply",
            request: crypto.randomUUID(),
            fields: f,
          }
        : undefined;
      if (demo) local(actor, false, cmd);
      else await remote(cmd);
      setForm({ action: "", id: "" });
      setStatus(cmd ? "saved" : "");
      if (cmd) {
        setTab("overview");
        setQ("");
      }
    } catch (e) {
      setStatus(
        e instanceof Error &&
          ["invalid", "capacity", "crop", "conflict", "slow", "forbidden"].includes(e.message)
          ? e.message
          : "offline",
      );
    } finally {
      setBusy(false);
    }
  }
  function open(action: string, id = "") {
    setForm({ action, id });
    setStatus("");
    window.scrollTo(0, 0);
  }
  const name = (id?: string) => data?.members.find((m) => m.id === id)?.name ?? id?.slice(0, 7);
  function editor(action: string) {
    const target = data?.items.find((i) => i.id === form.id);
    const opts: Record<string, string[][]> = {
      destination: data!.items
        .filter(
          (i) => i.owner === actor && ["booking", "appointment"].includes(i.kind) && i.state === "confirmed",
        )
        .map((i) => [i.id, t(i.kind) + " · " + i.start + " · " + i.kg + " kg #" + i.lot?.slice(0, 6)]),
      role: roles.filter((r) => r !== "admin").map((r) => [r, t(r)]),
      unit: ["daily", "monthly"].map((u) => [u, t(u)]),
      driver: data!.members
        .filter((m) => m.role === "driver" && m.status === "approved")
        .map((m) => [m.id, m.name]),
    };
    for (const k of ["lot", "vehicle"])
      opts[k] = data!.items
        .filter((i) => i.kind === k && i.owner === actor && i.state === "open")
        .map((i) => [i.id, i.name + " · " + i.kg + " kg · " + i.id.slice(0, 6)]);
    return (
      <form className="panel editor" key={action + form.id} onSubmit={send}>
        <h2>
          {t(action)} {target?.name ?? name(form.id)}
        </h2>
        {(action === "next" && target?.state === "destination" ? ["note"] : (fields[action] ?? [])).map(
          (k) => {
            const label =
              k === "destination"
                ? "link"
                : k === "name" && ["window", "lot", "room"].includes(action)
                  ? "product"
                  : k === "price" && action === "room"
                    ? "tonne"
                    : k === "note"
                      ? ((
                          {
                            job: "route",
                            temperature: "temperature",
                            next: "proof",
                            room: "location",
                            window: "location",
                            lot: "location",
                          } as Record<string, string>
                        )[action] ?? k)
                      : k;
            return (
              <label key={k}>
                {t(label)}
                {opts[k] ? (
                  <select required={k !== "destination"} name={k} defaultValue="">
                    <option value="">—</option>
                    {opts[k].map(([id, v]) => (
                      <option value={id} key={id}>
                        {v}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    required
                    name={k}
                    maxLength={500}
                    type={
                      ["start", "end"].includes(k)
                        ? action === "window"
                          ? "datetime-local"
                          : "date"
                        : ["kg", "percent", "vehicles", "price", "stars"].includes(k)
                          ? "number"
                          : "text"
                    }
                    step={k === "price" ? "0.001" : undefined}
                  />
                )}
              </label>
            );
          },
        )}
        <div className="row">
          <button disabled={busy} className="primary">
            {t(action)}
          </button>
          {me && (
            <button type="button" onClick={() => open("")}>
              {t("close")}
            </button>
          )}
        </div>
      </form>
    );
  }
  function events(id?: string) {
    return data!.events
      .filter((e) => !id || e.ref === id)
      .slice()
      .reverse()
      .map((e) => (
        <p className="event" key={e.id}>
          {new Date(e.at).toLocaleString(l, { timeZone: "Africa/Tunis" })} · {name(e.actor)} ·{" "}
          <b>{t(e.action)}</b>{" "}
          {e.amount ? (["payment", "reverse"].includes(e.action) ? fmt(e.amount) : e.amount) : ""} {e.note} ·
          #{e.ref.slice(0, 7)}
        </p>
      ));
  }
  function card(i: Item) {
    const show = i.id === detail;
    return (
      <article key={i.id} className={"panel " + (show ? "selected" : "")}>
        <div className="row between">
          <small>
            {t(i.kind)} · #{i.id.slice(0, 7)}
          </small>
          <span className="badge">{t(i.state)}</span>
        </div>
        {flag(i) && <p className="notice">{t(flag(i))}</p>}
        <h2>
          {i.name} {i.kg > 0 && <span> · {i.kg} kg</span>}
        </h2>
        {i.available !== undefined && (
          <p>
            {t("available")} · {i.available} kg
          </p>
        )}
        <p>
          {name(i.owner)} {i.partner && " → " + name(i.partner)} {i.driver && " · " + name(i.driver)}
        </p>
        {(i.lot || i.resource) && (
          <p>
            {i.lot && (
              <button
                onClick={() => {
                  setTab("overview");
                  setQ(i.lot!);
                }}
              >
                {t("lot")} #{i.lot.slice(0, 7)}
              </button>
            )}{" "}
            {i.resource && "#" + i.resource.slice(0, 7)}
          </p>
        )}
        <p>{i.note}</p>
        {i.destination && (
          <p>
            {t("destination")} #{i.destination.slice(0, 7)}
          </p>
        )}
        {i.start && (
          <p dir="ltr">
            {i.start.replace("T", " ")} → {i.end.replace("T", " ")}
          </p>
        )}
        {i.kind === "booking" && (
          <p>
            {t("stock")} · {i.stock} kg
          </p>
        )}
        {i.kind === "appointment" && i.state === "completed" && (
          <p>
            {t("receive")} · {i.stock} kg
          </p>
        )}
        {i.price > 0 && (
          <p>
            <b>{fmt(i.price)}</b>{" "}
            {i.unit
              ? "/ t · " + t(i.unit)
              : i.kind !== "quote" &&
                " · " + t("paid") + " " + fmt(i.paid) + " · " + t("settings") + " " + fmt(i.fee)}
          </p>
        )}
        <div className="row controls">
          {actions(i, actor, role!).map((a) => (
            <button key={a} onClick={() => open(a, i.id)}>
              {a === "next" ? t(stages[stages.indexOf(i.state) + 1]) : t(a)}
            </button>
          ))}
          <button onClick={() => setDetail(show ? "" : i.id)}>{t(show ? "close" : "details")}</button>
        </div>
        {show && (
          <section>
            {events(i.id)}
            <button onClick={() => window.print()}>{t("print")}</button>
          </section>
        )}
      </article>
    );
  }
  const rows = data?.items ?? [];
  const services = rows.filter(
    (i) =>
      ["booking", "job", "appointment"].includes(i.kind) &&
      !["cancelled", "declined", "requested", "open"].includes(i.state),
  );
  const [today, setToday] = useState(() => new Date(Date.now() + 3600000).toISOString().slice(0, 10));
  useEffect(() => {
    const id = setInterval(() => setToday(new Date(Date.now() + 3600000).toISOString().slice(0, 10)), 60000);
    return () => clearInterval(id);
  }, []);
  const flag = (i: Item) => {
    if (i.kind === "booking" && i.stock > 0 && i.end <= today) return "overdue";
    if (
      i.kind === "job" &&
      i.destination &&
      !["cancelled", "completed"].includes(i.state) &&
      rows.some((r) => r.id === i.destination && ["cancelled", "declined"].includes(r.state))
    )
      return "interrupted";
    if (
      i.kind === "appointment" &&
      i.state === "confirmed" &&
      (role === "admin" || role === "grower") &&
      !rows.some((j) => j.destination === i.id && j.state !== "cancelled")
    )
      return "missing";
    if (["pending", "requested", "dispatch"].includes(i.state)) return i.state;
    return "";
  };
  const filtered = rows
    .filter(
      (i) =>
        (tab === "overview" || tab === "reports" || (tab === "alerts" && flag(i)) || i.kind === tab) &&
        [i.id, i.lot, i.resource, i.note, i.name, name(i.owner), i.start, t(i.state)]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .reverse();
  function csv() {
    const lines = [
      ["id", "kind", "state", "kg", "start", "end", "TND", "paid", "commission"],
      ...filtered.map((i) => [
        i.id,
        i.kind,
        i.state,
        i.kg,
        i.start,
        i.end,
        i.price / 1000,
        i.paid / 1000,
        i.fee / 1000,
      ]),
    ];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.map((r) => r.join(",")).join("\n")], { type: "text/csv" }));
    a.download = "COOLOG.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }
  return (
    <main className="co shell">
      <header>
        <a className="brand" href={"/" + l}>
          ◈ COOLOG
        </a>
        <LocaleSwitcher />
      </header>
      {demo && (
        <div className="row notice">
          <b>{t("sample")}</b>
          <select
            aria-label={t("role")}
            value={actor}
            onChange={(e) => {
              clear();
              local(e.target.value);
            }}
          >
            {roles.map((r) => (
              <option key={r} value={r}>
                {t(r)}
              </option>
            ))}
          </select>
          <button
            onClick={() => {
              clear();
              local(actor, true);
            }}
          >
            {t("reset")}
          </button>
        </div>
      )}
      {status && (
        <p className="notice" role="status">
          {t(status)}
        </p>
      )}
      {!data && !demo && status !== "unconfigured" && (
        <form className="panel editor" onSubmit={login}>
          <h2>{t(auth)}</h2>
          {auth === "setup" ? (
            <p>{t("setupInfo")}</p>
          ) : auth === "mfa" ? (
            <>
              {qr && (
                <>
                  <p>{t("scan")}</p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qr}
                    alt="COOLOG QR"
                    width={260}
                    height={260}
                    style={{ margin: "auto", background: "white", padding: 12 }}
                  />
                  <details>
                    <summary>{t("manual")}</summary>
                    <code dir="ltr">{secret}</code>
                  </details>
                </>
              )}
              <label>
                {t("six")}
                <input
                  name="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                />
              </label>
            </>
          ) : (
            <>
              {auth !== "change" && (
                <label>
                  {t("email")}
                  <input name="email" type="email" required />
                </label>
              )}
              {auth !== "forgot" && (
                <label>
                  {t("password")}
                  <input name="password" type="password" required minLength={8} />
                </label>
              )}
            </>
          )}
          <button disabled={busy} className="primary">
            {t(auth === "mfa" ? "verifyCode" : auth)}
          </button>
          <button type="button" onClick={() => setAuth(auth === "login" ? "signup" : "login")}>
            {t(auth === "login" ? "signup" : "login")}
          </button>
          {auth === "login" && (
            <button type="button" onClick={() => setAuth("forgot")}>
              {t("forgot")}
            </button>
          )}
        </form>
      )}
      {data && (
        <>
          <div className="row between toolbar">
            <h2>
              {me?.name} · {role ? t(role) : t("pilot")}
            </h2>
            <div className="row">
              <button disabled={busy} onClick={() => send()}>
                {t("refresh")}
              </button>
              {!demo && (
                <button
                  onClick={async () => {
                    await db.current?.auth.signOut();
                    location.reload();
                  }}
                >
                  {t("logout")}
                </button>
              )}
            </div>
          </div>
          {admin && role !== "admin" ? (
            t("forbidden")
          ) : !me ? (
            editor("apply")
          ) : me.status !== "approved" ? (
            <>
              <p>
                {t(me.status)} {me.reason}
              </p>
              {me.status === "rejected" && editor("apply")}
            </>
          ) : (
            <>
              {form.action && editor(form.action)}
              <div className="grid3 metrics">
                {[
                  [t("operations"), services.length],
                  [t("income"), fmt(services.reduce((n, i) => n + i.price, 0))],
                  [t("settings"), fmt(services.reduce((n, i) => n + i.fee, 0))],
                ].map(([k, v]) => (
                  <div className="tile" key={k}>
                    <small>{k}</small>
                    <h2>{v}</h2>
                  </div>
                ))}
              </div>
              <div className="row toolbar">
                {creates[me.role].map((a) => (
                  <button className="primary" key={a} onClick={() => open(a)}>
                    ＋ {t(a)} {a === "fees" && data.fees + "%"}
                  </button>
                ))}
                <button onClick={csv}>CSV ↓</button>
              </div>
              <nav className="row tabs">
                {[
                  "overview",
                  "alerts",
                  "reports",
                  ...(["admin", "grower"].includes(me.role) ? ["journey"] : []),
                  ...(role === "admin" ? ["people"] : []),
                  ...new Set(rows.map((i) => i.kind)),
                  "records",
                ].map((k) => (
                  <button
                    key={k}
                    aria-pressed={tab === k}
                    onClick={() => {
                      setTab(k);
                      setQ("");
                    }}
                  >
                    {t(k)}
                  </button>
                ))}
              </nav>
              {tab === "journey" ? (
                rows
                  .filter((i) => i.kind === "lot")
                  .map((lot) => {
                    const legs = rows
                      .filter((i) => i.lot === lot.id && ["appointment", "job", "booking"].includes(i.kind))
                      .sort((a, b) => a.start.localeCompare(b.start));
                    return (
                      <section className="panel" key={lot.id}>
                        <h2>
                          {lot.name} · {lot.kg} kg · #{lot.id.slice(0, 7)}
                        </h2>
                        <p>{lot.note}</p>
                        {legs.map((j) => (
                          <p className="event" key={j.id}>
                            {j.start} → {j.end} · <b>{t(j.kind)}</b> · {j.kg} kg · {t(j.state)} ·{" "}
                            {fmt(j.price)} {flag(j) && t(flag(j))}
                          </p>
                        ))}
                        <b>
                          {t("income")} ·{" "}
                          {fmt(legs.filter((j) => services.includes(j)).reduce((n, j) => n + j.price, 0))}
                        </b>
                      </section>
                    );
                  })
              ) : tab === "reports" ? (
                <section className="panel">
                  <h2>{t("reports")}</h2>
                  <p>
                    {t("stock")} ·{" "}
                    {services.filter((i) => i.kind === "booking").reduce((n, i) => n + i.stock, 0)} kg
                  </p>
                  <p>
                    {t("receive")} ·{" "}
                    {services.filter((i) => i.kind === "appointment").reduce((n, i) => n + i.stock, 0)} kg
                  </p>
                  <p>
                    {t("lost")} ·{" "}
                    {services
                      .filter((i) => i.kind === "appointment" && i.state === "completed")
                      .reduce((n, i) => n + i.kg - i.stock, 0)}
                  </p>
                  <p>
                    {t("paid")} · {fmt(services.reduce((n, i) => n + i.paid, 0))}
                  </p>
                  <p>
                    {t("unpaid")} · {fmt(services.reduce((n, i) => n + i.price - i.paid, 0))}
                  </p>
                  {services.map((i) => (
                    <p className="event" key={i.id}>
                      {i.start} · {t(i.kind)} #{i.id.slice(0, 7)} · {name(i.partner)} · {fmt(i.price)} ·{" "}
                      {t("paid")} {fmt(i.paid)} · {t("settings")} {fmt(i.fee)}
                    </p>
                  ))}
                </section>
              ) : tab === "people" ? (
                data.members.map((m) => (
                  <article className="panel" key={m.id}>
                    <b>
                      {m.name} · {t(m.role)} · {m.region} · {t(m.status)} · {m.tier ? t(m.tier) : ""}
                    </b>
                    <p>{m.reason}</p>
                    {m.role !== "admin" && (
                      <div className="row">
                        {(m.status === "approved"
                          ? ["site", "suspend"]
                          : ["documents", "approve", "reject"]
                        ).map((a) => (
                          <button key={a} onClick={() => open(a, m.id)}>
                            {t(a)}
                          </button>
                        ))}
                      </div>
                    )}
                  </article>
                ))
              ) : tab === "records" ? (
                events()
              ) : (
                <>
                  <input
                    aria-label={t("search")}
                    placeholder={t("search")}
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                  />
                  {filtered.length ? filtered.map(card) : <p>{t("empty")}</p>}
                </>
              )}
            </>
          )}
        </>
      )}
    </main>
  );
}
