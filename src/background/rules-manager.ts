import type { Category, Settings } from "../shared/types";

const ALL: Category[] = ["porn", "gambling", "ads"];

export async function applyRules(s: Settings): Promise<void> {
  const on = ALL.filter((c) => s.enabled && s.categories[c]);
  await chrome.declarativeNetRequest.updateEnabledRulesets({
    enableRulesetIds: on,
    disableRulesetIds: ALL.filter((c) => !on.includes(c)),
  });

  const old = await chrome.declarativeNetRequest.getDynamicRules();
  const addRules: chrome.declarativeNetRequest.Rule[] = s.allowlist.length
    ? [{
        id: 1,
        priority: 100,
        action: { type: "allowAllRequests" },
        condition: { requestDomains: s.allowlist, resourceTypes: ["main_frame", "sub_frame"] },
      }]
    : [];
  await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: old.map((r) => r.id), addRules });
}