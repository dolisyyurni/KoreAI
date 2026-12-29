import { matchesDomain, normalizeDomain } from "../../shared/domain";
import type { Request, TabStatsResponse } from "../../shared/messages";
import { checkPin } from "../../shared/pin";
import { getSettings, getStats, onStatsChanged, saveSettings } from "../../shared/storage";
import type { Category, Settings, Stats } from "../../shared/types";

const $ = <T extends HTMLElement = HTMLInputElement>(id: string) => document.getElementById(id) as T;
const CATEGORIES: Category[] = ["ads", "gambling", "porn"];
const ROW_MAP: Record<Category, string> = {
  ads: "rowAds",
  gambling: "rowGambling",
  porn: "rowPorn",
};

let host: string | null = null;
let tabId: number | null = null;
let toastTimer: number | undefined;

function formatCount(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 10000) return `${(n / 1000).toFixed(1)}k`;
  return n.toLocaleString("en-US");
}

function showStatus(text: string, isError = false): void {
  const el = $("status");
  el.textContent = text;
  el.classList.toggle("error", isError);
  if (toastTimer !== undefined) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    el.textContent = "";
    el.classList.remove("error");
  }, 2600);
}

function renderStats(stats: Stats, tabCount?: number): void {
  $("statAds").textContent = formatCount(stats.adsBlocked + stats.popupsBlocked);
  $("statPages").textContent = formatCount(stats.pagesBlocked);
  if (tabCount !== undefined) {
    $("statTab").textContent = formatCount(tabCount);
  }
}

function render(s: Settings): void {
  $("enabled").checked = s.enabled;
  const statusLine = $("statusLine");
  statusLine.classList.toggle("off", !s.enabled);
  $("statusTitle").textContent = s.enabled ? "Active" : "Paused";

  for (const c of CATEGORIES) {
    $(c).checked = s.categories[c];
    $(c).disabled = !s.enabled;
    $(ROW_MAP[c]).classList.toggle("disabled", !s.enabled);
  }

  $("pinWrap").hidden = !s.pin;

  const allow = $<HTMLButtonElement>("allow");
  const siteHost = $("siteHost");
  const siteNote = $("siteNote");

  if (!host) {
    allow.hidden = true;
    siteHost.textContent = "Browser page";
    siteNote.textContent = "Filtering applies to web pages";
    siteNote.className = "site-note";
    return;
  }

  const allowed = matchesDomain(host, s.allowlist);
  siteHost.textContent = host;
  allow.hidden = false;

  if (allowed) {
    allow.textContent = "Protect";
    siteNote.textContent = "Allowlisted on this site";
    siteNote.className = "site-note negative";
  } else if (!s.enabled) {
    allow.textContent = "Allow";
    siteNote.textContent = "Protection is paused";
    siteNote.className = "site-note negative";
  } else {
    allow.textContent = "Allow";
    siteNote.textContent = "Protected on this site";
    siteNote.className = "site-note positive";
  }
}

async function change(patch: (s: Settings) => Partial<Settings>, weakens: boolean): Promise<void> {
  const s = await getSettings();
  if (weakens && !(await checkPin($("pin").value, s.pin))) {
    showStatus("Incorrect PIN", true);
    render(s);
    return;
  }
  const next = await saveSettings(patch(s));
  render(next);
  showStatus("Saved");
}

$("enabled").addEventListener("change", () => {
  const on = $("enabled").checked;
  void change(() => ({ enabled: on }), !on);
});

for (const c of CATEGORIES) {
  $(c).addEventListener("change", () => {
    const on = $(c).checked;
    void change((s) => ({ categories: { ...s.categories, [c]: on } }), !on);
  });
}

$("allow").addEventListener("click", async () => {
  if (!host) return;
  const target = host;
  const listed = matchesDomain(target, (await getSettings()).allowlist);
  await change(
    (s) => ({
      allowlist: listed ? s.allowlist.filter((d) => !matchesDomain(target, [d])) : [...s.allowlist, target],
    }),
    !listed,
  );
});

$("options").addEventListener("click", () => chrome.runtime.openOptionsPage());

async function refreshTabStats(): Promise<void> {
  if (tabId === null) {
    $("statTab").textContent = "0";
    return;
  }
  try {
    const msg: Request = { type: "get-tab-stats", tabId };
    const res = (await chrome.runtime.sendMessage(msg)) as TabStatsResponse;
    $("statTab").textContent = formatCount(res?.count ?? 0);
  } catch {
    $("statTab").textContent = "0";
  }
}

async function init(): Promise<void> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  tabId = tab?.id ?? null;
  host = tab?.url?.startsWith("http") ? normalizeDomain(tab.url) : null;
  const [settings, stats] = await Promise.all([getSettings(), getStats()]);
  render(settings);
  renderStats(stats, 0);
  void refreshTabStats();
  onStatsChanged((next) => {
    renderStats(next);
    void refreshTabStats();
  });
}

void init();
