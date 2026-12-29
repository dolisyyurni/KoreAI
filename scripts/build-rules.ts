import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { parseList, toRules } from "./domain-list";

const BASE = "https://raw.githubusercontent.com/StevenBlack/hosts/master";
const SOURCES = {
  porn: `${BASE}/alternates/porn-only/hosts`,
  gambling: `${BASE}/alternates/gambling-only/hosts`,
  ads: `${BASE}/hosts`,
} as const;

function readExistingDomains(category: string): string {
  const path = `public/rules/${category}.json`;
  if (!existsSync(path)) return "";
  try {
    const rules = JSON.parse(readFileSync(path, "utf8")) as Array<{
      condition?: { requestDomains?: string[] };
    }>;
    return rules.flatMap((r) => r.condition?.requestDomains ?? []).join("\n");
  } catch {
    return "";
  }
}

mkdirSync("public/rules", { recursive: true });
for (const [category, url] of Object.entries(SOURCES) as [keyof typeof SOURCES, string][]) {
  let remote = "";
  try {
    const res = await fetch(url);
    if (res.ok) remote = await res.text();
  } catch {
    remote = "";
  }

  const base = remote || readExistingDomains(category);
  const extraPath = `scripts/seeds/${category}.txt`;
  const extra = existsSync(extraPath) ? readFileSync(extraPath, "utf8") : "";
  const domains = parseList(`${base}\n${extra}`);
  const rules = toRules(domains, category);
  writeFileSync(`public/rules/${category}.json`, JSON.stringify(rules));
  console.log(`${category}: ${domains.length} domains (${rules.length} rules)`);
}
