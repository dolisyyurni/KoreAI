import {
  AD_CONTAINER_SELECTORS,
  AD_HINT_RE,
  BANNER_SIZE_RE,
  GAMBLING_TEXT_RE,
  SHORTENER_HOST_RE,
  VIDEO_EMBED_HOST_RE,
  extractHost,
  isBlockedNavigationUrl,
} from "../detection/ad-patterns";

const COMBINED_SELECTORS = AD_CONTAINER_SELECTORS.join(",");
const SKIP_TAGS = new Set(["HTML", "BODY", "MAIN", "HEADER", "FOOTER", "NAV", "ARTICLE", "VIDEO", "AUDIO"]);

function isSafeContainer(el: Element): boolean {
  if (SKIP_TAGS.has(el.tagName)) return true;
  if (el.querySelector("video")) return true;
  const r = el.getBoundingClientRect();
  if (r.width >= window.innerWidth * 0.9 && r.height >= window.innerHeight * 0.75) {
    const style = getComputedStyle(el);
    const isOverlay = style.position === "fixed" || style.position === "absolute";
    if (!isOverlay) return true;
  }
  return false;
}

function isStandardBannerImg(img: HTMLImageElement): boolean {
  const src = img.currentSrc || img.src || "";
  if (BANNER_SIZE_RE.test(src)) return true;
  const r = img.getBoundingClientRect();
  const w = Math.round(r.width || img.naturalWidth || 0);
  const h = Math.round(r.height || img.naturalHeight || 0);
  if (w === 0 || h === 0) return false;
  const ratio = w / h;
  const isStrip = (w >= 460 && h >= 45 && h <= 140 && ratio >= 3.2) || (w >= 300 && w <= 380 && h >= 45 && h <= 110 && ratio >= 3);
  const isSkyscraper = w >= 110 && w <= 180 && h >= 450 && h <= 650;
  const isGif = /\.gif(?:[?#]|$)/i.test(src);
  return isStrip || isSkyscraper || (isGif && w >= 200 && h >= 45 && h <= 280);
}

function hasAdMetadata(el: Element): boolean {
  const blob = `${el.id} ${typeof el.className === "string" ? el.className : ""}`;
  return AD_HINT_RE.test(blob);
}

function findAdWrapper(el: Element): Element {
  let target = el;
  let parent = el.parentElement;
  let depth = 0;
  while (parent && depth < 3 && !SKIP_TAGS.has(parent.tagName)) {
    const siblings = Array.from(parent.children).filter(
      (c) => c.getAttribute("data-koreai-hidden") !== "1" && !["SCRIPT", "STYLE", "NOSCRIPT"].includes(c.tagName),
    );
    const style = getComputedStyle(parent);
    const fixedOrSticky = style.position === "fixed" || style.position === "sticky";
    const text = (parent.textContent ?? "").trim().replace(/\s+/g, " ");
    const onlyControls = text.length <= 24;
    if ((siblings.length === 1 || (fixedOrSticky && siblings.length <= 3 && onlyControls)) && !parent.querySelector("video")) {
      target = parent;
      parent = parent.parentElement;
      depth += 1;
      continue;
    }
    break;
  }
  return target;
}

export function createAdBlocker(onBlocked: (count: number) => void) {
  const pageHost = location.hostname.toLowerCase().replace(/^www\./, "");
  let pending = 0;
  let flushTimer: number | undefined;
  let stopped = false;

  const scheduleFlush = () => {
    if (flushTimer !== undefined || pending === 0) return;
    flushTimer = window.setTimeout(() => {
      flushTimer = undefined;
      if (pending > 0 && !stopped) {
        const count = pending;
        pending = 0;
        onBlocked(count);
      }
    }, 800);
  };

  const hide = (el: Element): boolean => {
    if (el.getAttribute("data-koreai-hidden") === "1") return false;
    if (isSafeContainer(el)) return false;
    const target = findAdWrapper(el);
    if (target.getAttribute("data-koreai-hidden") === "1") return false;
    target.setAttribute("data-koreai-hidden", "1");
    if (target instanceof HTMLElement) {
      target.style.setProperty("display", "none", "important");
    }
    target.querySelectorAll("img").forEach((img) => {
      img.dataset.bp = "safe";
    });
    if (target instanceof HTMLImageElement) {
      target.dataset.bp = "safe";
    }
    const style = getComputedStyle(target);
    if (style.position === "fixed") {
      unlockScroll();
    }
    pending += 1;
    scheduleFlush();
    return true;
  };

  const unlockScroll = () => {
    if (document.body && getComputedStyle(document.body).overflow === "hidden") {
      document.body.style.overflow = "";
    }
    if (document.documentElement && getComputedStyle(document.documentElement).overflow === "hidden") {
      document.documentElement.style.overflow = "";
    }
  };

  const checkAnchor = (a: HTMLAnchorElement) => {
    if (a.getAttribute("data-koreai-hidden") === "1") return;
    const href = a.getAttribute("href") ?? "";
    if (!href || href.startsWith("#") || href.startsWith("javascript:")) return;
    const targetHost = extractHost(href);
    const external = targetHost !== null && targetHost !== pageHost && !targetHost.endsWith(`.${pageHost}`);
    const blockedKind = isBlockedNavigationUrl(href, pageHost);
    const img = a.querySelector("img");
    const textBlob = [
      a.textContent ?? "",
      a.title ?? "",
      a.getAttribute("aria-label") ?? "",
      img?.alt ?? "",
      img?.title ?? "",
      img?.src ?? "",
    ].join(" ");

    if (blockedKind) {
      if (img || hasAdMetadata(a) || a.closest("div,aside,section,li")?.textContent?.trim().length === (a.textContent ?? "").trim().length) {
        hide(a);
      }
      return;
    }

    if (external && img) {
      const gamblingBanner = GAMBLING_TEXT_RE.test(textBlob) || GAMBLING_TEXT_RE.test(href);
      const shortenerBanner = targetHost !== null && SHORTENER_HOST_RE.test(targetHost) && isStandardBannerImg(img);
      const sponsoredBanner = /\bsponsored\b/i.test(a.rel) && isStandardBannerImg(img);
      const fixedParent = (() => {
        let p: Element | null = a;
        for (let i = 0; i < 3 && p; i += 1, p = p.parentElement) {
          const pos = getComputedStyle(p).position;
          if (pos === "fixed" || pos === "sticky") return true;
        }
        return false;
      })();
      if (gamblingBanner || shortenerBanner || sponsoredBanner || (isStandardBannerImg(img) && (fixedParent || hasAdMetadata(a.parentElement ?? a)))) {
        hide(a);
      }
    }
  };

  const checkIframe = (frame: HTMLIFrameElement) => {
    if (frame.getAttribute("data-koreai-hidden") === "1") return;
    const src = frame.getAttribute("src") || frame.src || "";
    const host = extractHost(src);
    if (host && VIDEO_EMBED_HOST_RE.test(host)) return;
    if (src && isBlockedNavigationUrl(src, pageHost)) {
      hide(frame);
      return;
    }
    const meta = `${frame.id} ${frame.name} ${typeof frame.className === "string" ? frame.className : ""} ${frame.title}`;
    if (AD_HINT_RE.test(meta) || BANNER_SIZE_RE.test(src)) {
      hide(frame);
    }
  };

  const checkOverlay = (el: Element) => {
    if (!(el instanceof HTMLElement) || SKIP_TAGS.has(el.tagName)) return;
    if (el.getAttribute("data-koreai-hidden") === "1") return;
    const style = getComputedStyle(el);
    if (style.position !== "fixed" && style.position !== "absolute") return;
    const z = Number.parseInt(style.zIndex, 10);
    if (!Number.isFinite(z) || z < 500) return;
    const rect = el.getBoundingClientRect();
    const areaRatio = (rect.width * rect.height) / Math.max(1, window.innerWidth * window.innerHeight);
    if (areaRatio < 0.35) return;
    const opacity = Number.parseFloat(style.opacity);
    const invisible = opacity <= 0.05 || style.backgroundColor === "rgba(0, 0, 0, 0)" || style.backgroundColor === "transparent";
    const text = (el.textContent ?? "").trim();
    const hasInteractive = !!el.querySelector("input, form, textarea, select, video, button, [role='dialog']");
    if (invisible && !text && !hasInteractive && style.pointerEvents !== "none") {
      hide(el);
      return;
    }
    if (GAMBLING_TEXT_RE.test(text) && el.querySelector("a[href]")) {
      hide(el);
    }
  };

  const checkSelectors = (root: ParentNode | Element) => {
    if (root instanceof Element && root.matches(COMBINED_SELECTORS)) {
      hide(root);
    }
    if ("querySelectorAll" in root) {
      root.querySelectorAll(COMBINED_SELECTORS).forEach((el) => {
        hide(el);
      });
    }
  };

  const scan = (root: ParentNode | Element) => {
    if (stopped) return;
    checkSelectors(root);
    if (root instanceof HTMLAnchorElement) checkAnchor(root);
    if (root instanceof HTMLIFrameElement) checkIframe(root);
    if (root instanceof Element) checkOverlay(root);
    if ("querySelectorAll" in root) {
      root.querySelectorAll("a[href]").forEach((a) => checkAnchor(a as HTMLAnchorElement));
      root.querySelectorAll("iframe").forEach((f) => checkIframe(f as HTMLIFrameElement));
      root.querySelectorAll("div, a, section, aside").forEach((el) => checkOverlay(el));
    }
  };

  const onBodyCheck = () => {
    if (stopped || !document.body) return;
    scan(document.body);
  };

  const timer = window.setInterval(onBodyCheck, 2500);

  return {
    scan,
    stop() {
      stopped = true;
      window.clearInterval(timer);
      if (flushTimer !== undefined) window.clearTimeout(flushTimer);
    },
  };
}
