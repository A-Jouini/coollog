"use client";
import { useEffect, useState, useRef, type FormEvent } from "react";
import { useLocale } from "next-intl";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  Sprout,
  Snowflake,
  Factory,
  Truck,
  Navigation,
  ShieldCheck,
  AlertTriangle,
  Calendar,
  Banknote,
  RotateCcw,
  RefreshCw,
  Download,
  Search,
  X,
  Plus,
  Printer,
  ChevronDown,
  ChevronUp,
  Package,
  FileText,
  Scale,
  Megaphone,
  Clock,
  Sparkles,
  ArrowUp,
  CheckCircle2,
  Filter,
  BarChart3,
} from "lucide-react";
import { LocaleSwitcher } from "./locale-switcher";
import { type Data, type Command, type Item, type Role, run, visible, roles, stages } from "@/lib/pilot";
import { sample } from "@/lib/sample";
import { actions, creates, fields } from "@/lib/forms";
import { labels } from "@/lib/labels";
import {
  roleTones,
  kindTones,
  stateTone,
  actionTone,
  isDestructiveAction,
  formatFriendlyDate,
  uiLabel,
} from "@/lib/demo-ui";

const key = "coolog-demo-1";
const fmt = (v: number) => (v / 1000).toFixed(3) + " TND";
const values = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
};

function RoleIcon({ role, size = 18 }: { role: Role; size?: number }) {
  switch (role) {
    case "grower":
      return <Sprout size={size} aria-hidden="true" />;
    case "store":
      return <Snowflake size={size} aria-hidden="true" />;
    case "factory":
      return <Factory size={size} aria-hidden="true" />;
    case "carrier":
      return <Truck size={size} aria-hidden="true" />;
    case "driver":
      return <Navigation size={size} aria-hidden="true" />;
    case "admin":
      return <ShieldCheck size={size} aria-hidden="true" />;
  }
}

function KindIcon({ kind, size = 16 }: { kind: string; size?: number }) {
  switch (kind) {
    case "lot":
      return <Sprout size={size} aria-hidden="true" />;
    case "room":
    case "booking":
      return <Snowflake size={size} aria-hidden="true" />;
    case "window":
    case "appointment":
      return <Factory size={size} aria-hidden="true" />;
    case "vehicle":
    case "job":
      return <Truck size={size} aria-hidden="true" />;
    case "quote":
      return <FileText size={size} aria-hidden="true" />;
    case "extension":
      return <Clock size={size} aria-hidden="true" />;
    case "case":
      return <Scale size={size} aria-hidden="true" />;
    case "bulletin":
      return <Megaphone size={size} aria-hidden="true" />;
    default:
      return <Package size={size} aria-hidden="true" />;
  }
}

export default function Workspace({ demo = false, admin = false }: { demo?: boolean; admin?: boolean }) {
  const l = useLocale(),
    t = labels(l),
    ui = uiLabel(l);
  const [data, setData] = useState<Data>(),
    [actor, setActor] = useState(""),
    [status, setStatus] = useState(""),
    [modalError, setModalError] = useState(""),
    [busy, setBusy] = useState(false),
    [tab, setTab] = useState("overview"),
    [q, setQ] = useState(""),
    [form, setForm] = useState({ action: "", id: "" }),
    [confirmStep, setConfirmStep] = useState(false),
    [detail, setDetail] = useState(""),
    [auth, setAuth] = useState("login"),
    [qr, setQr] = useState(""),
    [showGuide, setShowGuide] = useState(true),
    [openMenu, setOpenMenu] = useState<"" | "type" | "insights">("");
  const [secret, setSecret] = useState("");
  const factorId = useRef("");
  const db = useRef<SupabaseClient | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const me = data?.members.find((m) => m.id === actor);
  const role = me?.role;

  function clear() {
    setTab("overview");
    setQ("");
    setDetail("");
    setForm({ action: "", id: "" });
    setConfirmStep(false);
    setModalError("");
    setStatus("");
    setOpenMenu("");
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
  }, [demo]);

  useEffect(() => {
    if (!form.action) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && me) open("");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [form.action, me]);

  useEffect(() => {
    if (!openMenu) return;
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenMenu("");
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu("");
    };
    window.addEventListener("mousedown", onClickOutside);
    window.addEventListener("keydown", onEsc);
    return () => {
      window.removeEventListener("mousedown", onClickOutside);
      window.removeEventListener("keydown", onEsc);
    };
  }, [openMenu]);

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
    } catch {
      setStatus(auth === "setup" ? "setupError" : auth === "mfa" ? "badCode" : "invalid");
    } finally {
      setBusy(false);
    }
  }

  async function send(e?: FormEvent<HTMLFormElement>) {
    const f = e ? values(e) : {};
    if (busy) return;
    if (e && isDestructiveAction(form.action) && !confirmStep) {
      setConfirmStep(true);
      setModalError("");
      return;
    }
    setBusy(true);
    setModalError("");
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
      setConfirmStep(false);
      setStatus(cmd ? "saved" : "");
      if (cmd) {
        setTab("overview");
        setQ("");
      }
    } catch (err) {
      const code =
        err instanceof Error &&
        ["invalid", "capacity", "crop", "conflict", "slow", "forbidden"].includes(err.message)
          ? err.message
          : "offline";
      if (e && form.action) setModalError(code);
      else setStatus(code);
    } finally {
      setBusy(false);
    }
  }

  function open(action: string, id = "") {
    setForm({ action, id });
    setConfirmStep(false);
    setModalError("");
    setStatus("");
  }

  const name = (id?: string) => data?.members.find((m) => m.id === id)?.name ?? id?.slice(0, 7);
  const itemById = (id?: string) => data?.items.find((x) => x.id === id);

  function editor(action: string) {
    const target = data?.items.find((i) => i.id === form.id);
    const destructive = isDestructiveAction(action);
    const opts: Record<string, string[][]> = {
      destination: data!.items
        .filter(
          (i) => i.owner === actor && ["booking", "appointment"].includes(i.kind) && i.state === "confirmed",
        )
        .map((i) => [
          i.id,
          `${t(i.kind)} · ${formatFriendlyDate(i.start, l)} · ${i.kg.toLocaleString(l)} kg`,
        ]),
      role: roles.filter((r) => r !== "admin").map((r) => [r, t(r)]),
      unit: ["daily", "monthly"].map((u) => [u, t(u)]),
      driver: data!.members
        .filter((m) => m.role === "driver" && m.status === "approved")
        .map((m) => [m.id, m.name]),
    };
    for (const k of ["lot", "vehicle"])
      opts[k] = data!.items
        .filter((i) => i.kind === k && i.owner === actor && i.state === "open")
        .map((i) => [i.id, `${i.name} · ${i.kg.toLocaleString(l)} kg`]);

    const todayStr = new Date(Date.now() + 3600000).toISOString().slice(0, 10);
    const plus3Str = new Date(Date.now() + 3600000 + 3 * 86400000).toISOString().slice(0, 10);

    const formEl = (
      <form
        className="panel editor"
        key={action + form.id}
        onSubmit={send}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="row between editor-head">
          <h2>
            {t(action)} {target?.name ?? name(form.id)}
          </h2>
          {me && (
            <button type="button" className="icon-btn" aria-label={t("close")} onClick={() => open("")}>
              <X size={20} aria-hidden="true" />
            </button>
          )}
        </div>

        {modalError && (
          <div className="alert-strip badge-danger" role="alert">
            <AlertTriangle size={18} aria-hidden="true" />
            <span>{t(modalError)}</span>
          </div>
        )}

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

            const choices = opts[k];
            const isOptional = k === "destination";
            const useRadioCards = choices && choices.length > 0 && choices.length <= 4 && !isOptional;
            const defaultChoice = choices?.length === 1 ? choices[0][0] : "";

            const defaultValue =
              k === "start" && action !== "window"
                ? todayStr
                : k === "end" && action !== "window"
                  ? plus3Str
                  : undefined;

            const hintKey =
              k === "kg"
                ? "hint_kg"
                : k === "price"
                  ? "hint_price"
                  : k === "stars"
                    ? "hint_stars"
                    : k === "note"
                      ? "hint_note"
                      : "";

            return (
              <div className="field-block" key={k}>
                <label htmlFor={`field-${k}`}>
                  <span>{t(label)}</span>
                  {isOptional && <span className="optional-tag">{ui("optionalField")}</span>}
                </label>

                {useRadioCards ? (
                  <div className="radio-cards" role="radiogroup" aria-label={t(label)}>
                    <p className="field-hint">{ui("chooseOption")}</p>
                    <div className="radio-grid">
                      {choices.map(([id, v]) => (
                        <label className="radio-card" key={id}>
                          <input
                            type="radio"
                            name={k}
                            value={id}
                            required
                            defaultChecked={id === defaultChoice}
                          />
                          <span>{v}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ) : choices ? (
                  <select
                    id={`field-${k}`}
                    required={!isOptional}
                    name={k}
                    defaultValue={defaultChoice}
                  >
                    <option value="">-</option>
                    {choices.map(([id, v]) => (
                      <option value={id} key={id}>
                        {v}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={`field-${k}`}
                    required
                    name={k}
                    maxLength={500}
                    defaultValue={defaultValue}
                    type={
                      ["start", "end"].includes(k)
                        ? action === "window"
                          ? "datetime-local"
                          : "date"
                        : ["kg", "percent", "vehicles", "price", "stars"].includes(k)
                          ? "number"
                          : "text"
                    }
                    min={k === "stars" ? 1 : k === "kg" ? 1 : undefined}
                    max={k === "stars" ? 5 : undefined}
                    step={k === "price" ? "0.001" : undefined}
                  />
                )}
                {hintKey && <p className="field-hint">{ui(hintKey)}</p>}
              </div>
            );
          },
        )}

        {confirmStep && destructive && (
          <div className="alert-strip badge-danger" role="alert">
            <AlertTriangle size={18} aria-hidden="true" />
            <span>{ui("confirmWarn")}</span>
          </div>
        )}

        <div className="row editor-actions">
          <button
            disabled={busy}
            className={destructive ? "btn-danger" : "primary"}
          >
            {busy
              ? ui("saving")
              : confirmStep && destructive
                ? ui("confirmProceed")
                : t(action)}
          </button>
          {me && (
            <button
              type="button"
              onClick={() => (confirmStep ? setConfirmStep(false) : open(""))}
            >
              {confirmStep ? ui("goBack") : t("close")}
            </button>
          )}
        </div>
      </form>
    );

    if (!me) return formEl;
    return (
      <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => open("")}>
        {formEl}
      </div>
    );
  }

  function events(id?: string) {
    const list = data!.events
      .filter((e) => !id || e.ref === id)
      .slice()
      .reverse();
    if (!list.length) return <p className="muted-text">{t("empty")}</p>;
    return (
      <div className="timeline">
        {list.map((e) => (
          <div className="event" key={e.id}>
            <span className="timeline-dot" aria-hidden="true" />
            <div className="event-body">
              <div className="event-top">
                <b>{t(e.action)}</b>
                {e.amount ? (
                  <span className="pill-neutral">
                    {["payment", "reverse"].includes(e.action) ? fmt(e.amount) : e.amount}
                  </span>
                ) : null}
                <span className="event-meta">
                  {name(e.actor)} · {new Date(e.at).toLocaleString(l, { timeZone: "Africa/Tunis" })}
                </span>
              </div>
              {e.note && <p className="event-note">{e.note}</p>}
            </div>
          </div>
        ))}
      </div>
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

  function card(i: Item) {
    const show = i.id === detail;
    const kTone = kindTones[i.kind] ?? "slate";
    const sTone = stateTone(i.state);
    const alertKey = flag(i);
    const stageIdx = i.kind === "job" ? stages.indexOf(i.state) : -1;
    const itemActions = actions(i, actor, role!);
    const lotItem = i.lot ? itemById(i.lot) : undefined;
    const destItem = i.destination ? itemById(i.destination) : undefined;

    return (
      <article key={i.id} className={`panel op-card tone-${kTone} ${show ? "selected" : ""}`}>
        <div className="row between card-head">
          <span className={`kind-chip tone-${kTone}`}>
            <KindIcon kind={i.kind} size={16} />
            {t(i.kind)}
          </span>
          <span className={`badge badge-${sTone}`}>
            <span className="status-dot" aria-hidden="true" />
            {t(i.state)}
          </span>
        </div>

        {alertKey && (
          <div className={`alert-strip badge-${stateTone(alertKey)}`}>
            <AlertTriangle size={17} aria-hidden="true" />
            <span>{t(alertKey)}</span>
          </div>
        )}

        <div className="card-title-row">
          <h2>
            {i.name}
            {i.kg > 0 && <span className="kg-pill">{i.kg.toLocaleString(l)} kg</span>}
          </h2>
          {i.available !== undefined && (
            <span className="avail-pill">
              {t("available")}: <b>{i.available.toLocaleString(l)} kg</b>
            </span>
          )}
        </div>

        <div className="meta-grid">
          <div className="meta-item">
            <small>{ui("by")}</small>
            <span>
              {name(i.owner)}
              {i.partner && ` → ${name(i.partner)}`}
              {i.driver && ` · ${name(i.driver)}`}
            </span>
          </div>

          {i.start && (
            <div className="meta-item">
              <small>
                <Calendar size={13} aria-hidden="true" /> {ui("schedule")}
              </small>
              <span>
                {formatFriendlyDate(i.start, l)} → {formatFriendlyDate(i.end, l)}
              </span>
            </div>
          )}

          {i.price > 0 && (
            <div className="meta-item">
              <small>
                <Banknote size={13} aria-hidden="true" /> {ui("financials")}
              </small>
              <span>
                <b>{fmt(i.price)}</b>
                {i.unit
                  ? ` / t · ${t(i.unit)}`
                  : i.kind !== "quote"
                    ? ` · ${t("paid")} ${fmt(i.paid)} · ${t("settings")} ${fmt(i.fee)}`
                    : ""}
              </span>
            </div>
          )}

          {i.kind === "booking" && (
            <div className="meta-item">
              <small>{t("stock")}</small>
              <span>
                <b>{i.stock.toLocaleString(l)} kg</b>
              </span>
            </div>
          )}

          {i.kind === "appointment" && i.state === "completed" && (
            <div className="meta-item">
              <small>{t("receive")}</small>
              <span>
                <b>{i.stock.toLocaleString(l)} kg</b>
              </span>
            </div>
          )}
        </div>

        {i.note && <p className="card-note">{i.note}</p>}

        {(lotItem || destItem) && (
          <div className="row ref-links">
            {lotItem && (
              <button
                type="button"
                className="chip-link"
                onClick={() => {
                  setTab("overview");
                  setQ(lotItem.id);
                }}
              >
                {t("lot")}: {lotItem.name} ({lotItem.kg.toLocaleString(l)} kg)
              </button>
            )}
            {destItem && (
              <span className="pill-neutral">
                {t("destination")}: {t(destItem.kind)} · {formatFriendlyDate(destItem.start, l)}
              </span>
            )}
          </div>
        )}

        {i.kind === "job" && (stageIdx >= 0 || i.state === "dispatch") && (
          <div className="stepper" aria-label={ui("stageProgress")}>
            {stages.map((st, idx) => {
              const done = stageIdx >= idx;
              const current = stageIdx === idx;
              return (
                <div key={st} className={`step ${done ? "done" : ""} ${current ? "current" : ""}`}>
                  <span className="step-bar" />
                  <span className="step-label">{t(st)}</span>
                </div>
              );
            })}
          </div>
        )}

        <div className="row between controls">
          <div className="row">
            {itemActions.map((a) => {
              const tone = actionTone(a);
              return (
                <button
                  key={a}
                  className={tone === "primary" ? "primary" : tone === "danger" ? "btn-danger" : ""}
                  onClick={() => open(a, i.id)}
                >
                  {a === "next" ? t(stages[stages.indexOf(i.state) + 1]) : t(a)}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            className="btn-secondary-outline"
            onClick={() => setDetail(show ? "" : i.id)}
          >
            {t(show ? "close" : "details")}
            {show ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
          </button>
        </div>

        {show && (
          <section className="card-drawer">
            <div className="row between drawer-head">
              <div className="row">
                <small>{ui("activityLog")}</small>
                <span className="ref-id">
                  {ui("refCode")}: #{i.id.slice(0, 7)}
                </span>
              </div>
              <button type="button" className="btn-ghost" onClick={() => window.print()}>
                <Printer size={15} aria-hidden="true" /> {t("print")}
              </button>
            </div>
            {events(i.id)}
          </section>
        )}
      </article>
    );
  }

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

  const alertCount = rows.filter((i) => Boolean(flag(i))).length;
  const itemKinds = [...new Set(rows.map((i) => i.kind))];
  const insightTabs = [
    "reports",
    ...(me && ["admin", "grower"].includes(me.role) ? ["journey"] : []),
    ...(role === "admin" ? ["people"] : []),
    "records",
  ];

  const tabCount = (k: string) => {
    if (k === "overview") return rows.length;
    if (k === "alerts") return alertCount;
    if (k === "people") return data?.members.length ?? 0;
    if (k === "records") return data?.events.length ?? 0;
    if (k === "journey") return rows.filter((i) => i.kind === "lot").length;
    if (k === "reports") return services.length;
    return rows.filter((i) => i.kind === k).length;
  };

  function selectTab(k: string) {
    setTab(k);
    setQ("");
    setOpenMenu("");
  }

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

  const activeRoleTone = role ? roleTones[role] : "slate";
  const isKindTabActive = itemKinds.includes(tab);
  const isInsightTabActive = insightTabs.includes(tab);

  return (
    <main className="co shell">
      <header className="top-header">
        <div className="row">
          <a className="brand" href={"/" + l}>
            ◈ COOLOG
          </a>
          <span className={`env-pill ${demo ? "env-demo" : "env-pilot"}`}>
            <Sparkles size={14} aria-hidden="true" />
            {ui(demo ? "demoBadge" : "pilotBadge")}
          </span>
        </div>
        <LocaleSwitcher />
      </header>

      {demo && (
        <section className="demo-dock" aria-label={ui("switchRole")}>
          <div className="row between demo-dock-top">
            <div className="row">
              <small>{ui("switchRole")}</small>
              <span className="muted-caption">{t("sample")}</span>
            </div>
            <div className="row">
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setShowGuide((v) => !v)}
              >
                {ui(showGuide ? "flowHide" : "flowShow")}
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  clear();
                  local(actor, true);
                }}
              >
                <RotateCcw size={15} aria-hidden="true" />
                {t("reset")}
              </button>
            </div>
          </div>

          <div className="role-pills" role="group" aria-label={t("role")}>
            {roles.map((r) => {
              const activeRole = actor === r;
              const tone = roleTones[r];
              return (
                <button
                  key={r}
                  type="button"
                  aria-pressed={activeRole}
                  className={`role-pill tone-${tone} ${activeRole ? "is-active" : ""}`}
                  onClick={() => {
                    clear();
                    local(r);
                  }}
                >
                  <RoleIcon role={r} size={18} />
                  <span>{t(r)}</span>
                </button>
              );
            })}
          </div>

          {showGuide && (
            <div className="flow-guide">
              <small>{ui("flowTitle")}</small>
              <div className="flow-steps">
                <span>{ui("step1")}</span>
                <span className="flow-arrow" aria-hidden="true">→</span>
                <span>{ui("step2")}</span>
                <span className="flow-arrow" aria-hidden="true">→</span>
                <span>{ui("step3")}</span>
                <span className="flow-arrow" aria-hidden="true">→</span>
                <span>{ui("step4")}</span>
                <span className="flow-arrow" aria-hidden="true">→</span>
                <span>{ui("step5")}</span>
              </div>
            </div>
          )}
        </section>
      )}

      {status && (
        <p className="notice status-banner" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{t(status)}</span>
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
            {busy ? ui("saving") : t(auth === "mfa" ? "verifyCode" : auth)}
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
          <div className={`actor-banner tone-${activeRoleTone}`}>
            <div className="row between">
              <div className="row actor-id">
                <span className={`actor-avatar tone-${activeRoleTone}`}>
                  {role ? <RoleIcon role={role} size={22} /> : <ShieldCheck size={22} aria-hidden="true" />}
                </span>
                <div>
                  <div className="row">
                    <h2>{me?.name}</h2>
                    <span className={`kind-chip tone-${activeRoleTone}`}>{role ? t(role) : t("pilot")}</span>
                  </div>
                  {role && <p className="actor-hint">{ui(`roleHint_${role}`)}</p>}
                </div>
              </div>
              <div className="row">
                <button type="button" disabled={busy} onClick={() => send()}>
                  <RefreshCw size={16} aria-hidden="true" />
                  {t("refresh")}
                </button>
                {!demo && (
                  <button
                    type="button"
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
          </div>

          {alertCount > 0 && tab !== "alerts" && (
            <div className="attention-bar" role="region" aria-label={t("alerts")}>
              <div className="row">
                <AlertTriangle size={18} aria-hidden="true" />
                <span>
                  <b>{alertCount}</b> {ui("attentionBanner")}
                </span>
              </div>
              <button type="button" className="btn-danger" onClick={() => selectTab("alerts")}>
                {ui("viewAlerts")}
              </button>
            </div>
          )}

          {admin && role !== "admin" ? (
            t("forbidden")
          ) : !me ? (
            editor("apply")
          ) : me.status !== "approved" ? (
            <>
              <p className="notice">
                {t(me.status)} {me.reason}
              </p>
              {me.status === "rejected" && editor("apply")}
            </>
          ) : (
            <>
              {form.action && editor(form.action)}

              <div className="grid3 metrics">
                <div className="tile metric-card tone-emerald">
                  <small>{t("operations")}</small>
                  <h2>{services.length}</h2>
                </div>
                <div className="tile metric-card tone-cyan">
                  <small>{t("income")}</small>
                  <h2>{fmt(services.reduce((n, i) => n + i.price, 0))}</h2>
                </div>
                <div className="tile metric-card tone-amber">
                  <small>{t("settings")}</small>
                  <h2>{fmt(services.reduce((n, i) => n + i.fee, 0))}</h2>
                </div>
              </div>

              <div className="row between toolbar">
                <div className="row">
                  {creates[me.role].map((a) => (
                    <button type="button" className="primary" key={a} onClick={() => open(a)}>
                      <Plus size={16} aria-hidden="true" />
                      {t(a)} {a === "fees" && `(${data.fees}%)`}
                    </button>
                  ))}
                </div>
                <button type="button" onClick={csv}>
                  <Download size={16} aria-hidden="true" /> {ui("exportCsv")}
                </button>
              </div>

              <nav className="row tabs" ref={navRef} aria-label="Workspace views">
                <button
                  type="button"
                  aria-pressed={tab === "overview"}
                  className="tab-btn"
                  onClick={() => selectTab("overview")}
                >
                  <span>{t("overview")}</span>
                  <span className="tab-count">{tabCount("overview")}</span>
                </button>

                <button
                  type="button"
                  aria-pressed={tab === "alerts"}
                  className={`tab-btn ${alertCount > 0 ? "tab-alert" : ""}`}
                  onClick={() => selectTab("alerts")}
                >
                  <span>{t("alerts")}</span>
                  <span className="tab-count">{alertCount}</span>
                </button>

                {itemKinds.length > 0 && (
                  <div className="dropdown-wrap">
                    <button
                      type="button"
                      aria-expanded={openMenu === "type"}
                      aria-pressed={isKindTabActive}
                      className="tab-btn"
                      onClick={() => setOpenMenu(openMenu === "type" ? "" : "type")}
                    >
                      <Filter size={15} aria-hidden="true" />
                      <span>{isKindTabActive ? t(tab) : ui("filterByType")}</span>
                      {isKindTabActive && <span className="tab-count">{tabCount(tab)}</span>}
                      <ChevronDown size={15} aria-hidden="true" />
                    </button>
                    {openMenu === "type" && (
                      <div className="dropdown-menu" role="menu">
                        <button
                          type="button"
                          role="menuitem"
                          className={`dropdown-item ${tab === "overview" ? "is-selected" : ""}`}
                          onClick={() => selectTab("overview")}
                        >
                          <span>{ui("allTypes")}</span>
                          <span className="tab-count">{rows.length}</span>
                        </button>
                        {itemKinds.map((k) => (
                          <button
                            key={k}
                            type="button"
                            role="menuitem"
                            className={`dropdown-item ${tab === k ? "is-selected" : ""}`}
                            onClick={() => selectTab(k)}
                          >
                            <span className="row">
                              <KindIcon kind={k} size={15} />
                              {t(k)}
                            </span>
                            <span className="tab-count">{tabCount(k)}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="dropdown-wrap">
                  <button
                    type="button"
                    aria-expanded={openMenu === "insights"}
                    aria-pressed={isInsightTabActive}
                    className="tab-btn"
                    onClick={() => setOpenMenu(openMenu === "insights" ? "" : "insights")}
                  >
                    <BarChart3 size={15} aria-hidden="true" />
                    <span>{isInsightTabActive ? t(tab) : ui("reportsAndLogs")}</span>
                    {isInsightTabActive && <span className="tab-count">{tabCount(tab)}</span>}
                    <ChevronDown size={15} aria-hidden="true" />
                  </button>
                  {openMenu === "insights" && (
                    <div className="dropdown-menu" role="menu">
                      {insightTabs.map((k) => (
                        <button
                          key={k}
                          type="button"
                          role="menuitem"
                          className={`dropdown-item ${tab === k ? "is-selected" : ""}`}
                          onClick={() => selectTab(k)}
                        >
                          <span>{t(k)}</span>
                          <span className="tab-count">{tabCount(k)}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </nav>

              {tab === "journey" ? (
                rows
                  .filter((i) => i.kind === "lot")
                  .map((lot) => {
                    const legs = rows
                      .filter((i) => i.lot === lot.id && ["appointment", "job", "booking"].includes(i.kind))
                      .sort((a, b) => a.start.localeCompare(b.start));
                    return (
                      <section className="panel op-card tone-emerald" key={lot.id}>
                        <div className="row between card-head">
                          <span className="kind-chip tone-emerald">
                            <Sprout size={16} aria-hidden="true" />
                            {t("lot")}
                          </span>
                          <span className="kg-pill">{lot.kg.toLocaleString(l)} kg</span>
                        </div>
                        <h2>{lot.name}</h2>
                        <p className="card-note">{lot.note}</p>
                        <div className="timeline">
                          {legs.map((j) => {
                            const jTone = stateTone(j.state);
                            return (
                              <div className="event" key={j.id}>
                                <span className="timeline-dot" aria-hidden="true" />
                                <div className="event-body">
                                  <div className="row between">
                                    <div className="row">
                                      <b>{t(j.kind)}</b>
                                      <span className={`badge badge-${jTone}`}>{t(j.state)}</span>
                                      {flag(j) && <span className="badge badge-danger">{t(flag(j))}</span>}
                                    </div>
                                    <b>{fmt(j.price)}</b>
                                  </div>
                                  <p className="event-meta">
                                    {formatFriendlyDate(j.start, l)} → {formatFriendlyDate(j.end, l)} ·{" "}
                                    {j.kg.toLocaleString(l)} kg
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <div className="row between journey-total">
                          <span>{t("income")}</span>
                          <b>{fmt(legs.filter((j) => services.includes(j)).reduce((n, j) => n + j.price, 0))}</b>
                        </div>
                      </section>
                    );
                  })
              ) : tab === "reports" ? (
                <section className="panel">
                  <h2>{t("reports")}</h2>
                  <div className="grid3 metrics report-grid">
                    <div className="tile metric-card tone-cyan">
                      <small>{t("stock")}</small>
                      <h2>{services.filter((i) => i.kind === "booking").reduce((n, i) => n + i.stock, 0)} kg</h2>
                    </div>
                    <div className="tile metric-card tone-amber">
                      <small>{t("receive")}</small>
                      <h2>{services.filter((i) => i.kind === "appointment").reduce((n, i) => n + i.stock, 0)} kg</h2>
                    </div>
                    <div className="tile metric-card tone-rose">
                      <small>{t("lost")}</small>
                      <h2>
                        {services
                          .filter((i) => i.kind === "appointment" && i.state === "completed")
                          .reduce((n, i) => n + i.kg - i.stock, 0)}{" "}
                        kg
                      </h2>
                    </div>
                  </div>
                  <div className="row report-totals">
                    <span className="badge badge-success">
                      {t("paid")}: {fmt(services.reduce((n, i) => n + i.paid, 0))}
                    </span>
                    <span className="badge badge-warning">
                      {t("unpaid")}: {fmt(services.reduce((n, i) => n + i.price - i.paid, 0))}
                    </span>
                  </div>
                  <div className="timeline">
                    {services.map((i) => (
                      <div className="event" key={i.id}>
                        <span className="timeline-dot" aria-hidden="true" />
                        <div className="event-body">
                          <div className="row between">
                            <span>
                              <b>{t(i.kind)}</b> · {name(i.partner)}
                            </span>
                            <b>{fmt(i.price)}</b>
                          </div>
                          <p className="event-meta">
                            {formatFriendlyDate(i.start, l)} · {t("paid")} {fmt(i.paid)} · {t("settings")}{" "}
                            {fmt(i.fee)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ) : tab === "people" ? (
                <div className="cards-stack">
                  {data.members.map((m) => {
                    const rTone = roleTones[m.role];
                    const mState = stateTone(m.status);
                    return (
                      <article className={`panel op-card tone-${rTone}`} key={m.id}>
                        <div className="row between card-head">
                          <div className="row">
                            <span className={`kind-chip tone-${rTone}`}>
                              <RoleIcon role={m.role} size={16} />
                              {t(m.role)}
                            </span>
                            <b>{m.name}</b>
                            <span className="ref-id">{m.region}</span>
                          </div>
                          <div className="row">
                            {m.tier && <span className="pill-neutral">{t(m.tier)}</span>}
                            <span className={`badge badge-${mState}`}>{t(m.status)}</span>
                          </div>
                        </div>
                        {m.reason && <p className="card-note">{m.reason}</p>}
                        {m.role !== "admin" && (
                          <div className="row controls">
                            {(m.status === "approved"
                              ? ["site", "suspend"]
                              : ["documents", "approve", "reject"]
                            ).map((a) => {
                              const tone = actionTone(a);
                              return (
                                <button
                                  key={a}
                                  className={
                                    tone === "primary" ? "primary" : tone === "danger" ? "btn-danger" : ""
                                  }
                                  onClick={() => open(a, m.id)}
                                >
                                  {t(a)}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              ) : tab === "records" ? (
                <section className="panel">{events()}</section>
              ) : (
                <>
                  <div className="search-wrap">
                    <Search size={18} className="search-icon" aria-hidden="true" />
                    <input
                      aria-label={t("search")}
                      placeholder={t("search")}
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                    />
                    {q && (
                      <button
                        type="button"
                        className="search-clear"
                        aria-label={ui("clearSearch")}
                        onClick={() => setQ("")}
                      >
                        <X size={16} aria-hidden="true" />
                        <span>{ui("clearSearch")}</span>
                      </button>
                    )}
                  </div>
                  {filtered.length ? (
                    <>
                      <div className="cards-stack">{filtered.map(card)}</div>
                      {filtered.length > 3 && (
                        <div className="back-top-wrap">
                          <button
                            type="button"
                            className="btn-secondary-outline"
                            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                          >
                            <ArrowUp size={16} aria-hidden="true" />
                            {ui("backToTop")}
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="panel empty-state">
                      <p>{tab === "alerts" && !q ? ui("noAlerts") : t("empty")}</p>
                      {(q || tab !== "overview") && (
                        <button
                          type="button"
                          className="primary"
                          onClick={() => {
                            setTab("overview");
                            setQ("");
                          }}
                        >
                          {ui("clearFilters")}
                        </button>
                      )}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </>
      )}
    </main>
  );
}
