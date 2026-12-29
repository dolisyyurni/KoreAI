import type { ImageResponse, Request } from "../shared/messages";
import type { Sensitivity } from "../shared/types";

const MIN_SIZE = 64;

export function createImageScanner(sensitivity: Sensitivity) {
  const visible = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        visible.unobserve(e.target);
        void classify(e.target as HTMLImageElement);
      }
    },
    { rootMargin: "300px" },
  );

  async function classify(img: HTMLImageElement): Promise<void> {
    const url = img.currentSrc || img.src;
    if (!url) return;
    let label: ImageResponse["label"] = "unknown";
    try {
      if (!url.startsWith("blob:")) {
        const msg: Request = { type: "classify-image", url, sensitivity };
        label = ((await chrome.runtime.sendMessage(msg)) as ImageResponse).label;
      }
    } catch { }
    if ((img.currentSrc || img.src) !== url) return; 
    img.dataset.bp = label === "unknown" ? (sensitivity === "strict" ? "unsafe" : "safe") : label;
  }

  function queue(img: HTMLImageElement): void {
    const run = () => {
      if (img.naturalWidth && img.naturalWidth < MIN_SIZE && img.naturalHeight < MIN_SIZE) {
        img.dataset.bp = "safe"; 
        return;
      }
      visible.observe(img);
    };
    if (img.complete) run();
    else img.addEventListener("load", run, { once: true });
  }

  return {
    scan(node: ParentNode | Element): void {
      if (node instanceof HTMLImageElement) queue(node);
      else node.querySelectorAll?.("img").forEach(queue);
    },
    rescan(img: HTMLImageElement): void {
      delete img.dataset.bp;
      visible.unobserve(img);
      queue(img);
    },
    stop: () => visible.disconnect(),
  };
}