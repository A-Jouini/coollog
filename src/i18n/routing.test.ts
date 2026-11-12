import { describe, expect, it } from "vitest";
import fr from "../../messages/fr.json";
import ar from "../../messages/ar.json";
import en from "../../messages/en.json";
import { isRtl, routing } from "./routing";

const keys = (o: object, p = ""): string[] =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === "object" ? keys(v, `${p}${k}.`) : [`${p}${k}`]));

describe("i18n", () => {
  it("defaults to French and marks only Arabic as RTL", () => {
    expect(routing.defaultLocale).toBe("fr");
    expect(isRtl("ar")).toBe(true);
    expect(isRtl("fr")).toBe(false);
  });
  it("has identical key sets in fr, ar and en (E13.1)", () => {
    expect(keys(ar).sort()).toEqual(keys(fr).sort());
    expect(keys(en).sort()).toEqual(keys(fr).sort());
  });
});
