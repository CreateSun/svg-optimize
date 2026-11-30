/**
 * 把若干张已经渲染好的位图打包成一个 .ico 文件。
 *
 * ICO 结构：6 字节文件头 + 每张图 16 字节目录项 + 各张图的数据。
 * 每张图的数据可以是 PNG 原文件（Vista 起支持），也可以是不带文件头的 BMP（DIB）。
 * 这里两种都写：
 * - "png"：每个尺寸都存 PNG，文件最小，现代浏览器和 Windows 都认。
 * - "compatible"：256 用 PNG，其余用 32 位 BMP。和 Windows 自带图标、ImageMagick
 *   默认输出一致，旧版 Windows 和一些老的图标解析库只认 BMP。
 *
 * 纯函数，不碰 DOM，方便在 Node 里测。
 */

export type IcoFormat = "png" | "compatible";

export interface IcoImage {
  /** 像素宽高，1–256 */
  size: number;
  /** 这一尺寸的 PNG 文件字节 */
  png: Uint8Array;
  /** 这一尺寸的 RGBA 像素（自上而下、逐行），长度 size*size*4 */
  rgba: Uint8ClampedArray;
}

/** 32 位 BMP（DIB）：40 字节 BITMAPINFOHEADER + 自下而上的 BGRA + 1 位 AND 掩码。 */
export function encodeDib(size: number, rgba: Uint8ClampedArray): Uint8Array {
  const pixelBytes = size * size * 4;
  const maskRow = Math.ceil(size / 32) * 4; // 每行按 32 位对齐
  const maskBytes = maskRow * size;
  const out = new Uint8Array(40 + pixelBytes + maskBytes);
  const v = new DataView(out.buffer);
  v.setUint32(0, 40, true); // biSize
  v.setInt32(4, size, true); // biWidth
  v.setInt32(8, size * 2, true); // biHeight：ICO 里要写成 XOR + AND 两块的总高
  v.setUint16(12, 1, true); // biPlanes
  v.setUint16(14, 32, true); // biBitCount
  v.setUint32(16, 0, true); // BI_RGB
  v.setUint32(20, pixelBytes + maskBytes, true); // biSizeImage
  // 其余字段保持 0

  let o = 40;
  for (let y = size - 1; y >= 0; y--) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      out[o++] = rgba[i + 2]; // B
      out[o++] = rgba[i + 1]; // G
      out[o++] = rgba[i]; // R
      out[o++] = rgba[i + 3]; // A
    }
  }
  // AND 掩码：1 = 透明。32 位图标靠 alpha 通道，但旧解析器只看掩码，所以按 alpha 填上。
  for (let row = 0; row < size; row++) {
    const y = size - 1 - row;
    const base = 40 + pixelBytes + row * maskRow;
    for (let x = 0; x < size; x++) {
      if (rgba[(y * size + x) * 4 + 3] === 0) {
        out[base + (x >> 3)] |= 0x80 >> (x & 7);
      }
    }
  }
  return out;
}

export function encodeIco(images: IcoImage[], format: IcoFormat): Uint8Array {
  if (!images.length) throw new Error("no images");
  const sorted = [...images].sort((a, b) => a.size - b.size);
  const payloads = sorted.map((img) => {
    if (img.size < 1 || img.size > 256) throw new Error(`bad size ${img.size}`);
    const usePng = format === "png" || img.size >= 256;
    return usePng ? img.png : encodeDib(img.size, img.rgba);
  });

  const headerBytes = 6 + 16 * sorted.length;
  const total = headerBytes + payloads.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total);
  const v = new DataView(out.buffer);
  v.setUint16(0, 0, true); // reserved
  v.setUint16(2, 1, true); // type 1 = icon
  v.setUint16(4, sorted.length, true);

  let offset = headerBytes;
  sorted.forEach((img, i) => {
    const e = 6 + i * 16;
    const dim = img.size >= 256 ? 0 : img.size; // 0 表示 256
    out[e] = dim;
    out[e + 1] = dim;
    out[e + 2] = 0; // 调色板颜色数
    out[e + 3] = 0; // reserved
    v.setUint16(e + 4, 1, true); // planes
    v.setUint16(e + 6, 32, true); // bit count
    v.setUint32(e + 8, payloads[i].length, true);
    v.setUint32(e + 12, offset, true);
    out.set(payloads[i], offset);
    offset += payloads[i].length;
  });
  return out;
}

/** 读回目录项，用于测试和在页面上展示「文件里实际有什么」。 */
export function readIcoDirectory(bytes: Uint8Array) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (v.getUint16(0, true) !== 0 || v.getUint16(2, true) !== 1) throw new Error("not an ico");
  const count = v.getUint16(4, true);
  return Array.from({ length: count }, (_, i) => {
    const e = 6 + i * 16;
    const length = v.getUint32(e + 8, true);
    const offset = v.getUint32(e + 12, true);
    const isPng =
      bytes[offset] === 0x89 && bytes[offset + 1] === 0x50 && bytes[offset + 2] === 0x4e;
    return { size: bytes[e] || 256, bitCount: v.getUint16(e + 6, true), length, offset, isPng };
  });
}
