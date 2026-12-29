import { combine, decide } from "../detection/decision-engine";
import { matchesDomain } from "../shared/domain";
import type { Request, TextResponse } from "../shared/messages";
import { getSettings, onSettingsChanged } from "../shared/storage";
import type { ContentCategory, PageSignals, Settings } from "../shared/types";
import { observeDom } from "./dom-observer";
import { createImageScanner } from "./image-scanner";

const TEXT_EXEMPT = /(^|\.)(google\.(com|co\.id)|bing\.com|duckduckgo\.com|wikipedia\.org)$/;

let stop: (() => void) | null = null;

function pageHosts(): string[] {
  const hosts = [location.hostname];
  const top = location.ancestorOrigins?.[location.ancestorOrigins.length - 1];
  if (top && top !== "null") hosts.push(new URL(top).hostname);
  return hosts;
}

function readSignals(): PageSignals {
  const join = (sel: string, max: number) =>
    Array.from(document.querySelectorAll(sel), (e) => e.textContent ?? "").join(" ").slice(0, max);
  return {
    url: location.href,
    title: document.title,
    description: document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content ?? "",
    headings: join("h1, h2", 2000),
    linkText: join("a", 5000),
    body: document.body?.innerText.slice(0, 20000) ?? "",
  };
}

async function analyzeText(s: Settings, active: ContentCategory[]): Promise<boolean> {
  const signals = readSignals();
  let verdict = decide(signals, s.sensitivity, active);
  if (verdict.action === "review" && s.textAI) {
    const msg: Request = { type: "classify-text", text: `${signals.title}\n${signals.description}\n${signals.body}` };
    const res = (await chrome.runtime.sendMessage(msg)) as TextResponse;
    verdict = combine(verdict, res.result);
  }
  if (verdict.action !== "block") return false;
  const msg: Request = { type: "block-page", category: verdict.category! };
  await chrome.runtime.sendMessage(msg);
  return true;
}

function start(s: Settings): void {
  stop?.();
  stop = null;
  const root = document.documentElement;
  const on = s.enabled && !pageHosts().some((h) => matchesDomain(h, s.allowlist));
  const images = on && s.categories.porn && s.imageAI;
  root.setAttribute("data-bp-images", images ? "on" : "off");
  if (!on) return;

  const scanner = images ? createImageScanner(s.sensitivity) : null;
  const active = (["porn", "gambling"] as const).filter((c) => s.categories[c]);
  const textCheck = window === top && active.length > 0 && !TEXT_EXEMPT.test(location.hostname);

  let busy = false;
  let blocked = false;
  const check = async () => {
    if (!textCheck || busy || blocked || !document.body) return;
    busy = true;
    try { blocked = await analyzeText(s, active); } catch {}
    busy = false;
  };

  const stopDom = observeDom({
    added: (el) => scanner?.scan(el),
    srcChanged: (img) => scanner?.rescan(img),
    changed: () => void check(),
  });

  const ready = () => { scanner?.scan(document); void check(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready, { once: true });
  else ready();

  stop = () => { stopDom(); scanner?.stop(); };
}

void getSettings().then(start);
onSettingsChanged(start);