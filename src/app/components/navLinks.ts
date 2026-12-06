/** 全站导航数据，页头与页脚共用。新增页面在这里登记一次即可。 */
export type NavItem = { href: string; en: string; zh: string; hint_en?: string; hint_zh?: string };

export const TOOL_LINKS: NavItem[] = [
  { href: "/", en: "SVG Optimizer", zh: "SVG 优化", hint_en: "Batch-optimize with SVGO", hint_zh: "批量 SVGO 优化" },
  { href: "/svg-compressor", en: "SVG Compressor", zh: "SVG 压缩", hint_en: "Clean up and simplify", hint_zh: "清理与简化" },
  { href: "/svg-edit", en: "SVG Editor", zh: "SVG 编辑器", hint_en: "Edit code with live preview", hint_zh: "代码编辑 + 实时预览" },
  { href: "/svg-to-ico", en: "SVG to ICO", zh: "SVG 转 ICO", hint_en: "Multi-size favicon.ico", hint_zh: "多尺寸 favicon" },
  { href: "/svg-to-pdf", en: "SVG to PDF", zh: "SVG 转 PDF", hint_en: "Vector PDF, one page per file", hint_zh: "矢量 PDF" },
  { href: "/svg-to-base64", en: "SVG to Base64", zh: "SVG 转 Base64", hint_en: "Data URIs with sizes", hint_zh: "Data URI 与体积对比" },
];

export const GUIDE_LINKS: NavItem[] = [
  { href: "/svg-optimization", en: "SVG Optimization", zh: "SVG 优化实测" },
  { href: "/svgo", en: "SVGO Online", zh: "SVGO 在线" },
  { href: "/what-is-svg", en: "What Is SVG", zh: "SVG 是什么" },
  { href: "/svg-vs-png", en: "SVG vs PNG", zh: "SVG 与 PNG" },
  { href: "/svg-viewbox", en: "SVG viewBox", zh: "SVG viewBox" },
  { href: "/svg-nan-path", en: "NaN in SVG Paths", zh: "NaN 路径检查" },
];
