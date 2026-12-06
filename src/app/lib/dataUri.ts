/**
 * SVG → data URI。两种写法：
 *
 * - base64：UTF-8 字节再 base64，体积固定是字节数的 4/3，任何地方都能直接用。
 * - URL 编码：只转义在 URL / CSS / HTML 属性里会出问题的字符，其余原样保留。
 *   SVG 绝大部分是 ASCII，所以通常比 base64 小，gzip 之后差得更多。
 *
 * 纯函数，无依赖，浏览器和 Node（实测脚本）共用。
 */

export const BASE64_PREFIX = "data:image/svg+xml;base64,";
export const URL_PREFIX = "data:image/svg+xml,";

/** UTF-8 安全的 base64。btoa 只吃 Latin-1，中文或 emoji 直接传进去会抛错。 */
export function toBase64DataUri(svg: string): string {
  const bytes = new TextEncoder().encode(svg);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return BASE64_PREFIX + btoa(binary);
}

export interface UrlEncodeOptions {
  /** 把换行、制表符和连续空格压成一个空格，并去掉标签之间的空白。默认 true。 */
  collapseWhitespace?: boolean;
}

/**
 * 需要转义的 ASCII 字符：
 * - `%` `#`：URL 本身的语义字符，不转义会截断或误解析
 * - `<` `>` `"` `{` `}` `|` `\` `^` `` ` ``：RFC 3986 不允许出现在 URL 里
 * - 控制字符（换行等）：CSS 字符串里不允许原样换行
 * `'` 不转义：结果总是放进双引号里使用。
 */
const UNSAFE_ASCII = /[\u0000-\u001f\u007f%#<>"{}|\\^`]/g;

function escapeAscii(ch: string): string {
  return "%" + ch.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0");
}

export function collapseSvgWhitespace(svg: string): string {
  return svg
    .replace(/[\r\n\t]+/g, " ")
    .replace(/ {2,}/g, " ")
    .replace(/>\s+</g, "><")
    .trim();
}

export function toUrlEncodedDataUri(svg: string, opts: UrlEncodeOptions = {}): string {
  let s = opts.collapseWhitespace === false ? svg : collapseSvgWhitespace(svg);
  // 属性的双引号换成单引号，省掉 `%22` 的 3 个字节。
  // 源文件里已经有单引号时不能换（比如 font-family="'Open Sans'"），否则引号会配错。
  if (!s.includes("'")) s = s.replace(/"/g, "'");
  s = s.replace(UNSAFE_ASCII, escapeAscii);
  // 非 ASCII 按 UTF-8 百分号编码，这样不依赖 `;charset=utf-8`。
  s = s.replace(/[^\u0000-\u007f]+/g, (m) => encodeURIComponent(m));
  return URL_PREFIX + s;
}

export type Usage = "css" | "img" | "raw";

export function wrapUsage(uri: string, usage: Usage): string {
  if (usage === "css") return `background-image: url("${uri}");`;
  if (usage === "img") return `<img src="${uri}" alt="">`;
  return uri;
}

/** data URI 是 ASCII，length 就是字节数。 */
export function byteLength(s: string): number {
  return new TextEncoder().encode(s).length;
}
