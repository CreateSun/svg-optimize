/**
 * 浏览器端把若干 SVG 写进同一个 PDF，一个 SVG 一页，保持矢量。
 *
 * 做法：svg2pdf.js 把 SVG 的路径、渐变、文字翻译成 PDF 绘图指令，jsPDF 负责分页和文件结构。
 * 两个库合起来约 600 KB，只在用户第一次点生成时才加载（见 loadPdfLibs），不进首屏。
 */

import type { PreparedSvg } from "./rasterize";

export type PageSizeName = "fit" | "a4" | "a3" | "a5" | "letter" | "legal";
export type Orientation = "auto" | "portrait" | "landscape";
export type ScaleMode = "fit" | "actual";

export interface PdfOptions {
  pageSize: PageSizeName;
  orientation: Orientation;
  /** 页边距，毫米 */
  marginMm: number;
  scale: ScaleMode;
  title: string;
}

export interface PdfSource {
  name: string;
  prepared: PreparedSvg;
  /** SVG 自身声明的尺寸，单位 CSS px（96 dpi） */
  widthPx: number;
  heightPx: number;
}

/** 单位 pt（1/72 英寸）。数值取自 ISO 216 与 ANSI 纸张规格。 */
export const PAGE_SIZES_PT: Record<Exclude<PageSizeName, "fit">, [number, number]> = {
  a3: [841.89, 1190.55],
  a4: [595.28, 841.89],
  a5: [419.53, 595.28],
  letter: [612, 792],
  legal: [612, 1008],
};

const PX_TO_PT = 72 / 96;
const MM_TO_PT = 72 / 25.4;

const UNIT_TO_PX: Record<string, number> = {
  "": 1,
  px: 1,
  pt: 96 / 72,
  pc: 16,
  mm: 96 / 25.4,
  cm: 96 / 2.54,
  in: 96,
};

function lengthToPx(value: string | null): number | null {
  if (!value) return null;
  const m = /^\s*([\d.]+)\s*([a-z%]*)\s*$/i.exec(value);
  if (!m) return null;
  const factor = UNIT_TO_PX[m[2].toLowerCase()];
  const n = parseFloat(m[1]);
  return factor && n > 0 ? n * factor : null;
}

/** 读 SVG 声明的尺寸；写成百分比、em 或没写时，退回 viewBox 的宽高。 */
export function intrinsicSizePx(prepared: PreparedSvg): { widthPx: number; heightPx: number } {
  const svg = new DOMParser().parseFromString(prepared.markup, "image/svg+xml").documentElement;
  const vb = (svg.getAttribute("viewBox") || "0 0 100 100").trim().split(/[\s,]+/).map(Number);
  const w = lengthToPx(svg.getAttribute("width"));
  const h = lengthToPx(svg.getAttribute("height"));
  if (w && h) return { widthPx: w, heightPx: h };
  if (w) return { widthPx: w, heightPx: w / prepared.aspect };
  if (h) return { widthPx: h * prepared.aspect, heightPx: h };
  return { widthPx: vb[2], heightPx: vb[3] };
}

/**
 * svg2pdf.js 对下面几类内容不报错，只是画不出来或画错（2.9.0 实测，见 /svg-to-pdf 页面的限制一节）。
 * 提前告诉用户，比转换完才发现少了东西好。
 */
export function svgWarnings(markup: string): string[] {
  const out: string[] = [];

  if (/\b(?:stroke\s*=\s*["']\s*url\(|stroke\s*:\s*url\()/i.test(markup)) {
    out.push("A gradient or pattern is used as a stroke. It is dropped in the PDF; gradient fills are fine.");
  }
  if (/<filter[\s>]/i.test(markup) || /\bfilter\s*[=:]\s*["']?\s*url\(/i.test(markup)) {
    out.push("Uses an SVG filter (blur, shadow, …). Filters are skipped, so the shape is drawn without the effect.");
  }

  const texts = markup.match(/<text[\s\S]*?<\/text>/gi);
  if (texts) {
    const joined = texts.join("").replace(/<[^>]*>/g, "");
    if (/[^\u0000-\u00ff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026\u20ac\u2122]/.test(joined)) {
      out.push("Text has characters the built-in PDF fonts cannot draw (CJK, Cyrillic, …); they come out garbled. Convert the text to outlines first.");
    } else {
      const standard = /^(arial|helvetica|times|times new roman|courier|courier new|sans-serif|serif|monospace)$/i;
      for (const m of markup.matchAll(/font-family\s*[:=]\s*["']?([^;">}]+)/gi)) {
        const families = m[1].split(",").map((f) => f.trim().replace(/^["']|["']$/g, ""));
        if (!families.some((f) => standard.test(f))) {
          out.push("Text uses a font that is not embedded, so it is drawn in Helvetica instead.");
          break;
        }
      }
    }
  }
  return out;
}

interface Layout {
  pageW: number;
  pageH: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** 算每一页的页面尺寸，以及 SVG 在页面上的位置和大小（都是 pt）。 */
export function layoutPage(src: PdfSource, opts: PdfOptions): Layout {
  const margin = opts.marginMm * MM_TO_PT;
  const naturalW = src.widthPx * PX_TO_PT;
  const naturalH = src.heightPx * PX_TO_PT;

  if (opts.pageSize === "fit") {
    return { pageW: naturalW + 2 * margin, pageH: naturalH + 2 * margin, x: margin, y: margin, w: naturalW, h: naturalH };
  }

  let [pw, ph] = PAGE_SIZES_PT[opts.pageSize];
  const landscape = opts.orientation === "auto" ? src.prepared.aspect > 1 : opts.orientation === "landscape";
  if (landscape && pw < ph) [pw, ph] = [ph, pw];
  if (!landscape && pw > ph) [pw, ph] = [ph, pw];

  const boxW = Math.max(1, pw - 2 * margin);
  const boxH = Math.max(1, ph - 2 * margin);
  let w: number;
  let h: number;
  if (opts.scale === "actual") {
    // 原尺寸放；放不下才缩小
    const k = Math.min(1, boxW / naturalW, boxH / naturalH);
    w = naturalW * k;
    h = naturalH * k;
  } else {
    const k = Math.min(boxW / naturalW, boxH / naturalH);
    w = naturalW * k;
    h = naturalH * k;
  }
  return { pageW: pw, pageH: ph, x: (pw - w) / 2, y: (ph - h) / 2, w, h };
}

export async function loadPdfLibs() {
  const [{ jsPDF }, { svg2pdf }] = await Promise.all([import("jspdf"), import("svg2pdf.js")]);
  return { jsPDF, svg2pdf };
}

export async function buildPdf(sources: PdfSource[], opts: PdfOptions): Promise<Uint8Array> {
  if (!sources.length) throw new Error("Add at least one SVG.");
  const { jsPDF, svg2pdf } = await loadPdfLibs();

  const first = layoutPage(sources[0], opts);
  const doc = new jsPDF({
    unit: "pt",
    format: [first.pageW, first.pageH],
    orientation: first.pageW > first.pageH ? "landscape" : "portrait",
    compress: true,
  });
  doc.setProperties({ title: opts.title, creator: "svg-optimize.com" });

  // svg2pdf 要读计算样式，SVG 必须挂在文档里
  const host = document.createElement("div");
  host.style.cssText = "position:absolute;left:-99999px;top:0;visibility:hidden;pointer-events:none";
  document.body.appendChild(host);
  try {
    for (let i = 0; i < sources.length; i++) {
      const src = sources[i];
      const L = i === 0 ? first : layoutPage(src, opts);
      if (i > 0) doc.addPage([L.pageW, L.pageH], L.pageW > L.pageH ? "landscape" : "portrait");
      host.innerHTML = src.prepared.markup;
      const el = host.querySelector("svg");
      if (!el) throw new Error(`${src.name}: no <svg> element found.`);
      try {
        await svg2pdf(el, doc, { x: L.x, y: L.y, width: L.w, height: L.h });
      } catch (e) {
        throw new Error(`${src.name}: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
  } finally {
    host.remove();
  }
  return new Uint8Array(doc.output("arraybuffer"));
}
