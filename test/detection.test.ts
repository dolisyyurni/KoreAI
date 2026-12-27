import { describe, expect, it } from "vitest";
import { combine, decide } from "../src/detection/decision-engine";
import { labelFromPredictions } from "../src/offscreen/image-labels";
import type { PageSignals } from "../src/shared/types";

const page = (p: Partial<PageSignals>): PageSignals =>
  ({ url: "https://contoh.id/", title: "", description: "", headings: "", linkText: "", body: "", ...p });
const both = ["porn", "gambling"] as const;
const run = (p: Partial<PageSignals>) => decide(page(p), "normal", [...both]);

describe("decision engine", () => {
  it("memblokir halaman judi", () => {
    const v = run({ title: "Situs Slot Gacor Maxwin", body: "daftar slot, RTP live, deposit pulsa, jackpot" });
    expect(v).toMatchObject({ action: "block", category: "gambling" });
  });
  it("tidak memblokir berita tentang judi", () => {
    const v = run({
      title: "Polisi tangkap bandar judi online",
      body: "Berita: tersangka ditangkap. Kementerian menyoroti bahaya judi online dan slot gacor.",
    });
    expect(v.action).not.toBe("block");
  });
  it("tidak memblokir halaman biasa", () => {
    expect(run({ title: "Resep nasi goreng", body: "Tumis bawang, masukkan nasi." }).action).toBe("allow");
  });
  it("menghormati kategori yang dimatikan", () => {
    expect(decide(page({ title: "Slot Gacor Maxwin" }), "normal", ["porn"]).action).toBe("allow");
  });
  it("model teks memutuskan kasus ragu", () => {
    const review = { action: "review", category: "gambling", score: 50 } as const;
    expect(combine(review, { label: "gambling", score: 0.95 }).action).toBe("block");
    expect(combine(review, { label: "safe", score: 0.9 }).action).toBe("allow");
    expect(combine(review, null).action).toBe("review");
  });
});

describe("label gambar", () => {
  const p = (className: string, probability: number) => [{ className, probability }];
  it("memakai ambang sesuai sensitivitas", () => {
    expect(labelFromPredictions(p("Porn", 0.9), "normal")).toBe("unsafe");
    expect(labelFromPredictions(p("Porn", 0.5), "normal")).toBe("safe");
    expect(labelFromPredictions(p("Porn", 0.5), "strict")).toBe("unsafe");
    expect(labelFromPredictions(p("Neutral", 0.99), "strict")).toBe("safe");
  });
});