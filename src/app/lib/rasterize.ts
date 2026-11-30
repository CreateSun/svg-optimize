/**
 * 浏览器端把 SVG 画成指定尺寸的正方形位图。
 *
 * 关键点：每个尺寸都直接按目标尺寸重新渲染 SVG，而不是先画一张 256 再缩小。
 * 缩小会让 16×16 的细线发虚，这正是矢量源的优势所在。
 */

export interface RasterOptions {
  /** 四周留白，占边长的百分比，0–40 */
  paddingPercent: number;
  /** null = 透明背景 */
  background: string | null;
}

export interface PreparedSvg {
  markup: string;
  /** 宽 / 高 */
  aspect: number;
}

function parseLength(value: string | null): number | null {
  if (!value) return null;
  const m = /^\s*([\d.]+)\s*(px)?\s*$/i.exec(value);
  return m ? parseFloat(m[1]) : null;
}

/** 补齐 xmlns 和 viewBox，算出宽高比。没有 viewBox 的 SVG 改宽高只会裁切，不会缩放。 */
export function prepareSvg(text: string): PreparedSvg {
  const doc = new DOMParser().parseFromString(text, "image/svg+xml");
  const svg = doc.documentElement;
  if (svg.nodeName.toLowerCase() !== "svg" || doc.querySelector("parsererror")) {
    throw new Error("This file could not be read as SVG.");
  }
  svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");

  let vb = svg
    .getAttribute("viewBox")
    ?.trim()
    .split(/[\s,]+/)
    .map(Number);
  if (!vb || vb.length !== 4 || vb.some((n) => !Number.isFinite(n)) || vb[2] <= 0 || vb[3] <= 0) {
    const w = parseLength(svg.getAttribute("width"));
    const h = parseLength(svg.getAttribute("height"));
    if (w && h) {
      vb = [0, 0, w, h];
    } else {
      vb = measureBBox(text);
    }
    svg.setAttribute("viewBox", vb.join(" "));
  }
  return { markup: new XMLSerializer().serializeToString(svg), aspect: vb[2] / vb[3] };
}

/** 既没有 viewBox 也没有数字宽高时，把 SVG 挂进页面量一下内容的边界框。 */
function measureBBox(text: string): number[] {
  const host = document.createElement("div");
  host.style.cssText = "position:absolute;left:-99999px;top:0;visibility:hidden";
  host.innerHTML = text;
  document.body.appendChild(host);
  try {
    const el = host.querySelector("svg") as SVGSVGElement | null;
    const b = el?.getBBox();
    if (b && b.width > 0 && b.height > 0) return [b.x, b.y, b.width, b.height];
    return [0, 0, 100, 100];
  } finally {
    host.remove();
  }
}

function loadImage(markup: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml" }));
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("The browser could not render this SVG."));
    };
    img.src = url;
  });
}

export async function rasterize(
  prepared: PreparedSvg,
  size: number,
  opts: RasterOptions
): Promise<{ png: Uint8Array; rgba: Uint8ClampedArray; dataUrl: string }> {
  const inner = Math.max(1, Math.round(size * (1 - (2 * opts.paddingPercent) / 100)));
  const w = prepared.aspect >= 1 ? inner : Math.max(1, Math.round(inner * prepared.aspect));
  const h = prepared.aspect >= 1 ? Math.max(1, Math.round(inner / prepared.aspect)) : inner;

  // 按目标像素重写宽高，让浏览器在这个尺寸上直接栅格化
  const doc = new DOMParser().parseFromString(prepared.markup, "image/svg+xml");
  doc.documentElement.setAttribute("width", String(w));
  doc.documentElement.setAttribute("height", String(h));
  const img = await loadImage(new XMLSerializer().serializeToString(doc.documentElement));

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available in this browser.");
  if (opts.background) {
    ctx.fillStyle = opts.background;
    ctx.fillRect(0, 0, size, size);
  }
  ctx.drawImage(img, Math.round((size - w) / 2), Math.round((size - h) / 2), w, h);

  const rgba = ctx.getImageData(0, 0, size, size).data;
  const blob: Blob = await new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG encoding failed."))), "image/png")
  );
  const png = new Uint8Array(await blob.arrayBuffer());
  return { png, rgba, dataUrl: canvas.toDataURL("image/png") };
}
