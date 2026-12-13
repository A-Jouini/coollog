import { empty, roles, run } from "./pilot";
export function sample() {
  let d = empty();
  const names = ["Ferme Amel", "Froid du Cap", "Conserverie Sahel", "Transit Vert", "Sami", "COOLOG"];
  d.members = roles.map((role, i) => ({
    id: role,
    role,
    name: names[i],
    region: "Cap Bon",
    status: "approved",
  }));
  d.members.push({
    id: "candidate",
    name: "Ferme Azur",
    region: "Nabeul",
    role: "grower",
    status: "pending",
  });
  const date = (n: number) => new Date(Date.now() + 3600000 + 86400000 * n).toISOString().slice(0, 10);
  function seed(actor: string, action: string, fields: Record<string, string>, id = "") {
    d = run(d, actor, { action, id, fields, request: crypto.randomUUID() });
  }
  seed("grower", "lot", { name: "Tomate", kg: "4000", note: "Korba • Cap Bon" });
  seed("store", "room", {
    name: "Tomate",
    kg: "12000",
    price: "9",
    unit: "daily",
    note: "Nabeul • R1 • 12–15 °C",
  });
  seed("factory", "window", {
    name: "Tomate",
    kg: "8000",
    start: date(3) + "T09:00",
    end: date(3) + "T12:00",
    vehicles: "4",
    note: "Korba • Quai 2",
  });
  seed("carrier", "vehicle", { name: "TN 024", kg: "5000", note: "Nabeul" });
  seed("grower", "job", {
    lot: d.items[0].id,
    kg: "2000",
    start: date(2),
    end: date(3),
    note: "Korba → Nabeul",
  });
  // A second harvest already under way, so every profile opens on something to do.
  const last = () => d.items[d.items.length - 1].id;
  seed("grower", "lot", { name: "Piment", kg: "3000", note: "Menzel Temime • Cap Bon" });
  const peppers = last();
  seed("store", "room", {
    name: "Piment",
    kg: "6000",
    price: "11",
    unit: "daily",
    note: "Nabeul • R2 • 8–10 °C",
  });
  seed("grower", "book", { lot: peppers, kg: "1500", start: date(1), end: date(11) }, last());
  seed("grower", "reserve", { lot: d.items[0].id, kg: "1200" }, d.items[2].id);
  seed("carrier", "vehicle", { name: "TN 118", kg: "3500", note: "Nabeul" });
  const truck = last();
  seed("grower", "job", {
    lot: peppers,
    kg: "1400",
    start: date(0),
    end: date(1),
    note: "Menzel Temime → Korba",
  });
  const trip = last();
  seed("carrier", "quote", { vehicle: truck, price: "85", note: "07:30" }, trip);
  seed("grower", "accept", {}, last());
  seed("carrier", "assign", { driver: "driver" }, trip);
  return d;
}
