import { describe, expect, it } from "vitest";
import {
  AD_HINT_RE,
  BANNER_SIZE_RE,
  GAMBLING_TEXT_RE,
  isBlockedNavigationUrl,
} from "../src/detection/ad-patterns";
import { combine, decide } from "../src/detection/decision-engine";
import { labelFromPredictions } from "../src/offscreen/image-labels";
import type { PageSignals } from "../src/shared/types";

const page = (p: Partial<PageSignals>): PageSignals =>
  ({ url: "https://example.com/", title: "", description: "", headings: "", linkText: "", body: "", ...p });
const both = ["porn", "gambling"] as const;
const run = (p: Partial<PageSignals>) => decide(page(p), "normal", [...both]);

describe("decision engine", () => {
  it("blocks gambling pages", () => {
    const v = run({ title: "Situs Slot Gacor Maxwin", body: "daftar slot, RTP live, deposit pulsa, jackpot" });
    expect(v).toMatchObject({ action: "block", category: "gambling" });
  });
  it("allows news articles about gambling", () => {
    const v = run({
      title: "Polisi tangkap bandar judi online",
      body: "Berita: tersangka ditangkap. Kementerian menyoroti bahaya judi online dan slot gacor.",
    });
    expect(v.action).not.toBe("block");
  });
  it("allows regular pages", () => {
    expect(run({ title: "Fried rice recipe", body: "Saute garlic, then add cooked rice." }).action).toBe("allow");
  });
  it("respects disabled categories", () => {
    expect(decide(page({ title: "Slot Gacor Maxwin" }), "normal", ["porn"]).action).toBe("allow");
  });
  it("uses text model to resolve review verdicts", () => {
    const review = { action: "review", category: "gambling", score: 50 } as const;
    expect(combine(review, { label: "gambling", score: 0.95 }).action).toBe("block");
    expect(combine(review, { label: "safe", score: 0.9 }).action).toBe("allow");
    expect(combine(review, null).action).toBe("review");
  });
});

describe("image labels", () => {
  const p = (className: string, probability: number) => [{ className, probability }];
  it("applies thresholds per sensitivity", () => {
    expect(labelFromPredictions(p("Porn", 0.9), "normal")).toBe("unsafe");
    expect(labelFromPredictions(p("Porn", 0.5), "normal")).toBe("safe");
    expect(labelFromPredictions(p("Porn", 0.5), "strict")).toBe("unsafe");
    expect(labelFromPredictions(p("Neutral", 0.99), "strict")).toBe("safe");
  });
});

describe("ad and popunder patterns", () => {
  it("blocks known ad and popunder networks", () => {
    expect(isBlockedNavigationUrl("https://www.highperformanceformat.com/abc/invoke.js", "lk21.example")).toBe("ads");
    expect(isBlockedNavigationUrl("https://effectivegatecpm.com/xyz?key=1", "lk21.example")).toBe("ads");
    expect(isBlockedNavigationUrl("https://alwingulla.com/400/12345", "lk21.example")).toBe("ads");
    expect(isBlockedNavigationUrl("https://popads.net/pop", "lk21.example")).toBe("ads");
  });
  it("blocks gambling and porn redirect URLs", () => {
    expect(isBlockedNavigationUrl("https://slot88-gacor.example/register", "lk21.example")).toBe("gambling");
    expect(isBlockedNavigationUrl("https://sbobet.com/id", "lk21.example")).toBe("gambling");
    expect(isBlockedNavigationUrl("https://xvideos.com/video1", "lk21.example")).toBe("porn");
  });
  it("allows normal navigation URLs", () => {
    expect(isBlockedNavigationUrl("https://lk21.example/movie/dune", "lk21.example")).toBeNull();
    expect(isBlockedNavigationUrl("https://www.imdb.com/title/tt1160419/", "lk21.example")).toBeNull();
  });
  it("detects gambling promo text, banner sizes, and ad hints", () => {
    expect(GAMBLING_TEXT_RE.test("Daftar Slot Gacor Maxwin Hari Ini")).toBe(true);
    expect(BANNER_SIZE_RE.test("https://cdn.example.com/banner-728x90.gif")).toBe(true);
    expect(AD_HINT_RE.test("floating-ad iklan")).toBe(true);
    expect(AD_HINT_RE.test("movie-header-player")).toBe(false);
  });
});
