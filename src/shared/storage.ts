import type { Settings, Stats } from "./types";

export const DEFAULTS: Settings = {
  enabled: true,
  categories: { porn: true, gambling: true, ads: true },
  imageAI: true,
  textAI: true,
  sensitivity: "normal",
  allowlist: [],
  pin: null,
};

export const EMPTY_STATS: Stats = {
  adsBlocked: 0,
  popupsBlocked: 0,
  pagesBlocked: 0,
};

export async function getSettings(): Promise<Settings> {
  const { settings } = await chrome.storage.local.get("settings");
  const saved = (settings ?? {}) as Partial<Settings>;
  return { ...DEFAULTS, ...saved, categories: { ...DEFAULTS.categories, ...saved.categories } };
}

export async function saveSettings(patch: Partial<Settings>): Promise<Settings> {
  const next = { ...(await getSettings()), ...patch };
  await chrome.storage.local.set({ settings: next });
  return next;
}

export function onSettingsChanged(cb: (s: Settings) => void): void {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.settings) void getSettings().then(cb);
  });
}

export async function getStats(): Promise<Stats> {
  const { stats } = await chrome.storage.local.get("stats");
  const saved = (stats ?? {}) as Partial<Stats>;
  return { ...EMPTY_STATS, ...saved };
}

export async function incrementStats(delta: Partial<Stats>): Promise<Stats> {
  const cur = await getStats();
  const next: Stats = {
    adsBlocked: cur.adsBlocked + (delta.adsBlocked ?? 0),
    popupsBlocked: cur.popupsBlocked + (delta.popupsBlocked ?? 0),
    pagesBlocked: cur.pagesBlocked + (delta.pagesBlocked ?? 0),
  };
  await chrome.storage.local.set({ stats: next });
  return next;
}

export async function resetStats(): Promise<Stats> {
  await chrome.storage.local.set({ stats: EMPTY_STATS });
  return { ...EMPTY_STATS };
}

export function onStatsChanged(cb: (stats: Stats) => void): void {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.stats) void getStats().then(cb);
  });
}
