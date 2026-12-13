import { describe, expect, it } from "vitest";
import { cropName, guide, homeOf, mainAction, menu, sections, task, whoseTurn } from "./guide";
import { roles, run, visible, type Role } from "./pilot";
import { sample } from "./sample";

const today = new Date(Date.now() + 3600000).toISOString().slice(0, 10);

describe("E13.1 guided pages", () => {
  it("gives every profile at most five menu entries, each with a page", () => {
    for (const role of roles) {
      expect(menu[role].length).toBeLessThanOrEqual(5);
      expect(menu[role][0]).toBe("home");
      for (const entry of menu[role])
        expect(["home", "more", "loads", "people", "platform"].includes(entry) || entry in sections).toBe(
          true,
        );
    }
  });

  it("translates every menu label and page heading", () => {
    for (const role of roles)
      for (const entry of menu[role])
        for (const l of ["fr", "ar", "en"]) expect(guide(l)(entry)).not.toBe("");
    expect(guide("ar")("who")).not.toBe(guide("fr")("who"));
    expect(cropName("Tomate", "en")).toBe("Tomato");
  });

  it("sends each item back to a page its profile really has", () => {
    const d = sample();
    for (const role of roles)
      for (const i of visible(d, role).items)
        expect([...menu[role], "storage", "factory", "transport"]).toContain(homeOf(i, role));
  });

  it("only suggests actions the business rules accept", () => {
    const d = sample();
    const asked = d.items.find((i) => i.kind === "booking" && i.state === "requested")!;
    const at = (role: Role, data = d) =>
      mainAction(
        data.items.find((i) => i.id === asked.id)!,
        visible(data, role),
        role,
        role,
        today,
      );
    expect(whoseTurn(asked)).toBe("store");
    expect(at("store")).toBe("confirm");
    expect(at("grower")).toBe("");
    const next = run(d, "store", {
      action: "confirm",
      id: asked.id,
      request: crypto.randomUUID(),
      fields: {},
    });
    expect(next.items.find((i) => i.id === asked.id)!.state).toBe("confirmed");
  });

  it("opens the sample with something to do for owners, factories and drivers", () => {
    const d = sample();
    for (const role of ["store", "factory", "driver"] as Role[]) {
      const v = visible(d, role);
      expect(
        v.items.some((i) => task(i, v, role, role, today)),
        role,
      ).toBe(true);
    }
  });
});
