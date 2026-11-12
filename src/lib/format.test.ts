import { describe, expect, it } from "vitest";
import { formatDt } from "./format";

describe("formatDt", () => {
  it("formats prices with the DT suffix in every locale", () => {
    for (const locale of ["fr", "ar", "en"]) {
      expect(formatDt(65, locale)).toMatch(/65\sDT$/);
    }
  });
  it("uses Latin digits for Arabic", () => {
    expect(formatDt(65, "ar")).toContain("65");
  });
});
