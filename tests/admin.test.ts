import { describe, expect, it } from "vitest";
import { parsePesos, toPesosInput } from "../src/lib/money";
import { editableFields, isEditablePath } from "../src/lib/contentPaths";
import { isRegion, REGIONS } from "../src/data/regions";

describe("peso input", () => {
  it("parses to integer centavos without floating point", () => {
    expect(parsePesos("1250")).toBe(125000);
    expect(parsePesos("1,250.5")).toBe(125050);
    expect(parsePesos("0.07")).toBe(7);
    expect(parsePesos("19.99")).toBe(1999);
  });
  it("rejects anything that is not an amount", () => {
    for (const bad of ["", "abc", "-5", "1.234", "1e3", "12.5.1"]) expect(parsePesos(bad)).toBeNull();
  });
  it("round trips", () => expect(toPesosInput(125050)).toBe("1250.50"));
});

describe("editable website text", () => {
  const paths = editableFields().map((f) => f.path);
  it("covers home, about and contact channels", () => {
    expect(paths).toContain("HOME.hero.title");
    expect(paths).toContain("CONTACT.phone");
  });
  it("never exposes links or ids, so an override can not redirect a visitor", () => {
    expect(paths.some((p) => /(^|\.)(to|href|url|id|slug|siteUrl)$/.test(p))).toBe(false);
    expect(isEditablePath("HOME.hero.primary.to")).toBe(false);
    expect(isEditablePath("ORG.siteUrl")).toBe(false);
  });
  it("rejects unknown paths", () => expect(isEditablePath("HOME.nope")).toBe(false));
});

describe("regions", () => {
  it("has the 17 regions and validates codes", () => {
    expect(REGIONS).toHaveLength(17);
    expect(isRegion("NCR")).toBe(true);
    expect(isRegion("XX")).toBe(false);
  });
});
