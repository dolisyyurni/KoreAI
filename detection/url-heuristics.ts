import type { ContentCategory } from "../src/shared/types";

const HOST_PATTERNS: Record<ContentCategory, RegExp[]> = {
  gambling: [/(slot|togel|toto|casino|gacor|maxwin)\d*/, /(^|[.-])(judi|bet)([.-]|\d)/, /(poker|bandar)(qq|online|\d)/],
  porn: [/(porn|xxx|bokep|hentai)/, /(^|[.-])sex([.-]|\d|tube|video)/],
};

const PATH_PATTERNS: Record<ContentCategory, RegExp> = {
  gambling: /(slot-?gacor|judi-?online|togel|maxwin|rtp-?(live|slot))/,
  porn: /(bokep|porn|xxx-?video)/,
};

export function urlScore(url: string, category: ContentCategory): number {
  let u: URL;
  try { u = new URL(url); } catch { return 0; }
  let score = 0;
  if (HOST_PATTERNS[category].some((p) => p.test(u.hostname.toLowerCase()))) score += 40;
  if (PATH_PATTERNS[category].test(u.pathname.toLowerCase())) score += 20;
  return score;
}