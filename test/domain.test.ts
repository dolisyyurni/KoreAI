import { describe, expect, it } from "vitest";
import { parseList, toRules } from "../scripts/domain-list";
import { matchesDomain, normalizeDomain } from "../src/shared/domain";

describe("domain", () => {
  it("menormalkan input", () => {
    expect(normalizeDomain("https://www.Contoh.com/a")).toBe("contoh.com");
    expect(normalizeDomain("bukan domain")).toBeNull();
  });
  it("mencocokkan subdomain, bukan akhiran mirip", () => {
    expect(matchesDomain("m.contoh.com", ["contoh.com"])).toBe(true);
    expect(matchesDomain("bukancontoh.com", ["contoh.com"])).toBe(false);
  });
  it("membaca file hosts", () => {
    expect(parseList("# x\n0.0.0.0 a.com\n0.0.0.0 cdn.a.com\n0.0.0.0 0.0.0.0\nb.org")).toEqual(["a.com", "b.org"]);
  });
  it("halaman blokir hanya untuk porno dan judi", () => {
    expect(toRules(["a.com"], "porn")).toHaveLength(2);
    expect(toRules(["a.com"], "ads")).toHaveLength(1);
  });
});