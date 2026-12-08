#!/usr/bin/env node
/**
 * Builds the Figma plugin into plugins/figma/dist/:
 *   - dist/code.js  (Figma QuickJS sandbox, target ES2017)
 *   - dist/ui.html  (single self-contained HTML with inlined JS & CSS)
 *
 * Usage:
 *   node build.mjs
 *   node build.mjs --watch
 */
import * as esbuild from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const distDir = join(here, "dist");
const isWatch = process.argv.includes("--watch");

mkdirSync(distDir, { recursive: true });

function writeUiHtml(jsCode) {
  const template = readFileSync(join(here, "src", "ui.html"), "utf8");
  const safeScript = jsCode
    .replace(/<\/script/gi, "<\\/script")
    .replace(/<!--/g, "<\\!--");
  const html = template.replace(
    "<!-- __INLINE_SCRIPT__ -->",
    () => `<script>\n${safeScript}\n</script>`
  );
  const outPath = join(distDir, "ui.html");
  writeFileSync(outPath, html, "utf8");
  const kb = (Buffer.byteLength(html, "utf8") / 1024).toFixed(1);
  console.log(`[figma] wrote dist/ui.html (${kb} KB)`);
}

const inlineUiPlugin = {
  name: "inline-ui-html",
  setup(build) {
    build.onEnd((result) => {
      if (result.errors.length > 0) return;
      const out = result.outputFiles?.[0];
      if (out) writeUiHtml(out.text);
    });
  },
};

const codeOptions = {
  entryPoints: [join(here, "src", "code.ts")],
  bundle: true,
  format: "iife",
  target: "es2017",
  minify: !isWatch,
  outfile: join(distDir, "code.js"),
};

const uiOptions = {
  entryPoints: [join(here, "src", "ui.ts")],
  bundle: true,
  format: "iife",
  platform: "browser",
  target: "es2020",
  charset: "ascii",
  minify: !isWatch,
  write: false,
  nodePaths: [resolve(here, "node_modules"), resolve(here, "..", "..", "node_modules")],
  plugins: [inlineUiPlugin],
};

if (isWatch) {
  const [codeCtx, uiCtx] = await Promise.all([
    esbuild.context(codeOptions),
    esbuild.context(uiOptions),
  ]);
  await Promise.all([codeCtx.watch(), uiCtx.watch()]);
  console.log("[figma] watching src/ for changes...");
} else {
  await Promise.all([esbuild.build(codeOptions), esbuild.build(uiOptions)]);
  const codeKb = (readFileSync(join(distDir, "code.js")).length / 1024).toFixed(1);
  console.log(`[figma] wrote dist/code.js (${codeKb} KB)`);
}
