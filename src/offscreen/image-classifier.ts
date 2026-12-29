import * as tf from "@tensorflow/tfjs";
import { load, type NSFWJS, type PredictionType } from "nsfwjs/core";
import type { ImageLabel, Sensitivity } from "../shared/types";
import { labelFromPredictions } from "./image-labels";

let model: Promise<NSFWJS> | null = null;
function getModel(): Promise<NSFWJS> {
  model ??= (async () => {
    tf.enableProdMode();
    await tf.ready();
    return load(chrome.runtime.getURL("models/nsfw-image/"), { size: 224 });
  })().catch((e) => { model = null; throw e; });
  return model;
}

const cache = new Map<string, PredictionType[]>();
let chain: Promise<unknown> = Promise.resolve();

async function predict(url: string): Promise<PredictionType[] | "vector"> {
  const hit = cache.get(url);
  if (hit) return hit;
  const res = await fetch(url, { credentials: "omit", signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const blob = await res.blob();
  if (blob.type.includes("svg")) return "vector";
  const bitmap = await createImageBitmap(blob, { resizeWidth: 224, resizeHeight: 224 });
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 224;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0);
  bitmap.close();
  const predictions = await (await getModel()).classify(canvas);
  cache.set(url, predictions);
  if (cache.size > 500) cache.delete(cache.keys().next().value!);
  return predictions;
}

export function classifyImage(url: string, sensitivity: Sensitivity): Promise<ImageLabel> {
  const job = chain.then(async (): Promise<ImageLabel> => {
    const p = await predict(url);
    return p === "vector" ? "safe" : labelFromPredictions(p, sensitivity);
  }).catch((e) => { console.warn("classifyImage", e); return "unknown" as const; });
  chain = job;
  return job;
}