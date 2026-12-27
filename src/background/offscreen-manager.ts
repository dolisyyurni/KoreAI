import type { OffscreenRequest } from "../shared/messages";

const PATH = "src/offscreen/offscreen.html";
let creating: Promise<void> | null = null;

async function ensureOffscreen(): Promise<void> {
  const existing = await chrome.runtime.getContexts({ contextTypes: ["OFFSCREEN_DOCUMENT"] });
  if (existing.length) return;
  creating ??= chrome.offscreen
    .createDocument({
      url: PATH,
      reasons: ["WORKERS"],
      justification: "Menjalankan model AI lokal untuk memeriksa gambar dan teks.",
    })
    .finally(() => { creating = null; });
  await creating;
}

export async function askOffscreen<T>(message: OffscreenRequest): Promise<T> {
  await ensureOffscreen();
  return chrome.runtime.sendMessage(message);
}