import type { OffscreenRequest, Request, StatKind } from "../shared/messages";
import { getSettings, incrementStats, onSettingsChanged } from "../shared/storage";
import { askOffscreen } from "./offscreen-manager";
import { applyRules } from "./rules-manager";

let queue: Promise<unknown> = Promise.resolve();
let statsQueue: Promise<unknown> = Promise.resolve();
const tabCounts = new Map<number, number>();

const sync = () => {
  queue = queue.then(async () => applyRules(await getSettings())).catch((e) => console.error("applyRules", e));
};

function updateBadge(tabId: number): void {
  const count = tabCounts.get(tabId) ?? 0;
  const text = count > 0 ? (count > 99 ? "99+" : String(count)) : "";
  void chrome.action.setBadgeBackgroundColor({ tabId, color: "#7c3aed" }).catch(() => {});
  void chrome.action.setBadgeText({ tabId, text }).catch(() => {});
}

function recordHit(kind: StatKind, count: number, tabId?: number): void {
  if (count <= 0) return;
  if (tabId !== undefined && kind !== "pages") {
    tabCounts.set(tabId, (tabCounts.get(tabId) ?? 0) + count);
    updateBadge(tabId);
  }
  const delta =
    kind === "ads" ? { adsBlocked: count } : kind === "popups" ? { popupsBlocked: count } : { pagesBlocked: count };
  statsQueue = statsQueue.then(() => incrementStats(delta)).catch((e) => console.error("incrementStats", e));
}

chrome.runtime.onInstalled.addListener(sync);
chrome.runtime.onStartup.addListener(sync);
onSettingsChanged(sync);

chrome.tabs.onRemoved.addListener((tabId) => {
  tabCounts.delete(tabId);
});

chrome.tabs.onUpdated.addListener((tabId, info) => {
  if (info.status === "loading" && info.url) {
    tabCounts.set(tabId, 0);
    updateBadge(tabId);
  }
});

chrome.runtime.onMessage.addListener((msg: Request | OffscreenRequest, sender, sendResponse) => {
  if ("target" in msg) return false;

  if (msg.type === "stats-hit") {
    recordHit(msg.kind, msg.count, sender.tab?.id);
    return false;
  }

  if (msg.type === "get-tab-stats") {
    sendResponse({ count: tabCounts.get(msg.tabId) ?? 0 });
    return false;
  }

  if (msg.type === "block-page") {
    const tabId = sender.tab?.id;
    recordHit("pages", 1, tabId);
    if (tabId !== undefined) {
      void chrome.tabs.update(tabId, {
        url: chrome.runtime.getURL(`src/ui/blocked/index.html?cat=${msg.category}&via=content`),
      });
    }
    return false;
  }

  askOffscreen({ ...msg, target: "offscreen" })
    .then(sendResponse)
    .catch((e) => {
      console.error(e);
      sendResponse(msg.type === "classify-image" ? { label: "unknown" } : { result: null });
    });
  return true;
});
