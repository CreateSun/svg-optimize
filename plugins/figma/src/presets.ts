import { optimize, type Config, type PluginConfig } from "svgo/dist/svgo.browser.js";

export type PresetId = "safe" | "monochrome" | "inline" | "keepIds";

export interface PresetMeta {
  id: PresetId;
  label: string;
  hint: string;
}

export const PRESETS: PresetMeta[] = [
  {
    id: "safe",
    label: "Safe",
    hint: "Lossless SVGO defaults, keeps viewBox intact.",
  },
  {
    id: "monochrome",
    label: "currentColor",
    hint: "Replaces fills & strokes with currentColor for single-color icons.",
  },
  {
    id: "inline",
    label: "Inline",
    hint: "Strips xmlns & width/height, keeps viewBox for inline HTML.",
  },
  {
    id: "keepIds",
    label: "Keep IDs",
    hint: "Preserves Figma layer IDs for CSS or JS animation.",
  },
];

export interface OptimizeOptions {
  preset: PresetId;
  floatPrecision: number;
  pretty: boolean;
  /**
   * True for a composite produced by combineSvgLayers (one root <svg> holding
   * several child <svg> elements). The "inline" preset's removeXMLNS and
   * removeDimensions are only safe on a standalone file:
   *   - removing the root xmlns makes browsers parse the download as generic
   *     XML and show a source tree instead of rendering it;
   *   - removeDimensions also strips width/height from the NESTED svgs, which
   *     each need those to size their viewport, so the layers collapse on top
   *     of each other.
   */
  combined?: boolean;
}

export interface OptimizeResult {
  svg: string;
  originalBytes: number;
  optimizedBytes: number;
  savedPercent: number;
  viewBox: string | null;
  warning: string | null;
}

/**
 * Custom SVGO plugin that normalizes non-empty fill/stroke colors to `currentColor`
 * so single-color icons inherit CSS text color cleanly.
 */
const toCurrentColorPlugin: PluginConfig = {
  name: "svgOptimizeToCurrentColor",
  fn: () => ({
    element: {
      enter: (node) => {
        for (const attr of ["fill", "stroke"] as const) {
          const val = node.attributes[attr];
          if (!val) continue;
          const lower = val.trim().toLowerCase();
          if (lower === "none" || lower === "transparent" || lower.startsWith("url(")) {
            continue;
          }
          node.attributes[attr] = "currentColor";
        }
      },
    },
  }),
};

/**
 * "Inline" for a combined SVG: drop width/height from the ROOT <svg> only.
 * SVGO's stock removeDimensions walks every <svg> element, and the nested ones
 * are the layers — without width/height each layer loses its viewport and the
 * shapes stack at the origin. removeXMLNS is skipped entirely: a downloaded
 * file without xmlns is shown as an XML source tree instead of rendering.
 */
const removeRootDimensionsPlugin: PluginConfig = {
  name: "svgOptimizeRemoveRootDimensions",
  fn: () => {
    let isRoot = false;
    return {
      element: {
        enter: (node, parentNode) => {
          isRoot = parentNode.type === "root";
          if (isRoot && node.name === "svg" && node.attributes.viewBox) {
            delete node.attributes.width;
            delete node.attributes.height;
          }
        },
      },
    };
  },
};

function buildSvgoConfig(opts: OptimizeOptions): Config {
  const precision = Math.max(0, Math.min(6, Math.round(opts.floatPrecision)));
  const overrides: Record<string, false> = {
    // Never drop viewBox — responsive icons and Figma exports break without it.
    removeViewBox: false,
  };
  if (opts.preset === "keepIds") {
    overrides.cleanupIds = false;
  }

  const plugins: PluginConfig[] = [
    {
      name: "preset-default",
      params: { overrides },
    },
  ];

  if (opts.preset === "monochrome") {
    plugins.push(toCurrentColorPlugin);
  }

  if (opts.preset === "inline") {
    if (opts.combined) {
      plugins.push(removeRootDimensionsPlugin);
    } else {
      plugins.push("removeDimensions", "removeXMLNS");
    }
  }

  return {
    multipass: true,
    floatPrecision: precision,
    js2svg: {
      pretty: opts.pretty,
      indent: 2,
    },
    plugins,
  };
}

export function utf8Bytes(str: string): number {
  return new TextEncoder().encode(str).length;
}

export function extractViewBox(svg: string): string | null {
  const match = /\bviewBox\s*=\s*["']([^"']+)["']/i.exec(svg);
  return match ? match[1].trim() : null;
}

export interface CombinableLayer {
  name: string;
  rawSvg: string;
  bounds?: { x: number; y: number; width: number; height: number };
}

function roundCoord(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Prefixes all `id="..."` attributes and `#id` references (`url(#...)`, `href="#..."`)
 * inside an SVG fragment so merging multiple SVGs never causes ID collisions.
 */
function scopeSvgIds(svg: string, prefix: string): string {
  const ids = new Set<string>();
  svg.replace(/\bid=(["'])([^"']+)\1/g, (_, _q: string, id: string) => {
    ids.add(id);
    return _;
  });
  if (ids.size === 0) return svg;

  let out = svg;
  for (const id of ids) {
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const next = `${prefix}${id}`;
    out = out
      .replace(new RegExp(`\\bid=(["'])${escaped}\\1`, "g"), `id=$1${next}$1`)
      .replace(new RegExp(`url\\(\\s*#${escaped}\\s*\\)`, "g"), `url(#${next})`)
      .replace(
        new RegExp(`((?:xlink:)?href=(["']))#${escaped}\\2`, "g"),
        `$1#${next}$2`
      );
  }
  return out;
}

function parseSvgDims(svg: string): { width: number; height: number; viewBox: string } {
  const vb = extractViewBox(svg);
  if (vb) {
    const parts = vb.split(/[\s,]+/).map(Number);
    if (parts.length === 4 && parts.every(Number.isFinite) && parts[2] > 0 && parts[3] > 0) {
      return { width: parts[2], height: parts[3], viewBox: vb };
    }
  }
  const wMatch = /\bwidth\s*=\s*["']([\d.]+)/i.exec(svg);
  const hMatch = /\bheight\s*=\s*["']([\d.]+)/i.exec(svg);
  const w = wMatch ? parseFloat(wMatch[1]) : 100;
  const h = hMatch ? parseFloat(hMatch[1]) : 100;
  return { width: w || 100, height: h || 100, viewBox: `0 0 ${w || 100} ${h || 100}` };
}

/**
 * Combines multiple exported SVG layers into a single composite SVG while preserving
 * each layer's relative canvas position via its bounding box.
 */
export function combineSvgLayers(layers: CombinableLayer[]): string {
  if (layers.length === 0) return "";
  if (layers.length === 1) return layers[0].rawSvg;

  let cursorX = 0;
  const normalized = layers.map((layer) => {
    const dims = parseSvgDims(layer.rawSvg);
    const hasBounds =
      layer.bounds &&
      Number.isFinite(layer.bounds.x) &&
      Number.isFinite(layer.bounds.y) &&
      layer.bounds.width > 0 &&
      layer.bounds.height > 0;
    const bounds = hasBounds
      ? layer.bounds!
      : { x: cursorX, y: 0, width: dims.width, height: dims.height };
    cursorX += bounds.width + 8;
    return { layer, dims, bounds };
  });

  const minX = Math.min(...normalized.map((n) => n.bounds.x));
  const minY = Math.min(...normalized.map((n) => n.bounds.y));
  const maxX = Math.max(...normalized.map((n) => n.bounds.x + n.bounds.width));
  const maxY = Math.max(...normalized.map((n) => n.bounds.y + n.bounds.height));

  const totalW = Math.max(1, roundCoord(maxX - minX));
  const totalH = Math.max(1, roundCoord(maxY - minY));

  const children = normalized.map(({ layer, dims, bounds }, idx) => {
    const scoped = scopeSvgIds(layer.rawSvg, `s${idx}_`)
      .replace(/<\?xml[\s\S]*?\?>/gi, "")
      .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
      .trim();

    const innerMatch = /<svg\b[^>]*>([\s\S]*?)<\/svg>/i.exec(scoped);
    const inner = innerMatch ? innerMatch[1].trim() : scoped;
    const x = roundCoord(bounds.x - minX);
    const y = roundCoord(bounds.y - minY);
    const w = roundCoord(bounds.width);
    const h = roundCoord(bounds.height);

    return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${dims.viewBox}" overflow="visible">${inner}</svg>`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}" fill="none">${children.join("")}</svg>`;
}

export function optimizeSvg(rawSvg: string, opts: OptimizeOptions): OptimizeResult {
  const originalBytes = utf8Bytes(rawSvg);
  if (!rawSvg.trim()) {
    return {
      svg: "",
      originalBytes: 0,
      optimizedBytes: 0,
      savedPercent: 0,
      viewBox: null,
      warning: null,
    };
  }

  try {
    const out = optimize(rawSvg, buildSvgoConfig(opts));
    const data = out.data;

    // Guard against SVGO path rewrite producing NaN coordinates (same check as svg-optimize.com).
    if (typeof data !== "string" || /\bNaN\b/.test(data)) {
      return {
        svg: rawSvg,
        originalBytes,
        optimizedBytes: originalBytes,
        savedPercent: 0,
        viewBox: extractViewBox(rawSvg),
        warning:
          "SVGO emitted NaN path coordinates for this layer — fell back to original SVG. Inspect it with the NaN Path tool on svg-optimize.com.",
      };
    }

    const optimizedBytes = utf8Bytes(data);
    const savedPercent =
      originalBytes > 0 ? ((originalBytes - optimizedBytes) / originalBytes) * 100 : 0;

    return {
      svg: data,
      originalBytes,
      optimizedBytes,
      savedPercent,
      viewBox: extractViewBox(data),
      warning: null,
    };
  } catch (err) {
    return {
      svg: rawSvg,
      originalBytes,
      optimizedBytes: originalBytes,
      savedPercent: 0,
      viewBox: extractViewBox(rawSvg),
      warning: `Optimization failed (${err instanceof Error ? err.message : String(err)}); showing original SVG.`,
    };
  }
}

/** Converts a Figma layer name such as "ic/arrow-right 24" into a valid React component name. */
export function sanitizeComponentName(layerName: string): string {
  const words = layerName
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "SvgIcon";
  const pascal = words.map((w) => w[0].toUpperCase() + w.slice(1)).join("");
  return /^[0-9]/.test(pascal) ? `Icon${pascal}` : pascal;
}

const ATTR_MAP: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  "xlink:href": "xlinkHref",
  "xmlns:xlink": "xmlnsXlink",
  "xml:space": "xmlSpace",
  "xml:lang": "xmlLang",
};

function toCamelAttr(name: string): string {
  const lower = name.toLowerCase();
  if (ATTR_MAP[lower]) return ATTR_MAP[lower];
  if (lower.startsWith("data-") || lower.startsWith("aria-")) return name;
  return name.replace(/[-:]([a-z])/gi, (_, ch: string) => ch.toUpperCase());
}

function cssStyleToObject(styleStr: string): string {
  const entries = styleStr
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const idx = part.indexOf(":");
      if (idx === -1) return null;
      const prop = part
        .slice(0, idx)
        .trim()
        .replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
      const val = part.slice(idx + 1).trim().replace(/"/g, '\\"');
      return `${prop}: "${val}"`;
    })
    .filter((v): v is string => v !== null);
  return `{{ ${entries.join(", ")} }}`;
}

/** Converts an SVG string into a ready-to-paste React JSX or TSX component. */
export function svgToJsx(
  svg: string,
  layerName = "SvgIcon",
  typescript = true
): string {
  const componentName = sanitizeComponentName(layerName);

  // Strip XML declaration & comments
  let body = svg
    .replace(/<\?xml[\s\S]*?\?>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim();

  // Convert inline style="..." into JSX style={{ ... }}
  body = body.replace(/\bstyle="([^"]*)"/g, (_, css: string) => `style=${cssStyleToObject(css)}`);

  // Convert hyphenated/namespaced SVG attributes to React camelCase
  body = body.replace(
    /(\s)([a-zA-Z_:][-a-zA-Z0-9_:.]*)(=)/g,
    (_, space: string, attr: string, eq: string) => `${space}${toCamelAttr(attr)}${eq}`
  );

  // Inject {...props} onto the root <svg> tag
  body = body.replace(/<svg\b([^>]*)>/, "<svg$1 {...props}>");

  const indented = body
    .split("\n")
    .map((line) => `    ${line}`)
    .join("\n");

  if (typescript) {
    return [
      `import type { SVGProps } from "react";`,
      ``,
      `export function ${componentName}(props: SVGProps<SVGSVGElement>) {`,
      `  return (`,
      indented,
      `  );`,
      `}`,
    ].join("\n");
  }

  return [
    `export function ${componentName}(props) {`,
    `  return (`,
    indented,
    `  );`,
    `}`,
  ].join("\n");
}
