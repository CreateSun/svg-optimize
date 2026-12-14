import { test } from "node:test";
import assert from "node:assert/strict";
import * as esbuild from "esbuild";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { rmSync } from "node:fs";
import { tmpdir } from "node:os";

const here = dirname(fileURLToPath(import.meta.url));
const pluginRoot = join(here, "..");
const outFile = join(tmpdir(), `svg-opt-figma-test-${process.pid}.mjs`);

await esbuild.build({
  entryPoints: [join(pluginRoot, "src", "presets.ts")],
  bundle: true,
  format: "esm",
  platform: "node",
  outfile: outFile,
});

const mod = await import(pathToFileURL(outFile).href);
const { optimizeSvg, svgToJsx, sanitizeComponentName, extractViewBox, combineSvgLayers } = mod;

const SAMPLE_FIGMA_SVG = `
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <!-- Figma comment -->
  <g id="arrow-icon">
    <path d="M5.0000 12.0000H19.0000" stroke="#1E1E1E" stroke-width="2" stroke-linecap="round"/>
    <path d="M12.0000 5.0000L19.0000 12.0000L12.0000 19.0000" stroke="#1E1E1E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>
`;

test("safe preset reduces bytes and preserves viewBox", () => {
  const res = optimizeSvg(SAMPLE_FIGMA_SVG, {
    preset: "safe",
    floatPrecision: 2,
    pretty: false,
  });
  assert.equal(res.warning, null);
  assert.ok(res.optimizedBytes < res.originalBytes, "expected smaller output");
  assert.equal(res.viewBox, "0 0 24 24");
  assert.ok(!res.svg.includes("Figma comment"));
});

test("monochrome preset replaces colors with currentColor while keeping fill=none", () => {
  const res = optimizeSvg(SAMPLE_FIGMA_SVG, {
    preset: "monochrome",
    floatPrecision: 2,
    pretty: false,
  });
  assert.ok(res.svg.includes('stroke="currentColor"'));
  assert.ok(!res.svg.includes("#1E1E1E"));
  assert.ok(res.svg.includes('fill="none"'));
});

test("inline preset removes xmlns and width/height but keeps viewBox", () => {
  const res = optimizeSvg(SAMPLE_FIGMA_SVG, {
    preset: "inline",
    floatPrecision: 2,
    pretty: false,
  });
  assert.ok(!res.svg.includes("xmlns="));
  assert.ok(!res.svg.includes('width="24"'));
  assert.ok(res.svg.includes('viewBox="0 0 24 24"'));
});

test("keepIds preset preserves Figma layer ids", () => {
  const res = optimizeSvg(SAMPLE_FIGMA_SVG, {
    preset: "keepIds",
    floatPrecision: 2,
    pretty: false,
  });
  assert.ok(res.svg.includes('id="arrow-icon"'));
});

test("svgToJsx converts attributes and emits valid TSX / JSX component", () => {
  const res = optimizeSvg(SAMPLE_FIGMA_SVG, {
    preset: "monochrome",
    floatPrecision: 2,
    pretty: false,
  });
  const tsx = svgToJsx(res.svg, "ic/arrow-right 24", true);
  assert.ok(tsx.includes("export function IcArrowRight24(props: SVGProps<SVGSVGElement>)"));
  assert.ok(tsx.includes("strokeWidth="));
  assert.ok(tsx.includes("strokeLinecap="));
  assert.ok(tsx.includes("{...props}"));

  const jsx = svgToJsx(res.svg, "24/home", false);
  assert.ok(jsx.includes("export function Icon24Home(props)"));
  assert.ok(!jsx.includes("SVGProps"));
});

test("sanitizeComponentName handles punctuation and leading digits", () => {
  assert.equal(sanitizeComponentName("ic/arrow-right 24"), "IcArrowRight24");
  assert.equal(sanitizeComponentName("16px_logo"), "Icon16pxLogo");
  assert.equal(sanitizeComponentName("   "), "SvgIcon");
});

test("extractViewBox reads viewBox attribute", () => {
  assert.equal(extractViewBox('<svg viewBox="0 0 32 32"></svg>'), "0 0 32 32");
  assert.equal(extractViewBox("<svg width='32'></svg>"), null);
});

test("combineSvgLayers merges multiple shapes preserving relative bounds and scoping colliding IDs", () => {
  const rectA = `<svg xmlns="http://www.w3.org/2000/svg" width="91" height="78" viewBox="0 0 91 78"><defs><clipPath id="clip0"><rect width="91" height="78"/></clipPath></defs><path clip-path="url(#clip0)" fill="#B1B2B5" d="M0 0h91v78H0z"/></svg>`;
  const rectB = `<svg xmlns="http://www.w3.org/2000/svg" width="245" height="11" viewBox="0 0 245 11"><defs><clipPath id="clip0"><rect width="245" height="11"/></clipPath></defs><path clip-path="url(#clip0)" fill="#B1B2B5" d="M0 0h245v11H0z"/></svg>`;

  const merged = combineSvgLayers([
    { name: "Rect A", rawSvg: rectA, bounds: { x: 100, y: 200, width: 91, height: 78 } },
    { name: "Rect B", rawSvg: rectB, bounds: { x: 191, y: 278, width: 245, height: 11 } },
  ]);

  assert.equal(extractViewBox(merged), "0 0 336 89");
  assert.ok(merged.includes('x="0" y="0" width="91" height="78"'));
  assert.ok(merged.includes('x="91" y="78" width="245" height="11"'));
  assert.ok(merged.includes('id="s0_clip0"') && merged.includes('id="s1_clip0"'));
  assert.ok(merged.includes('url(#s0_clip0)') && merged.includes('url(#s1_clip0)'));

  const optimized = optimizeSvg(merged, { preset: "safe", floatPrecision: 2, pretty: false });
  assert.equal(optimized.warning, null);
  assert.equal(optimized.viewBox, "0 0 336 89");
});

// Regression: "inline" on a COMBINED svg used to strip the root xmlns and the
// width/height of every NESTED svg. The download then opened as an XML source
// tree instead of rendering, and the layers collapsed onto each other.
test("inline preset keeps xmlns and nested layer dimensions on a combined svg", () => {
  const layerA = `<svg xmlns="http://www.w3.org/2000/svg" width="34" height="134" viewBox="0 0 34 134"><path fill="#D9D9D9" d="M0 0h34v134H0z"/></svg>`;
  const layerB = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="20" viewBox="0 0 16 20"><path fill="#D9D9D9" d="M0 0h16v20H0z"/></svg>`;

  const merged = combineSvgLayers([
    { name: "A", rawSvg: layerA, bounds: { x: 0, y: 0, width: 34, height: 134 } },
    { name: "B", rawSvg: layerB, bounds: { x: 43, y: 60, width: 16, height: 20 } },
  ]);
  assert.ok(merged.includes('xmlns="http://www.w3.org/2000/svg"'));

  const out = optimizeSvg(merged, {
    preset: "inline",
    floatPrecision: 2,
    pretty: false,
    combined: true,
  });

  // The file still declares the SVG namespace, so a browser renders it.
  assert.ok(
    out.svg.includes('xmlns="http://www.w3.org/2000/svg"'),
    "root xmlns must survive on a combined svg, otherwise browsers show XML source"
  );

  // The root is sized by viewBox only (that is what "inline" means) ...
  const rootTag = /<svg\b[^>]*>/.exec(out.svg)[0];
  assert.ok(!/\bwidth=/.test(rootTag), `root should drop width, got: ${rootTag}`);
  assert.ok(!/\bheight=/.test(rootTag), `root should drop height, got: ${rootTag}`);
  assert.ok(/viewBox="0 0 59 134"/.test(rootTag));

  // ... but every nested layer keeps the width/height that positions it.
  const nested = out.svg.match(/<svg\b[^>]*\bx=[^>]*>/g) || [];
  assert.equal(nested.length, 1, "expected one offset (nested) svg");
  assert.ok(/\bwidth="16"/.test(nested[0]) && /\bheight="20"/.test(nested[0]),
    `nested layer lost its size, got: ${nested[0]}`);
});

test("inline preset still strips dims and xmlns for a standalone svg", () => {
  const out = optimizeSvg(SAMPLE_FIGMA_SVG, {
    preset: "inline",
    floatPrecision: 2,
    pretty: false,
  });
  assert.ok(!/xmlns=/.test(out.svg), "standalone inline output should stay xmlns-free");
  const rootTag = /<svg\b[^>]*>/.exec(out.svg)[0];
  assert.ok(!/\bwidth=/.test(rootTag) && !/\bheight=/.test(rootTag));
});

process.on("exit", () => {
  rmSync(outFile, { force: true });
});
