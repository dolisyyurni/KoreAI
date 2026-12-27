import { normalizeDomain } from "../src/shared/domain";

export function parseList(text: string): string[] {
  const out = new Set<string>();
  for (const line of text.split("\n")) {
    const parts = line.replace(/#.*/, "").trim().split(/\s+/);
    const raw = parts.length > 1 ? parts[1] : parts[0];
    if (!raw || raw === "0.0.0.0") continue;
    const domain = normalizeDomain(raw);
    if (domain && !/^[\d.]+$/.test(domain)) out.add(domain);
  }

  return [...out].filter((d) => {
    const labels = d.split(".");
    return !labels.slice(1, -1).some((_, i) => out.has(labels.slice(i + 1).join(".")));
  }).sort();
}

export function toRules(domains: string[], category: "porn" | "gambling" | "ads", chunk = 5000) {
  const rules: object[] = [];
  const subresources = ["sub_frame", "stylesheet", "script", "image", "font", "object",
    "xmlhttprequest", "ping", "media", "websocket", "other"];
  for (let i = 0; i < domains.length; i += chunk) {
    const requestDomains = domains.slice(i, i + chunk);
    rules.push({ id: rules.length + 1, priority: 1, action: { type: "block" },
      condition: { requestDomains, resourceTypes: subresources } });

    if (category !== "ads") {
      rules.push({ id: rules.length + 1, priority: 1,
        action: { type: "redirect", redirect: { extensionPath: `/src/ui/blocked/index.html?cat=${category}` } },
        condition: { requestDomains, resourceTypes: ["main_frame"] } });
    }
  }
  return rules;
}