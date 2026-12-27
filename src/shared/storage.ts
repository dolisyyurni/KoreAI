import type { Settings } from "./types";

export const DEFAULTS: Settings = {
  enabled: true,
  categories: { porn: true, gambling: true, ads: true },
  imageAI: true,
  textAI: true,
  sensitivity: "normal",
  allowlist: [],
  pin: null,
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