import type { OffscreenRequest } from "../shared/messages";
import { classifyImage } from "./image-classifier";
import { classifyText } from "./text-classifier";

chrome.runtime.onMessage.addListener((msg: OffscreenRequest, _sender, sendResponse) => {
  if (msg?.target !== "offscreen") return false;
  if (msg.type === "classify-image") {
    classifyImage(msg.url, msg.sensitivity).then((label) => sendResponse({ label }));
  } else {
    classifyText(msg.text).then((result) => sendResponse({ result }));
  }
  return true;
});