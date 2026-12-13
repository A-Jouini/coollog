"use client";
import { useSearchParams } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { isDestructiveAction } from "@/lib/demo-ui";
import { creates, fields } from "@/lib/forms";
import { cropName, cropNames, homeOf, sections, menu, tunisDay } from "@/lib/guide";
import { rent, roles, type Item } from "@/lib/pilot";
import { Gone } from "./item";
import { money, Title, useDates, useNames, useTitle } from "./parts";
import { useCopy, useSpace, useWork } from "./provider";

type Spec = {
  name: string;
  label: string;
  hint?: string;
  type?: string;
  value?: string | number;
  options?: [string, string][];
  optional?: boolean;
  min?: string | number;
  max?: string | number;
  step?: string;
  list?: boolean;
};

/** A focused page for one action. Also used for the membership application of real accounts. */
export function FormPage({ action, id = "" }: { action: string; id?: string }) {
  const space = useSpace(),
    { l, g } = useCopy();
  const i = space.data?.items.find((x) => x.id === id),
    member = space.data?.members.find((m) => m.id === id);
  const creating = space.me && creates[space.me.role].includes(action);
  const allowed =
    action === "apply" ||
    creating ||
    (fields[action] && i) ||
    (member &&
      space.me?.role === "admin" &&
      ["documents", "site", "approve", "suspend", "reject"].includes(action)) ||
    (i && ["deny", "withdraw", "next"].includes(action));
  if (!allowed) return <Gone base={space.base} text={g("gone")} />;
  return (
    <Form key={action + id + l} action={action} target={creating ? undefined : i} memberId={member?.id} />
  );
}

function Form({ action, target, memberId }: { action: string; target?: Item; memberId?: string }) {
  const space = useSpace(),
    { l, t, g } = useCopy(),
    query = useSearchParams(),
    router = useRouter(),
    form = useRef<HTMLFormElement>(null),
    [error, setError] = useState("");
  const { data, actor, base, today, busy } = space;
  const items = data?.items ?? [];
  const member = data?.members.find((m) => m.id === memberId);
  const creating = !target && !memberId;

  const destinations = items.filter(
    (i) => i.owner === actor && ["booking", "appointment"].includes(i.kind) && i.state === "confirmed",
  );
  const wanted = destinations.find((i) => i.id === query.get("destination"));
  const lots = items.filter(
    (i) =>
      i.kind === "lot" &&
      i.owner === actor &&
      (!["book", "reserve"].includes(action) || i.name.toLowerCase() === target?.name.toLowerCase()),
  );
  const lot = lots.find((i) => i.id === (wanted?.lot ?? query.get("lot"))) ?? lots[0];
  const vehicles = items.filter(
    (i) => i.kind === "vehicle" && i.owner === actor && i.state === "open" && i.kg >= (target?.kg ?? 0),
  );
  const drivers = data?.members.filter((m) => m.role === "driver" && m.status === "approved") ?? [];
  const moved = wanted
    ? items
        .filter((j) => j.destination === wanted.id && j.state !== "cancelled")
        .reduce((n, j) => n + j.kg, 0)
    : 0;
  const room = target?.available ?? Infinity;

  const title = useTitle(),
    dates = useDates();
  const spec = (name: string): Spec => {
    const day = (wanted?.start ?? today).slice(0, 10);
    switch (name) {
      case "lot":
        return {
          name,
          label: g("harvestOf"),
          value: lot?.id,
          options: lots.map((i) => [i.id, title(i)]),
        };
      case "destination":
        return {
          name,
          label: g("destinationOf"),
          optional: true,
          value: wanted?.id ?? "",
          options: [
            ["", "-"],
            ...destinations.map((i): [string, string] => [i.id, `${t(i.kind)} · ${dates(i)}`]),
          ],
        };
      case "kg": {
        const start =
          action === "intake"
            ? target!.kg - target!.stock
            : action === "release"
              ? target!.stock
              : action === "receive"
                ? target!.kg
                : ["book", "reserve"].includes(action)
                  ? Math.min(lot?.kg ?? 0, room)
                  : action === "job"
                    ? wanted
                      ? wanted.kg - moved
                      : lot?.kg
                    : undefined;
        return {
          name,
          label:
            action === "vehicle"
              ? g("maxKg")
              : action === "room" || action === "window"
                ? g("capacityKg")
                : t("kg"),
          type: "number",
          min: action === "receive" ? 0 : 1,
          max: ["intake", "release", "receive"].includes(action) ? start : undefined,
          value: start || undefined,
        };
      }
      case "name":
        return action === "lot" || action === "room" || action === "window"
          ? { name, label: g("crop"), list: true }
          : {
              name,
              label: action === "vehicle" ? g("plate") : action === "bulletin" ? g("titleOf") : t("name"),
            };
      case "price":
        return {
          name,
          label: action === "room" ? t("tonne") : t("price"),
          type: "number",
          step: "0.001",
          min: "0.001",
          value: action === "payment" ? (target!.price - target!.paid) / 1000 : undefined,
        };
      case "unit":
        return {
          name,
          label: t("unit"),
          value: "daily",
          options: [
            ["daily", t("daily")],
            ["monthly", t("monthly")],
          ],
        };
      case "role":
        return {
          name,
          label: t("role"),
          value: "grower",
          options: roles.filter((r) => r !== "admin").map((r) => [r, t(r)]),
        };
      case "vehicle":
        return {
          name,
          label: t("vehicle"),
          value: vehicles[0]?.id,
          options: vehicles.map((v) => [v.id, `${v.name} · ${v.kg.toLocaleString(l)} kg`]),
        };
      case "driver":
        return {
          name,
          label: t("driver"),
          value: drivers[0]?.id,
          options: drivers.map((m) => [m.id, m.name]),
        };
      case "start":
        return action === "window"
          ? {
              name,
              label: g("opens"),
              type: "datetime-local",
              value: tunisDay(1) + "T09:00",
              min: today + "T00:00",
            }
          : { name, label: g("startDay"), type: "date", value: day, min: today };
      case "end": {
        if (action === "window")
          return {
            name,
            label: g("closes"),
            type: "datetime-local",
            value: tunisDay(1) + "T12:00",
            min: today + "T00:00",
          };
        const from = action === "extend" ? target!.end : action === "job" ? day : today;
        const after = (n: number) => new Date(Date.parse(from) + n * 86400000).toISOString().slice(0, 10);
        return {
          name,
          label: g("endDay"),
          hint: action === "job" ? undefined : g("endHint"),
          type: "date",
          value: after(action === "job" ? 1 : 7),
          min: after(1),
        };
      }
      case "vehicles":
        return { name, label: t("vehicles"), type: "number", min: 1, value: 4 };
      case "stars":
        return {
          name,
          label: t("review"),
          value: "5",
          options: ["5", "4", "3", "2", "1"].map((n) => [n, n + " / 5"]),
        };
      case "percent":
        return { name, label: t("percent"), type: "number", min: 0, max: 100, value: data?.fees };
      case "note": {
        const reason = ["cancel", "decline", "reject", "suspend", "dispute"].includes(action);
        return {
          name,
          ...(action === "temperature" ? { type: "number", step: "0.1", min: -99, max: 99 } : {}),
          label:
            action === "job"
              ? g("routeL")
              : action === "temperature"
                ? t("temperature")
                : action === "next"
                  ? g("proofL")
                  : ["room", "window", "lot", "vehicle"].includes(action)
                    ? g("where")
                    : reason
                      ? g("reason")
                      : action === "message"
                        ? g("message")
                        : g("noteOpt"),
          hint:
            action === "job"
              ? g("routeHint")
              : action === "next"
                ? g("proofHint")
                : action === "receive"
                  ? g("diffHint")
                  : action === "room"
                    ? g("whereHint")
                    : undefined,
          optional: ["cancel", "decline", "quote", "receive"].includes(action),
        };
      }
      default:
        return { name, label: t(name) };
    }
  };
  const specs = (action === "next" ? ["note"] : (fields[action] ?? []))
    .filter((f) => f !== "destination" || destinations.length)
    .map(spec);
  const [vals, setVals] = useState<Record<string, string>>(() =>
    Object.fromEntries(specs.map((s) => [s.name, String(s.value ?? "")])),
  );

  let estimate = 0;
  if (target && ["book", "extend"].includes(action)) {
    const source = action === "book" ? target : items.find((x) => x.id === target.resource);
    try {
      estimate = source
        ? rent(
            action === "book" ? vals.start : target.end,
            vals.end,
            action === "book" ? Number(vals.kg) : target.kg,
            source.price,
            source.unit,
          )
        : 0;
    } catch {
      estimate = 0; // Dates or weight are not valid yet.
    }
  }

  const back = target
    ? `${base}/item/${target.id}`
    : memberId
      ? `${base}/people`
      : action === "job"
        ? wanted
          ? `${base}/item/${wanted.id}`
          : `${base}/transport`
        : ["fees", "bulletin"].includes(action)
          ? `${base}/platform`
          : `${base}/${menu[space.me?.role ?? "grower"].find((s) => sections[s]?.create === action) ?? ""}`;
  const offer = target && ["book", "reserve"].includes(action);
  const cancelTo = offer ? `${base}/${homeOf(target, "grower")}${lot ? `?lot=${lot.id}` : ""}` : back;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const sent = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const name = action === "apply" && space.me?.status === "rejected" ? "resubmit" : action;
    const done = await space.send(name, target?.id ?? memberId ?? "", sent);
    if (!done.ok) return setError(done.error);
    if (action === "apply") return;
    const added = ["lot", "room", "window", "vehicle", "job", "book", "reserve", "quote", "extend"].includes(
      action,
    );
    const next = added ? `${base}/item/${done.id}` : space.me?.role === "driver" ? base : back;
    space.notify(g("savedOk"), next);
    // Replaces the form, so "back" never returns to something already sent.
    router.replace(next);
  }

  const danger = isDestructiveAction(action);
  const missing =
    ["job", "book", "reserve"].includes(action) && !lots.length
      ? { text: g(action === "job" ? "noLot" : "noLotCrop"), href: `${base}/do/lot`, label: g("add_lot") }
      : action === "quote" && !vehicles.length
        ? { text: g("noVehicle"), href: `${base}/do/vehicle`, label: g("add_vehicle") }
        : action === "assign" && !drivers.length
          ? { text: g("noDriver"), href: back, label: g("back") }
          : null;
  const heading =
    creating && action !== "fees" && action !== "apply"
      ? g("add_" + action)
      : action === "next"
        ? g("go_delivered")
        : t(action);
  const about = member ? `${member.name} · ${member.region}` : target ? <Target i={target} /> : undefined;

  return (
    <>
      <Title back={action === "apply" ? undefined : cancelTo} sub={about}>
        {heading}
      </Title>
      {missing ? (
        <div className="empty">
          <p>{missing.text}</p>
          <Link className="btn btn-main" href={missing.href}>
            {missing.label}
          </Link>
        </div>
      ) : (
        <form
          ref={form}
          className="form"
          onSubmit={submit}
          onChange={() =>
            form.current && setVals(Object.fromEntries(new FormData(form.current)) as Record<string, string>)
          }
        >
          {specs.map((s) => (
            <FieldRow key={s.name} s={s} />
          ))}
          {estimate > 0 && (
            <p className="estimate" aria-live="polite">
              <span>{g("estimate")}</span>
              <b className="amount">{money(estimate, l)}</b>
              <small>{g("estimateHint")}</small>
            </p>
          )}
          {danger && <p className="warning">{g("sure")}</p>}
          {error && (
            <p className="error" role="alert">
              {t(error)}
            </p>
          )}
          <button className={`btn ${danger ? "btn-danger-main" : "btn-main"}`} disabled={busy}>
            {heading}
          </button>
        </form>
      )}
    </>
  );
}

function FieldRow({ s }: { s: Spec }) {
  const { g, l } = useCopy();
  const id = "f-" + s.name,
    hint = s.hint ? id + "-hint" : undefined;
  if (s.options && s.options.length <= 5 && !s.optional)
    return (
      <fieldset className="field">
        <legend>{s.label}</legend>
        <div className="options">
          {s.options.map(([value, text]) => (
            <label key={value}>
              <input type="radio" name={s.name} value={value} defaultChecked={value === s.value} required />
              <span>{text}</span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  return (
    <div className="field">
      <label htmlFor={id}>
        {s.label}
        {s.optional && <small> ({g("optional")})</small>}
      </label>
      {s.options ? (
        <select id={id} name={s.name} defaultValue={s.value} required={!s.optional}>
          {s.options.map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          name={s.name}
          type={s.type ?? "text"}
          inputMode={s.type === "number" ? "decimal" : undefined}
          defaultValue={s.value}
          min={s.min}
          max={s.max}
          step={s.step}
          maxLength={500}
          required={!s.optional}
          list={s.list ? "crops" : undefined}
          autoComplete="off"
          aria-describedby={hint}
        />
      )}
      {s.list && (
        <datalist id="crops">
          {cropNames.map((c) => (
            <option key={c} value={c}>
              {cropName(c, l)}
            </option>
          ))}
        </datalist>
      )}
      {s.hint && (
        <small id={hint} className="hint">
          {s.hint}
        </small>
      )}
    </div>
  );
}

function Target({ i }: { i: Item }) {
  const { actor } = useWork(),
    name = useNames(),
    title = useTitle(),
    dates = useDates();
  const other = i.owner === actor ? i.partner : i.owner;
  return <>{[title(i), other !== actor && name(other), dates(i)].filter(Boolean).join(" · ")}</>;
}
