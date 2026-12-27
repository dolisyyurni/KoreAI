export interface Keywords {
  gambling: { strong: string[]; weak: string[] };
  porn: { strong: string[]; weak: string[] };
  safeContext: string[];
}

export const EN: Keywords = {
  gambling: {
    strong: ["online casino", "sports betting", "free spins", "casino bonus", "bet now", "online slots"],
    weak: ["casino", "betting", "jackpot", "roulette", "blackjack", "poker", "wager", "odds", "sportsbook"],
  },
  porn: {
    strong: ["free porn", "porn videos", "xxx videos", "sex cam", "live sex", "adult videos"],
    weak: ["porn", "xxx", "nsfw", "hentai", "nude", "milf", "camgirl"],
  },
  safeContext: ["research", "study", "addiction", "police", "arrested", "law", "health", "education",
    "prevention", "news", "government", "wikipedia"],
};