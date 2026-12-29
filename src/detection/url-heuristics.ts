import type { ContentCategory } from "../shared/types";

const HOST_PATTERNS: Record<ContentCategory, RegExp[]> = {
  gambling: [
    /(slot|togel|toto|casino|gacor|maxwin|judol|sbobet|sbotop|dewaslot)\d*/,
    /(^|[.-])(judi|bet|mpo|pkv)([.-]|\d)/,
    /(poker|bandar)(qq|online|\d)/,
  ],
  porn: [
    /(porn|xxx|bokep|hentai|xvideos|xnxx|xhamster)/,
    /(^|[.-])sex([.-]|\d|tube|video|cam)/,
  ],
};

const PATH_PATTERNS: Record<ContentCategory, RegExp> = {
  gambling: /(slot-?gacor|judi-?online|judol|togel|maxwin|rtp-?(live|slot|gacor)|sbobet|mix-?parlay)/,
  porn: /(bokep|porn|xxx-?video|nonton-?bokep)/,
};

export function urlScore(url: string, category: ContentCategory): number {
  let u: URL;
  try { u = new URL(url); } catch { return 0; }
  let score = 0;
  if (HOST_PATTERNS[category].some((p) => p.test(u.hostname.toLowerCase()))) score += 40;
  if (PATH_PATTERNS[category].test(u.pathname.toLowerCase())) score += 20;
  return score;
}
