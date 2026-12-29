import { isBlockedNavigationUrl } from "../detection/ad-patterns";

(() => {
  const win = window as Window & { __koreaiGuard?: boolean };
  if (win.__koreaiGuard) return;
  win.__koreaiGuard = true;

  const isEnabled = () => document.documentElement?.getAttribute("data-koreai-ads") !== "off";
  const currentHost = () => location.hostname.toLowerCase().replace(/^www\./, "");

  const reportPopup = () => {
    try {
      window.postMessage({ __koreai: "popup-blocked" }, "*");
    } catch {}
  };

  const shouldBlockUrl = (url: unknown): boolean => {
    if (typeof url !== "string" || !url) return false;
    return isBlockedNavigationUrl(url, currentHost()) !== null;
  };

  const nativeOpen = window.open.bind(window);
  let lastPopupAt = 0;

  window.open = function (url?: string | URL, target?: string, features?: string): Window | null {
    if (!isEnabled()) return nativeOpen(url, target, features);
    const raw = typeof url === "string" ? url : url instanceof URL ? url.toString() : "";
    if (shouldBlockUrl(raw)) {
      reportPopup();
      return null;
    }
    const now = Date.now();
    if (raw === "" || raw === "about:blank") {
      if (now - lastPopupAt < 1500) {
        reportPopup();
        return null;
      }
    }
    if (target === "_blank" && now - lastPopupAt < 800) {
      reportPopup();
      return null;
    }
    lastPopupAt = now;
    return nativeOpen(url, target, features);
  };

  const nativeAnchorClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function (this: HTMLAnchorElement): void {
    if (isEnabled() && this.target === "_blank" && shouldBlockUrl(this.href)) {
      reportPopup();
      return;
    }
    return nativeAnchorClick.call(this);
  };

  document.addEventListener(
    "click",
    (e: MouseEvent) => {
      if (!isEnabled()) return;
      const target = e.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a[href]") as HTMLAnchorElement | null;
      if (anchor && shouldBlockUrl(anchor.href)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        reportPopup();
        return;
      }

      if (target instanceof HTMLElement && !anchor) {
        const style = getComputedStyle(target);
        const z = Number.parseInt(style.zIndex, 10);
        const rect = target.getBoundingClientRect();
        const covers = (rect.width * rect.height) / Math.max(1, window.innerWidth * window.innerHeight) >= 0.4;
        const invisible = Number.parseFloat(style.opacity) <= 0.05 || style.backgroundColor === "rgba(0, 0, 0, 0)" || style.backgroundColor === "transparent";
        if ((style.position === "fixed" || style.position === "absolute") && z >= 500 && covers && invisible && !(target.textContent ?? "").trim()) {
          e.preventDefault();
          e.stopImmediatePropagation();
          target.remove();
          reportPopup();
        }
      }
    },
    true,
  );
})();
