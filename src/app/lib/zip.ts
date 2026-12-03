export interface ZipItem {
  filename: string;
  svg: string;
}

/**
 * 把文件名清成可以放进 ZIP 的形式：去掉路径分隔符和控制字符，去掉结尾的
 * `.svg`（调用方会统一补一次，避免出现 `paste_xxx.svg.svg`），空名回落成 `image`。
 */
function baseName(raw: string): string {
  const cleaned = raw
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_")
    .replace(/\.svg$/i, "")
    .trim();
  return cleaned || "image";
}

/**
 * 同名文件加 ` (2)`、` (3)`。比较时不区分大小写：macOS / Windows 解压后
 * `Logo.svg` 和 `logo.svg` 是同一个文件，会互相覆盖。
 */
export function uniqueNames(filenames: string[]): string[] {
  const seen = new Set<string>();
  return filenames.map((raw) => {
    const base = baseName(raw);
    let name = `${base}.svg`;
    for (let n = 2; seen.has(name.toLowerCase()); n++) {
      name = `${base} (${n}).svg`;
    }
    seen.add(name.toLowerCase());
    return name;
  });
}

/**
 * 在浏览器里把多个优化后的 SVG 打成一个 ZIP。fflate 只在点击下载时才加载，
 * 首页和工具页的首屏 JS 不背它。
 */
export async function buildZip(items: ZipItem[]): Promise<Blob> {
  const { zipSync, strToU8 } = await import("fflate");
  const names = uniqueNames(items.map((i) => i.filename));
  const files: Record<string, Uint8Array> = {};
  items.forEach((item, i) => {
    files[names[i]] = strToU8(item.svg);
  });
  // level 9：SVG 是文本，压缩率好，几十个文件也在毫秒级。
  const data = zipSync(files, { level: 9 });
  return new Blob([data as BlobPart], { type: "application/zip" });
}
