import type { TextResponse } from "../shared/messages";

type Result = TextResponse["result"];
type Pipe = (text: string) => Promise<{ label: string; score: number }[]>;

let pipe: Promise<Pipe | null> | null = null;

async function createPipe(): Promise<Pipe | null> {
  const found = await fetch(chrome.runtime.getURL("models/text-classifier/config.json"))
    .then((r) => r.ok).catch(() => false);
  if (!found) return null;
  const { pipeline, env } = await import("@huggingface/transformers");
  env.allowRemoteModels = false; 
  env.localModelPath = chrome.runtime.getURL("models/");
  env.useWasmCache = false;
  const wasm = env.backends.onnx.wasm!;
  wasm.numThreads = 1;
  wasm.wasmPaths = {
    mjs: chrome.runtime.getURL("ort/ort-wasm-simd-threaded.asyncify.mjs"),
    wasm: chrome.runtime.getURL("ort/ort-wasm-simd-threaded.asyncify.wasm"),
  };
  return (await pipeline("text-classification", "text-classifier", { dtype: "q8" })) as unknown as Pipe;
}

export async function classifyText(text: string): Promise<Result> {
  try {
    pipe ??= createPipe();
    const run = await pipe;
    if (!run) return null;
    const [top] = await run(text.slice(0, 1500));
    const label = top.label.toLowerCase();
    if (label !== "porn" && label !== "gambling" && label !== "safe") return null;
    return { label, score: top.score };
  } catch (e) {
    console.warn("classifyText", e);
    return null;
  }
}