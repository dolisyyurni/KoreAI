import type { OffscreenRequest, Request } from "../shared/messages";
import { getSettings, onSettingsChanged } from "../shared/storage";
import { askOffscreen } from "./offscreen-manager";
import { applyRules } from "./rules-manager";

let queue: Promise<unknown> = Promise.resolve();
const sync = () => {
  queue = queue.then(async () => applyRules(await getSettings())).catch((e) => console.error("applyRules", e));
};

chrome.runtime.onInstalled.addListener(sync);
chrome.runtime.onStartup.addListener(sync);
onSettingsChanged(sync);

chrome.runtime.onMessage.addListener((msg: Request | OffscreenRequest, sender, sendResponse) => {
  if ("target" in msg) return false; 

  if (msg.type === "block-page") {
    const tabId = sender.tab?.id;
    if (tabId !== undefined) {
      void chrome.tabs.update(tabId, { url: chrome.runtime.getURL(`src/ui/blocked/index.html?cat=${msg.category}&via=content`) });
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