import { z } from "zod";
export const roles = ["grower", "store", "factory", "carrier", "driver", "admin"] as const;
export type Role = (typeof roles)[number];
export type Member = {
  id: string;
  name: string;
  role: Role;
  status: string;
  region: string;
  reason?: string;
  tier?: string;
};
export type Item = {
  id: string;
  kind: string;
  owner: string;
  state: string;
  lot?: string;
  resource?: string;
  partner?: string;
  driver?: string;
  vehicle?: string;
  destination?: string;
  available?: number;
  name: string;
  kg: number;
  start: string;
  end: string;
  price: number;
  fee: number;
  paid: number;
  stock: number;
  note: string;
  created: string;
  rate: number;
  unit: string;
};
export type Entry = {
  id: string;
  actor: string;
  ref: string;
  action: string;
  at: string;
  note: string;
  amount: number;
};
export type Data = { members: Member[]; items: Item[]; events: Entry[]; fees: number };
export const empty = (): Data => ({ members: [], items: [], events: [], fees: 0 });
export const input = z.object({
  action: z.string().max(40),
  id: z.string().max(64).default(""),
  request: z.uuid(),
  fields: z.record(z.string().max(32), z.string().trim().max(500)).default({}),
});
export type Command = z.input<typeof input>;
export const active = (i: Item) =>
  !["cancelled", "declined", "completed", "closed", "rejected"].includes(i.state);
export const overlaps = (a: Item, b: Item) => a.start < b.end && a.end > b.start;
const day = 86400000;
function check(ok: unknown, msg = "invalid"): asserts ok {
  if (!ok) throw Error(msg);
}
function number(s: string, min = 1, max = 1e8) {
  const n = Number(s);
  check(Number.isSafeInteger(n) && n >= min && n <= max);
  return n;
}
function money(s: string) {
  check(/^\d{1,7}(\.\d{1,3})?$/.test(s));
  return number(String(Math.round(Number(s) * 1000)), 1, 1e10);
}
export function rent(start: string, end: string, kg: number, price: number, unit: string) {
  const a = Date.parse(start),
    b = Date.parse(end);
  check(b > a && b - a <= 730 * day);
  let periods = (b - a) / day;
  if (unit === "monthly") {
    const d = new Date(a),
      ann = (n: number) =>
        Date.UTC(
          d.getUTCFullYear(),
          d.getUTCMonth() + n,
          Math.min(
            d.getUTCDate(),
            new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n + 1, 0)).getUTCDate(),
          ),
        );
    let n = 0;
    while (ann(n + 1) <= b) n++;
    periods = n + (b - ann(n)) / (ann(n + 1) - ann(n));
  }
  return number(String(Math.round(((price * kg) / 1000) * periods)), 1, 1e12);
}
export function visible(d: Data, actor: string): Data {
  d = structuredClone(d);
  const today = new Date(Date.now() + 3600000).toISOString().slice(0, 10);
  for (const i of d.items)
    if (i.kind === "room" || i.kind === "window")
      i.available = Math.max(
        0,
        i.kg -
          d.items
            .filter(
              (j) =>
                j.resource === i.id &&
                (i.kind === "window"
                  ? j.kind === "appointment" && ["confirmed", "receiving", "completed"].includes(j.state)
                  : j.kind === "booking" &&
                    active(j) &&
                    j.state !== "requested" &&
                    j.start <= today &&
                    (j.end > today || j.stock > 0)),
            )
            .reduce((n, j) => n + j.kg, 0),
      );
  const me = d.members.find((m) => m.id === actor);
  if (me?.role === "admin" && me.status === "approved") return d;
  if (me?.status !== "approved") return { ...empty(), members: me ? [me] : [] };
  const approved = (id: string) => d.members.some((m) => m.id === id && m.status === "approved");
  const privateAccess = (i: Item) => [i.owner, i.partner, i.driver].includes(actor);
  const items = d.items.filter(
    (i) =>
      privateAccess(i) ||
      (approved(i.owner) &&
        ((["room", "window", "bulletin"].includes(i.kind) && i.state === "open") ||
          (me.role === "carrier" && i.kind === "job" && i.state === "open"))),
  );
  const refs = new Set(items.filter(privateAccess).map((i) => i.id));
  const ids = new Set(items.flatMap((i) => [i.owner, i.partner, i.driver]));
  return {
    ...empty(),
    members: d.members
      .filter(
        (m) =>
          m.id === actor || ids.has(m.id) || (me.role === "carrier" && m.role === "driver" && approved(m.id)),
      )
      .map((m) => (m.id === actor ? m : { ...m, reason: undefined })),
    items,
    events: d.events.filter((e) => refs.has(e.ref) || e.ref === actor),
  };
}
export const stages = [
  "assigned",
  "departing",
  "arrived",
  "loaded",
  "transit",
  "destination",
  "delivered",
  "completed",
];
export function run(source: Data, actor: string, command: Command, at = new Date().toISOString()): Data {
  const { action: a, id, fields: f, request } = input.parse(command);
  const d = structuredClone(source),
    me = d.members.find((m) => m.id === actor);
  if (d.events.some((e) => e.id === request && e.actor === actor)) return d;
  const today = new Date(Date.parse(at) + 3600000).toISOString().slice(0, 10);
  const get = (key: string) => {
    const i = d.items.find((i) => i.id === key);
    check(i);
    return i;
  };
  const approved = (key: string) => d.members.some((m) => m.id === key && m.status === "approved");
  check(!d.events.some((e) => e.id === request));
  let ref = id,
    amount = 0;
  const note = f.note || "";
  function add(kind: string, state: string, props: Partial<Item> = {}) {
    ref = request;
    check(!d.items.some((i) => i.id === ref));
    const item: Item = {
      id: ref,
      kind,
      state,
      owner: actor,
      name: f.name || "",
      kg: 0,
      start: "",
      end: "",
      price: 0,
      paid: 0,
      fee: 0,
      stock: 0,
      rate: 0,
      unit: "",
      note,
      created: at,
      ...props,
    };
    d.items.push(item);
    return item;
  }
  function period() {
    const { start, end } = f;
    check(
      z.iso.date().safeParse(start).success &&
        z.iso.date().safeParse(end).success &&
        start >= today &&
        end > start &&
        Date.parse(end) - Date.parse(start) <= 730 * day,
    );
    return { start, end };
  }
  function capacity(i: Item) {
    const res = get(i.resource!);
    check(res.state === "open" && approved(res.owner));
    const others = d.items.filter(
      (j) =>
        j.resource === res.id &&
        j.id !== i.id &&
        j.state !== "requested" &&
        (active(j) || (j.kind === "appointment" && j.state === "completed")),
    );
    if (i.kind === "appointment") {
      check(others.length < res.stock && others.reduce((s, j) => s + j.kg, 0) + i.kg <= res.kg, "capacity");
      return;
    }
    for (let t = Date.parse(i.start); t < Date.parse(i.end); t += day) {
      const used = others
        .filter((j) => Date.parse(j.start) <= t && (Date.parse(j.end) > t || (j.stock > 0 && j.end <= today)))
        .reduce((s, j) => s + j.kg, 0);
      check(used + i.kg <= res.kg, "capacity");
    }
  }
  if (a === "apply" || a === "resubmit") {
    if (a === "resubmit") {
      check(me?.status === "rejected");
      d.members = d.members.filter((m) => m.id !== actor);
    }
    check(
      (!me || a === "resubmit") && f.name && f.region && roles.includes(f.role as Role) && f.role !== "admin",
    );
    d.members.push({ id: actor, name: f.name, region: f.region, role: f.role as Role, status: "pending" });
    ref = actor;
  } else {
    check(me?.status === "approved", "forbidden");
    const role = me.role;
    if (a === "documents" || a === "site") {
      const m = d.members.find((m) => m.id === id);
      check(
        role === "admin" && m && note && m.role !== "admin" && (a === "documents" || m.tier === "documents"),
      );
      m.tier = a;
    } else if (a === "bulletin") {
      check(role === "admin" && f.name && note);
      add("bulletin", "open");
    } else if (["approve", "suspend", "reject"].includes(a)) {
      const m = d.members.find((m) => m.id === id);
      check(role === "admin" && m && m.role !== "admin" && (a === "approve" || note), "forbidden");
      if (a === "approve" && ["store", "factory", "carrier"].includes(m.role)) check(m.tier);
      m.status = a === "approve" ? "approved" : a === "reject" ? "rejected" : "suspended";
      m.reason = note;
    } else if (a === "fees") {
      check(role === "admin");
      d.fees = amount = number(f.percent, 0, 100);
    } else if (["lot", "room", "window", "vehicle"].includes(a)) {
      check(
        ({ lot: "grower", room: "store", window: "factory", vehicle: "carrier" } as Record<string, string>)[
          a
        ] === role &&
          f.name &&
          note,
      );
      const i = add(a, "open", { kg: number(f.kg) });
      if (a === "room") {
        check(["daily", "monthly"].includes(f.unit));
        i.unit = f.unit;
        i.price = money(f.price);
      }
      if (a === "window") {
        check(
          /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(f.start) &&
            f.start.slice(0, 10) >= today &&
            f.end > f.start &&
            f.end.slice(0, 10) === f.start.slice(0, 10) &&
            /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(f.end) &&
            z.iso.datetime({ local: true }).safeParse(f.start).success &&
            z.iso.datetime({ local: true }).safeParse(f.end).success &&
            Number.isFinite(Date.parse(f.end)) &&
            Number.isFinite(Date.parse(f.start)),
        );
        i.start = f.start;
        i.end = f.end;
        i.stock = number(f.vehicles);
      }
    } else if (["book", "reserve", "job"].includes(a)) {
      const lot = get(f.lot);
      check(role === "grower" && lot.kind === "lot" && lot.owner === actor);
      const kg = number(f.kg, 1, lot.kg);
      const res = a === "job" ? null : get(id);
      if (a === "reserve") check(res!.start.slice(0, 10) >= today);
      if (res)
        check(
          res.kind === (a === "book" ? "room" : "window") &&
            res.name.toLowerCase() === lot.name.toLowerCase(),
          "crop",
        );
      const dates = a === "reserve" ? { start: res!.start, end: res!.end } : period();
      if (a === "job" && f.destination) {
        const dest = get(f.destination);
        check(
          dest.lot === lot.id &&
            dest.owner === actor &&
            ["appointment", "booking"].includes(dest.kind) &&
            dest.state === "confirmed",
        );
        const arrival = dest.start.slice(0, 10);
        check(arrival >= dates.start && arrival < dates.end, "conflict");
        check(
          d.items
            .filter((j) => j.destination === dest.id && j.state !== "cancelled")
            .reduce((sum, j) => sum + j.kg, 0) +
            kg <=
            dest.kg,
          "capacity",
        );
      }
      const i = add(
        a === "job" ? "job" : a === "book" ? "booking" : "appointment",
        res ? "requested" : "open",
        {
          lot: lot.id,
          kg,
          name: lot.name,
          ...dates,
          resource: res?.id,
          partner: res?.owner,
          destination: a === "job" ? f.destination || undefined : undefined,
        },
      );
      if (res) {
        if (a === "book") i.price = rent(i.start, i.end, kg, res.price, res.unit);
        capacity(i);
      } else check(note);
      if (a === "reserve")
        check(
          d.items
            .filter(
              (j) =>
                j.kind === "appointment" && j.lot === lot.id && !["cancelled", "declined"].includes(j.state),
            )
            .reduce((n, j) => n + (j.state === "completed" ? j.stock : j.kg), 0) <= lot.kg,
          "capacity",
        );
      const linked = d.items.filter(
        (j) => j.lot === i.lot && j.kind === i.kind && active(j) && overlaps(j, i),
      );
      for (const t of linked.map((j) => j.start))
        check(
          linked.filter((j) => j.start <= t && j.end > t).reduce((s, j) => s + j.kg, 0) <= lot.kg,
          "capacity",
        );
    } else {
      const i = get(id),
        own = i.owner === actor,
        provider = i.partner === actor,
        party = own || provider || i.driver === actor;
      const service = ["booking", "appointment", "job"].includes(i.kind);
      if (a === "withdraw") {
        check(role === "admin" && i.kind === "bulletin");
        i.state = "closed";
      } else if (a === "pause" || a === "publish") {
        check((own || role === "admin") && ["room", "window", "vehicle"].includes(i.kind));
        i.state = a === "pause" ? "paused" : "open";
      } else if (a === "confirm" || a === "decline") {
        check(provider && i.state === "requested" && approved(i.owner));
        if (a === "confirm") {
          check(i.end.slice(0, 10) >= today && (i.kind !== "booking" || i.end > today));
          capacity(i);
          i.rate = i.kind === "booking" ? d.fees : 0;
        }
        i.state = a === "confirm" ? "confirmed" : "declined";
      } else if (a === "extend") {
        check(
          own &&
            i.kind === "booking" &&
            ["confirmed", "stored"].includes(i.state) &&
            f.end > i.end &&
            z.iso.date().safeParse(f.end).success,
        );
        check(!d.items.some((j) => j.kind === "extension" && j.resource === id && j.state === "pending"));
        const room = get(i.resource!);
        add("extension", "pending", {
          resource: id,
          partner: i.partner,
          lot: i.lot,
          name: i.name,
          kg: i.kg,
          start: i.end,
          end: f.end,
          price: rent(i.end, f.end, i.kg, room.price, room.unit),
        });
      } else if (a === "allow" || a === "deny") {
        check(provider && i.kind === "extension" && i.state === "pending");
        const parent = get(i.resource!);
        if (a === "allow") {
          check(
            ["confirmed", "stored"].includes(parent.state) &&
              parent.end === i.start &&
              Date.parse(i.end) - Date.parse(parent.start) <= 730 * day,
          );
          check(
            !d.items.some(
              (j) =>
                j.kind === "booking" &&
                active(j) &&
                j.id !== parent.id &&
                j.lot === parent.lot &&
                overlaps(j, i) &&
                j.kg + i.kg > get(i.lot!).kg,
            ),
            "capacity",
          );
          parent.end = i.end;
          capacity(parent);
          parent.price += i.price;
        }
        i.state = a === "allow" ? "accepted" : "declined";
      } else if (a === "cancel") {
        check(
          (own || provider) && ["open", "requested", "confirmed", "assigned"].includes(i.state) && service,
        );
        check(!i.paid);
        i.state = "cancelled";
        for (const j of d.items) if (j.resource === id && j.kind === "quote") j.state = "closed";
      } else if (a === "intake" || a === "release") {
        check(provider && i.kind === "booking" && ["confirmed", "stored"].includes(i.state));
        amount = number(f.kg, 1, a === "release" ? i.stock : i.kg - i.stock);
        if (a === "intake") {
          check(today >= i.start && today < i.end);
          check(
            d.items
              .filter((j) => j.resource === i.resource && j.kind === "booking")
              .reduce((n, j) => n + j.stock, 0) +
              amount <=
              get(i.resource!).kg,
            "capacity",
          );
        }
        i.stock += a === "release" ? -amount : amount;
        i.state = i.stock ? "stored" : "completed";
      } else if (a === "temperature") {
        check(
          provider &&
            i.state === "stored" &&
            note &&
            Number.isFinite(Number(note)) &&
            Math.abs(Number(note)) < 100,
        );
      } else if (a === "checkin") {
        check(provider && i.kind === "appointment" && i.state === "confirmed");
        i.state = "receiving";
      } else if (a === "receive") {
        check(provider && i.state === "receiving");
        i.stock = amount = number(f.kg, 0, i.kg);
        check(amount === i.kg || note);
        i.state = "completed";
      } else if (a === "quote") {
        const v = get(f.vehicle);
        check(
          role === "carrier" &&
            i.kind === "job" &&
            i.state === "open" &&
            v.owner === actor &&
            v.kind === "vehicle" &&
            v.kg >= i.kg &&
            v.state === "open",
        );
        add("quote", "offered", {
          resource: id,
          vehicle: v.id,
          partner: i.owner,
          name: v.name,
          price: money(f.price),
          kg: i.kg,
          start: i.start,
          end: i.end,
        });
      } else if (a === "accept") {
        const job = get(i.resource!);
        check(
          provider &&
            i.kind === "quote" &&
            i.state === "offered" &&
            job.state === "open" &&
            approved(i.owner) &&
            get(i.vehicle!).state === "open",
        );
        if (job.destination) check(get(job.destination).state === "confirmed", "conflict");
        check(
          !d.items.some((j) => j.kind === "job" && active(j) && j.vehicle === i.vehicle && overlaps(j, job)),
          "capacity",
        );
        for (const q of d.items)
          if (q.kind === "quote" && q.resource === job.id) q.state = q.id === id ? "accepted" : "closed";
        Object.assign(job, {
          state: "dispatch",
          partner: i.owner,
          price: i.price,
          vehicle: i.vehicle,
          rate: d.fees,
        });
        ref = job.id;
      } else if (a === "assign") {
        check(
          provider &&
            i.state === "dispatch" &&
            get(i.vehicle!).state === "open" &&
            d.members.some((m) => m.id === f.driver && m.role === "driver" && approved(m.id)),
        );
        check(!d.items.some((j) => j.driver === f.driver && active(j) && overlaps(i, j)), "capacity");
        i.driver = f.driver;
        i.state = "assigned";
      } else if (a === "next") {
        const n = stages.indexOf(i.state);
        check(
          i.kind === "job" &&
            n >= 0 &&
            n < stages.length - 1 &&
            (i.state === "delivered" ? own : i.driver === actor),
        );
        if (i.state === "destination") check(note);
        i.state = stages[n + 1];
      } else if (a === "payment" || a === "reverse") {
        check(
          provider &&
            service &&
            i.price > 0 &&
            note &&
            ["completed", "confirmed", "stored", "delivered"].includes(i.state),
        );
        amount = money(f.price) * (a === "reverse" ? -1 : 1);
        check(i.paid + amount >= 0 && i.paid + amount <= i.price);
        i.paid += amount;
      } else if (a === "message" || a === "dispute" || a === "review") {
        check(party && service && note);
        if (a === "dispute")
          add("case", "pending", { resource: i.id, name: i.name, partner: own ? i.partner : i.owner });
        if (a === "review") {
          check(
            i.state === "completed" &&
              !d.events.some((e) => e.ref === id && e.action === a && e.actor === actor),
          );
          amount = number(f.stars, 1, 5);
        }
      } else if (a === "resolve") {
        check(role === "admin" && i.kind === "case" && i.state === "pending" && note);
        i.state = "closed";
      } else throw Error("invalid");
      if (i.state === "completed") i.fee = Math.round((i.price * i.rate) / 100);
    }
  }
  d.events.push({ id: request, actor, ref, action: a, at, note, amount });
  return d;
}
