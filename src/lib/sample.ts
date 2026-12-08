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
  const date = (n: number) => new Date(Date.now() + 86400000 * n).toISOString().slice(0, 10);
  function seed(actor: string, action: string, fields: Record<string, string>) {
    d = run(d, actor, { action, fields, request: crypto.randomUUID() });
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
  return d;
}
