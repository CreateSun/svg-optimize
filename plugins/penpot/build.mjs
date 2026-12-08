#!/usr/bin/env node
/**
 * Builds the Penpot plugin into plugins/penpot/dist/:
 *   - dist/manifest.json
 *   - dist/icon.png
 *   - dist/plugin.js
 *   - dist/index.html (self-contained UI with inlined JS)
 */
import * as esbuild from "esbuild";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const distDir = join(here, "dist");
const publicPenpotDir = resolve(here, "..", "..", "public", "penpot");
const isWatch = process.argv.includes("--watch");
const syncPublic = process.argv.includes("--sync-public");

function syncToPublic() {
  if (!syncPublic) return;
  mkdirSync(publicPenpotDir, { recursive: true });
  for (const file of ["manifest.json", "icon.png", "plugin.js", "index.html"]) {
    copyFileSync(join(distDir, file), join(publicPenpotDir, file));
  }
  console.log(`[penpot] synced dist/ -> public/penpot/`);
}

mkdirSync(distDir, { recursive: true });
copyFileSync(join(here, "public", "manifest.json"), join(distDir, "manifest.json"));
copyFileSync(
  resolve(here, "..", "figma", "assets", "icon.png"),
  join(distDir, "icon.png")
);

function writeIndexHtml(jsCode) {
  const template = readFileSync(join(here, "src", "index.html"), "utf8");
  const safeScript = jsCode
    .replace(/<\/script/gi, "<\\/script")
    .replace(/<!--/g, "<\\!--");
  const html = template.replace(
    "<!-- __INLINE_SCRIPT__ -->",
    () => `<script>\n${safeScript}\n</script>`
  );
  const outPath = join(distDir, "index.html");
  writeFileSync(outPath, html, "utf8");
  const kb = (Buffer.byteLength(html, "utf8") / 1024).toFixed(1);
  console.log(`[penpot] wrote dist/index.html (${kb} KB)`);
}

const inlineUiPlugin = {
  name: "inline-penpot-ui",
  setup(build) {
    build.onEnd((result) => {
      if (result.errors.length > 0) return;
      const out = result.outputFiles?.[0];
      if (out) writeIndexHtml(out.text);
    });
  },
};

const pluginOptions = {
  entryPoints: [join(here, "src", "plugin.ts")],
  bundle: true,
  format: "iife",
  target: "es2020",
  minify: !isWatch,
  outfile: join(distDir, "plugin.js"),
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
  const [pCtx, uCtx] = await Promise.all([
    esbuild.context(pluginOptions),
    esbuild.context(uiOptions),
  ]);
  await Promise.all([pCtx.watch(), uCtx.watch()]);
  console.log("[penpot] watching src/ for changes...");
} else {
  await Promise.all([esbuild.build(pluginOptions), esbuild.build(uiOptions)]);
  const kb = (readFileSync(join(distDir, "plugin.js")).length / 1024).toFixed(1);
  console.log(`[penpot] wrote dist/plugin.js (${kb} KB)`);
  syncToPublic();
}
