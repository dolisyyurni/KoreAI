import { describe, expect, it } from "vitest";
import { parseList, toRules } from "../scripts/domain-list";
import { matchesDomain, normalizeDomain } from "../src/shared/domain";

describe("domain", () => {
  it("normalizes domain input", () => {
    expect(normalizeDomain("https://www.Example.com/a")).toBe("example.com");
    expect(normalizeDomain("not a domain")).toBeNull();
  });
  it("matches subdomains without false suffix matches", () => {
    expect(matchesDomain("m.example.com", ["example.com"])).toBe(true);
    expect(matchesDomain("notexample.com", ["example.com"])).toBe(false);
  });
  it("parses hosts files and deduplicates subdomains", () => {
    expect(parseList("# x\n0.0.0.0 a.com\n0.0.0.0 cdn.a.com\n0.0.0.0 0.0.0.0\nb.org")).toEqual(["a.com", "b.org"]);
  });
  it("builds block and redirect rules per category", () => {
    expect(toRules(["a.com"], "porn")).toHaveLength(2);
    expect(toRules(["a.com"], "gambling")).toHaveLength(2);
    const adRules = toRules(["a.com"], "ads") as Array<{
      action: { type: string };
      condition: { resourceTypes?: string[]; urlFilter?: string };
    }>;
    expect(adRules.length).toBeGreaterThan(2);
    expect(adRules.every((r) => r.action.type === "block")).toBe(true);
    expect(adRules.some((r) => r.condition.resourceTypes?.includes("main_frame"))).toBe(true);
    expect(adRules.some((r) => Boolean(r.condition.urlFilter))).toBe(true);
  });
});
