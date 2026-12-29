import { normalizeDomain } from "../../shared/domain";
import { checkPin, createPin } from "../../shared/pin";
import { getSettings, resetStats, saveSettings } from "../../shared/storage";
import type { Sensitivity, Settings } from "../../shared/types";

const $ = <T extends HTMLElement = HTMLInputElement>(id: string) => document.getElementById(id) as T;

const status = (text: string, isError = false) => {
  const el = $("status");
  el.textContent = text;
  el.classList.toggle("error", isError);
};

async function save(patch: Partial<Settings>): Promise<void> {
  await saveSettings(patch);
  status("Saved.");
}

function open(s: Settings): void {
  $("lock").hidden = true;
  $("panel").hidden = false;
  $("imageAI").checked = s.imageAI;
  $("textAI").checked = s.textAI;
  $<HTMLSelectElement>("sensitivity").value = s.sensitivity;
  $<HTMLTextAreaElement>("allowlist").value = s.allowlist.join("\n");
}

$("imageAI").addEventListener("change", () => void save({ imageAI: $("imageAI").checked }));
$("textAI").addEventListener("change", () => void save({ textAI: $("textAI").checked }));
$("sensitivity").addEventListener("change", () =>
  void save({ sensitivity: $<HTMLSelectElement>("sensitivity").value as Sensitivity }));

$("saveList").addEventListener("click", () => {
  const box = $<HTMLTextAreaElement>("allowlist");
  const list = [...new Set(box.value.split(/\s+/).map(normalizeDomain).filter((d): d is string => !!d))];
  box.value = list.join("\n");
  void save({ allowlist: list });
});

$("savePin").addEventListener("click", async () => {
  const pin = $("newPin").value;
  if (pin.length < 4) return status("PIN must be at least 4 characters.", true);
  await save({ pin: await createPin(pin) });
  $("newPin").value = "";
});

$("removePin").addEventListener("click", () => void save({ pin: null }));

$("resetStats").addEventListener("click", async () => {
  await resetStats();
  status("Counters reset.");
});

$<HTMLFormElement>("lock").addEventListener("submit", async (e) => {
  e.preventDefault();
  const s = await getSettings();
  if (await checkPin($("unlockPin").value, s.pin)) {
    status("");
    open(s);
  } else {
    status("Incorrect PIN.", true);
  }
});

void getSettings().then((s) => (s.pin ? ($("lock").hidden = false) : open(s)));
