import { type Item, type Role, stages, active } from "./pilot";
export const fields: Record<string, string[]> = {
  documents: ["note"],
  site: ["note"],
  bulletin: ["name", "note"],
  apply: ["name", "region", "role"],
  room: ["name", "kg", "price", "unit", "note"],
  lot: ["name", "kg", "note"],
  window: ["name", "kg", "start", "end", "vehicles", "note"],
  vehicle: ["name", "kg", "note"],
  extend: ["end"],
  job: ["lot", "destination", "kg", "start", "end", "note"],
  book: ["lot", "kg", "start", "end"],
  reserve: ["lot", "kg"],
  quote: ["vehicle", "price", "note"],
  assign: ["driver"],
  intake: ["kg"],
  release: ["kg"],
  temperature: ["note"],
  receive: ["kg", "note"],
  payment: ["price", "note"],
  reverse: ["price", "note"],
  message: ["note"],
  review: ["stars", "note"],
  dispute: ["note"],
  resolve: ["note"],
  suspend: ["note"],
  reject: ["note"],
  fees: ["percent"],
  cancel: ["note"],
  decline: ["note"],
};
export const creates: Record<Role, string[]> = {
  grower: ["lot", "job"],
  store: ["room"],
  carrier: ["vehicle"],
  factory: ["window"],
  driver: [],
  admin: ["fees", "bulletin"],
};
export function actions(i: Item, actor: string, role: Role) {
  if (i.kind === "bulletin" && role === "admin" && i.state === "open") return ["withdraw"];
  const out: string[] = [],
    own = i.owner === actor,
    provider = i.partner === actor,
    s = i.state;
  if (["room", "vehicle", "window"].includes(i.kind)) {
    if (own || role === "admin") out.push(s === "open" ? "pause" : "publish");
    if (role === "grower" && s === "open") out.push(i.kind === "room" ? "book" : "reserve");
  }
  if (role === "admin" && i.kind === "case" && s === "pending") out.push("resolve");
  if (role === "carrier" && i.kind === "job" && s === "open") out.push("quote");
  if (i.kind === "quote" && provider && s === "offered") out.push("accept");
  if (own && i.kind === "booking" && ["confirmed", "stored"].includes(s)) out.push("extend");
  if (provider && i.kind === "extension" && s === "pending") out.push("allow", "deny");
  if (provider) {
    if (s === "requested") out.push("confirm", "decline");
    if (i.kind === "booking" && ["confirmed", "stored"].includes(s) && i.stock < i.kg) out.push("intake");
    if (s === "stored") out.push("release", "temperature");
    if (i.kind === "appointment" && s === "confirmed") out.push("checkin");
    if (s === "receiving") out.push("receive");
    if (s === "dispatch") out.push("assign");
    if (i.price && ["completed", "confirmed", "stored", "delivered"].includes(s)) {
      if (i.price > i.paid) out.push("payment");
      if (i.paid) out.push("reverse");
    }
  }
  if (i.kind === "job" && stages.includes(s) && active(i) && (s === "delivered" ? own : i.driver === actor))
    out.push("next");
  if (["booking", "appointment", "job"].includes(i.kind) && (own || provider || i.driver === actor)) {
    if ((own || provider) && ["open", "requested", "confirmed", "assigned"].includes(s)) out.push("cancel");
    out.push("message", "dispute");
    if (s === "completed") out.push("review");
  }
  return out;
}
