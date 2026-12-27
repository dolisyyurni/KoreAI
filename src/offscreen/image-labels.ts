import type { ImageLabel, Sensitivity } from "../shared/types";

const LIMITS: Record<Sensitivity, { explicit: number; sexy: number }> = {
  low: { explicit: 0.85, sexy: 0.95 },
  normal: { explicit: 0.65, sexy: 0.85 },
  strict: { explicit: 0.4, sexy: 0.6 },
};

export function labelFromPredictions(
  predictions: { className: string; probability: number }[],
  sensitivity: Sensitivity,
): ImageLabel {
  const p = (name: string) => predictions.find((x) => x.className === name)?.probability ?? 0;
  const limit = LIMITS[sensitivity];
  return p("Porn") + p("Hentai") >= limit.explicit || p("Sexy") >= limit.sexy ? "unsafe" : "safe";
}