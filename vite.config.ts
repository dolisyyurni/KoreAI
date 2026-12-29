import { copyFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";

const root = import.meta.dirname;
const r = (p: string) => resolve(root, p);

const copyStatic = (): Plugin => ({
  name: "copy-static",
  closeBundle() {
    for (const file of readdirSync(r("dist/assets"))) {
      if (file.endsWith(".wasm")) rmSync(r(`dist/assets/${file}`));
    }
    mkdirSync(r("dist/content"), { recursive: true });
    copyFileSync(r("manifest.json"), r("dist/manifest.json"));
    copyFileSync(r("src/content/blur.css"), r("dist/content/blur.css"));
    copyFileSync(r("src/content/adblock.css"), r("dist/content/adblock.css"));
  },
});

export default defineConfig(({ mode }) => {
  if (mode === "content") {
    return {
      publicDir: false,
      build: {
        outDir: "dist",
        emptyOutDir: false,
        lib: {
          entry: r("src/content/page-analyzer.ts"),
          formats: ["iife"],
          name: "KoreAI",
          fileName: () => "content.js",
        },
      },
    };
  }
  if (mode === "guard") {
    return {
      publicDir: false,
      build: {
        outDir: "dist",
        emptyOutDir: false,
        lib: {
          entry: r("src/content/popup-guard.ts"),
          formats: ["iife"],
          name: "KoreAIGuard",
          fileName: () => "popup-guard.js",
        },
      },
    };
  }
  return {
    base: "./",
    plugins: [copyStatic()],
    build: {
      outDir: "dist",
      emptyOutDir: true,
      modulePreload: false,
      chunkSizeWarningLimit: 4000,
      rollupOptions: {
        input: {
          background: r("src/background/service-worker.ts"),
          offscreen: r("src/offscreen/offscreen.html"),
          popup: r("src/ui/popup/index.html"),
          options: r("src/ui/options/index.html"),
          blocked: r("src/ui/blocked/index.html"),
        },
        output: {
          entryFileNames: (c) => (c.name === "background" ? "background.js" : "assets/[name]-[hash].js"),
        },
      },
    },
  };
});
