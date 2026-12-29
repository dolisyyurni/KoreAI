import { matchesDomain, normalizeDomain } from "../../shared/domain";
import { checkPin } from "../../shared/pin";
import { getSettings, saveSettings } from "../../shared/storage";
import type { Category, Settings } from "../../shared/types";

const $ = <T extends HTMLElement = HTMLInputElement>(id: string) => document.getElementById(id) as T;
const CATEGORIES: Category[] = ["porn", "gambling", "ads"];
let host: string | null = null;

function render(s: Settings): void {
  $("enabled").checked = s.enabled;
  for (const c of CATEGORIES) {
    $(c).checked = s.categories[c];
    $(c).disabled = !s.enabled;
  }
  $("pin").hidden = !s.pin;
  const allow = $<HTMLButtonElement>("allow");
  allow.hidden = !host;
  if (host) {
    allow.textContent = matchesDomain(host, s.allowlist) ? `Lindungi lagi ${host}` : `Izinkan ${host}`;
  }
}

async function change(patch: (s: Settings) => Partial<Settings>, weakens: boolean): Promise<void> {
  const s = await getSettings();
  if (weakens && !(await checkPin($("pin").value, s.pin))) {
    $("status").textContent = "PIN salah.";
    return render(s);
  }
  render(await saveSettings(patch(s)));
  $("status").textContent = "Tersimpan. Muat ulang halaman jika perlu.";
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
  const h = host;
  const listed = matchesDomain(h, (await getSettings()).allowlist);
  await change(
    (s) => ({ allowlist: listed ? s.allowlist.filter((d) => !matchesDomain(h, [d])) : [...s.allowlist, h] }),
    !listed,
  );
});

$("options").addEventListener("click", () => chrome.runtime.openOptionsPage());

async function init(): Promise<void> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  host = tab?.url?.startsWith("http") ? normalizeDomain(tab.url) : null;
  render(await getSettings());
}
void init();