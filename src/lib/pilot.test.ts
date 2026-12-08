import { it, expect, beforeEach } from "vitest";
import { run, visible, rent, type Data } from "./pilot";
import { sample } from "./sample";
let d: Data;
const date = (n: number) => new Date(Date.now() + n * 86400000 + 3600000).toISOString().slice(0, 10);
function send(actor: string, action: string, id = "", fields: Record<string, string> = {}) {
  const request = crypto.randomUUID();
  d = run(d, actor, { request, action, id, fields });
  return request;
}
const find = (kind: string) => d.items.find((i) => i.kind === kind)!;
const get = (id: string) => d.items.find((i) => i.id === id)!;
beforeEach(() => {
  d = sample();
});
function book() {
  return send("grower", "book", find("room").id, {
    lot: find("lot").id,
    kg: "3000",
    start: date(0),
    end: date(1),
  });
}
it("books, tracks partial releases, settles and credits commission once", () => {
  send("admin", "fees", "", { percent: "10" });
  const id = book();
  send("store", "confirm", id);
  send("store", "intake", id, { kg: "3000" });
  send("store", "release", id, { kg: "500" });
  expect(get(id).stock).toBe(2500);
  expect(() => send("store", "release", id, { kg: "3000" })).toThrow();
  send("store", "release", id, { kg: "2500" });
  send("store", "payment", id, { price: "20", note: "cash" });
  expect(get(id)).toMatchObject({ price: 27000, fee: 2700, paid: 20000, state: "completed" });
  expect(() => send("store", "payment", id, { price: "10", note: "cash" })).toThrow();
  send("store", "reverse", id, { price: "2", note: "correction" });
  expect(get(id).paid).toBe(18000);
});
it("rejects competing confirmation and excess lot allocation", () => {
  find("room").kg = 4000;
  const id = book();
  expect(book).toThrow("capacity");
  const second = send("grower", "lot", "", { name: "Tomate", kg: "3000", note: "field" });
  const b = send("grower", "book", find("room").id, {
    lot: second,
    kg: "2000",
    start: date(0),
    end: date(1),
  });
  send("store", "confirm", id);
  expect(() => send("store", "confirm", b)).toThrow("capacity");
});
it("isolates messages and blocks impersonation", () => {
  const id = book();
  send("grower", "message", id, { note: "private" });
  expect(JSON.stringify(visible(d, "carrier"))).not.toContain("private");
  expect(() => send("driver", "confirm", id)).toThrow();
  expect(() => send("grower", "approve", "candidate")).toThrow();
  send("admin", "suspend", "store", { note: "expired" });
  expect(visible(d, "store").items).toHaveLength(0);
  expect(() => send("store", "confirm", id)).toThrow();
});
it("keeps reception counts and rejects a second truck", () => {
  find("window").stock = 1;
  const reserve = () => send("grower", "reserve", find("window").id, { kg: "1500", lot: find("lot").id });
  const id = reserve();
  send("factory", "confirm", id);
  send("factory", "checkin", id);
  send("factory", "receive", id, { kg: "1400", note: "100 rejected" });
  expect(get(id).stock).toBe(1400);
  expect(reserve).toThrow("capacity");
});
it("closes rival quotes and requires driver proof and grower confirmation", () => {
  const job = find("job").id;
  const quote = () => send("carrier", "quote", job, { vehicle: find("vehicle").id, price: "150" });
  const a = quote(),
    b = quote();
  send("grower", "accept", a);
  expect(() => send("grower", "accept", b)).toThrow();
  send("carrier", "assign", job, { driver: "driver" });
  for (let n = 0; n < 5; n++) send("driver", "next", job);
  expect(() => send("driver", "next", job)).toThrow();
  send("driver", "next", job, { note: "received" });
  send("grower", "next", job);
  expect(get(job).state).toBe("completed");
});
it("prices calendar month ends", () =>
  expect(rent("2028-01-31", "2028-02-29", 1000, 75000, "monthly")).toBe(75000));
it("deduplicates retries", () => {
  const c = { request: crypto.randomUUID(), action: "approve", id: "candidate" };
  const a = run(d, "admin", c);
  expect(run(a, "admin", c)).toEqual(a);
});
it("extends confirmed storage only with the operator's consent", () => {
  const id = book();
  send("store", "confirm", id);
  const extension = send("grower", "extend", id, { end: date(2) });
  expect(get(id).end).toBe(date(1));
  send("store", "allow", extension);
  expect(get(id)).toMatchObject({ end: date(2), price: 54000 });
  expect(() => send("store", "allow", extension)).toThrow();
});
it("links trips to the same lot and delivery day", () => {
  const lot = find("lot").id;
  const id = send("grower", "reserve", find("window").id, { lot, kg: "1000" });
  send("factory", "confirm", id);
  const arrival = get(id).start.slice(0, 10);
  const job = { lot, destination: id, kg: "1000", note: "Korba", start: date(0), end: date(1) };
  expect(() => send("grower", "job", "", job)).toThrow("conflict");
  const trip = send("grower", "job", "", {
    ...job,
    start: arrival,
    end: new Date(Date.parse(arrival) + 86400000).toISOString().slice(0, 10),
  });
  expect(get(trip).destination).toBe(id);
});
it("requires provider review and disallows self-granted staff roles", () => {
  expect(() => send("new", "apply", "", { name: "x", region: "x", role: "admin" })).toThrow();
  send("new", "apply", "", { name: "x", region: "x", role: "store" });
  expect(() => send("admin", "approve", "new")).toThrow();
  send("admin", "documents", "new", { note: "checked" });
  send("admin", "approve", "new");
  send("admin", "site", "new", { note: "visited" });
  expect(visible(d, "new").members.find((m) => m.id === "new")?.tier).toBe("site");
});
