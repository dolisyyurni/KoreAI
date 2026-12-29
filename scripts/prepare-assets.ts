import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { MobileNetV2Model } from "nsfwjs/models/mobilenet_v2";

const modelDir = "public/models/nsfw-image";
mkdirSync(modelDir, { recursive: true });
const json = (await MobileNetV2Model.modelJson()).default as { weightsManifest: { paths: string[] }[] };
const paths = json.weightsManifest.flatMap((g) => g.paths);
for (const [i, bundle] of MobileNetV2Model.weightBundles.entries()) {
  writeFileSync(`${modelDir}/${paths[i]}`, Buffer.from((await bundle()).default, "base64"));
}
writeFileSync(`${modelDir}/model.json`, JSON.stringify(json));

mkdirSync("public/ort", { recursive: true });
for (const f of ["ort-wasm-simd-threaded.asyncify.mjs", "ort-wasm-simd-threaded.asyncify.wasm"]) {
  copyFileSync(`node_modules/onnxruntime-web/dist/${f}`, `public/ort/${f}`);
}
console.log("Assets ready: image model and WASM runtime.");
