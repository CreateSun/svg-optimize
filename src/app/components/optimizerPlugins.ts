/**
 * Plain-language notes for the SVGO plugins that can change how a file looks
 * or behaves. Plugins not listed here only remove bytes the renderer ignores.
 */
export const PLUGIN_NOTES: Record<string, { en: string; zh: string }> = {
  removeViewBox: {
    en: "Without a viewBox the icon stops scaling with CSS width and height.",
    zh: "去掉 viewBox 后，图标不再随 CSS 宽高缩放。",
  },
  removeDimensions: {
    en: "Drops width and height; the icon fills its container instead.",
    zh: "去掉 width / height，图标会撑满容器。",
  },
  cleanupIDs: {
    en: "Renames or drops IDs. Breaks CSS, JS or <use> that refer to them.",
    zh: "重命名或删除 ID，引用这些 ID 的 CSS / JS / <use> 会失效。",
  },
  removeTitle: {
    en: "Screen readers read the <title>. Keep it for meaningful icons.",
    zh: "读屏软件会读 <title>，有含义的图标建议保留。",
  },
  removeDesc: {
    en: "Removes the accessible description.",
    zh: "会删除无障碍描述。",
  },
  removeXMLNS: {
    en: "Only for SVG inlined in HTML. A standalone .svg file stops opening.",
    zh: "只适合内联到 HTML 的 SVG，单独的 .svg 文件将无法打开。",
  },
  removeRasterImages: {
    en: "Deletes embedded PNG or JPG images from the file.",
    zh: "会删除文件里嵌入的 PNG / JPG 位图。",
  },
  removeStyleElement: {
    en: "Deletes <style> blocks, so classes lose their colours.",
    zh: "删除 <style>，依赖 class 的颜色会丢失。",
  },
  removeScriptElement: {
    en: "Deletes <script>. Safe for icons, breaks interactive SVG.",
    zh: "删除 <script>，图标无影响，交互式 SVG 会失效。",
  },
  convertShapeToPath: {
    en: "Turns rect and circle into paths; harder to edit by hand later.",
    zh: "把 rect / circle 转成 path，之后不方便手改。",
  },
  mergePaths: {
    en: "Merges paths with the same style. Can affect hover or animation targets.",
    zh: "合并样式相同的路径，可能影响 hover 或动画目标。",
  },
  inlineStyles: {
    en: "Moves <style> rules onto elements. Overrides from outside CSS get harder.",
    zh: "把 <style> 规则写到元素上，外部 CSS 覆盖会变难。",
  },
  collapseGroups: {
    en: "Removes wrapping groups. Layer names from your design tool go away.",
    zh: "去掉多余的分组，设计软件里的图层名会消失。",
  },
};

export function isRisky(id: string) {
  return id in PLUGIN_NOTES;
}
