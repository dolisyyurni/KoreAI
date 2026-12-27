import type { ContentCategory, PageSignals, Sensitivity, Verdict } from "../shared/types";
import { EN } from "./keywords.en";
import { ID } from "./keywords.id";
import { urlScore } from "./url-heuristics";

export const THRESHOLDS: Record<Sensitivity, { block: number; review: number }> = {
  low: { block: 85, review: 55 },
  normal: { block: 70, review: 40 },
  strict: { block: 55, review: 30 },
};

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const compile = (words: string[]) => words.map((w) => new RegExp(`(?<![a-z0-9])${escape(w)}(?![a-z0-9])`, "i"));
const hits = (text: string, res: RegExp[]) => res.reduce((n, re) => n + (re.test(text) ? 1 : 0), 0);

const WORDS = (["gambling", "porn"] as const).map((category) => ({
  category,
  strong: compile([...ID[category].strong, ...EN[category].strong]),
  weak: compile([...ID[category].weak, ...EN[category].weak]),
}));
const SAFE = compile([...ID.safeContext, ...EN.safeContext]);

export function scorePage(s: PageSignals, category: ContentCategory): number {
  const { strong, weak } = WORDS.find((w) => w.category === category)!;
  const head = `${s.title} ${s.description} ${s.headings}`;
  let score = urlScore(s.url, category);
  score += Math.min(50, hits(head, strong) * 30 + hits(head, weak) * 10);
  score += Math.min(30, hits(s.linkText, strong) * 10 + hits(s.linkText, weak) * 4);
  score += Math.min(40, hits(s.body, strong) * 10 + hits(s.body, weak) * 3);
  const context = hits(`${head} ${s.body}`, SAFE);
  if (context >= 2) score -= Math.min(45, context * 12);
  return Math.max(0, Math.min(100, score));
}

export function decide(signals: PageSignals, sensitivity: Sensitivity, active: ContentCategory[]): Verdict {
  let best: Verdict = { action: "allow", category: null, score: 0 };
  const t = THRESHOLDS[sensitivity];
  for (const category of active) {
    const score = scorePage(signals, category);
    if (score <= best.score) continue;
    const action = score >= t.block ? "block" : score >= t.review ? "review" : "allow";
    best = { action, category, score };
  }
  return best;
}

export function combine(verdict: Verdict, ai: { label: ContentCategory | "safe"; score: number } | null): Verdict {
  if (verdict.action !== "review" || !ai) return verdict;
  const confirmed = ai.label === verdict.category && ai.score >= 0.8;
  return { ...verdict, action: confirmed ? "block" : "allow" };
}