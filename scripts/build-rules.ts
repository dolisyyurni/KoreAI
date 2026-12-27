import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { parseList, toRules } from "./domain-list";

const BASE = "https://raw.githubusercontent.com/StevenBlack/hosts/master";
const SOURCES = {
  porn: `${BASE}/alternates/porn-only/hosts`,
  gambling: `${BASE}/alternates/gambling-only/hosts`,
  ads: `${BASE}/hosts`, // adware + malware
} as const;

mkdirSync("public/rules", { recursive: true });
for (const [category, url] of Object.entries(SOURCES) as [keyof typeof SOURCES, string][]) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);

  const extraPath = `scripts/seeds/${category}.txt`;
  const extra = existsSync(extraPath) ? readFileSync(extraPath, "utf8") : "";
  const domains = parseList(`${await res.text()}\n${extra}`);
  writeFileSync(`public/rules/${category}.json`, JSON.stringify(toRules(domains, category)));
  console.log(`${category}: ${domains.length} domain`);
}