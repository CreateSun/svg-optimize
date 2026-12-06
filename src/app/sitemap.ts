import dates from "./sitemap-dates.json";

/**
 * 每一页的 lastmod 由 `scripts/gen-sitemap-dates.mjs` 在构建前算好，写进
 * sitemap-dates.json。
 *
 * 不要在这里读 git。原因：OpenNext 把这条路由放进 worker 里执行，worker
 * 没有 git，`execSync` 会抛错，于是整站 lastmod 会静默退化成写死的旧日期，
 * Google 判定不可信后直接忽略这一列。2026-11-30 实测过：线上 11 条
 * lastmod 全部等于回退常量。
 */
const LAST_MOD: Record<string, string> = dates;

function lastModifiedFor(path: string): Date {
  const day = LAST_MOD[path];
  if (day) return new Date(`${day}T00:00:00+08:00`);
  // 新增页面却忘了登记源文件时，宁可用一个明显不新的日期，也不要报「刚刚更新」。
  return new Date("2026-01-01T00:00:00+08:00");
}

type Entry = {
  path: string;
  changeFrequency: "daily" | "weekly" | "monthly";
  priority: number;
};

const ENTRIES: Entry[] = [
  { path: "/", changeFrequency: "daily", priority: 1 },
  { path: "/zh", changeFrequency: "weekly", priority: 0.8 },
  { path: "/privacy", changeFrequency: "monthly", priority: 0.5 },
  { path: "/svg-edit", changeFrequency: "weekly", priority: 0.8 },
  { path: "/svg-compressor", changeFrequency: "weekly", priority: 0.8 },
  { path: "/svg-optimization", changeFrequency: "weekly", priority: 0.9 },
  { path: "/svg-to-ico", changeFrequency: "weekly", priority: 0.9 },
  { path: "/svg-to-pdf", changeFrequency: "weekly", priority: 0.9 },
  { path: "/svg-to-base64", changeFrequency: "weekly", priority: 0.9 },
  { path: "/what-is-svg", changeFrequency: "monthly", priority: 0.6 },
  { path: "/svg-vs-png", changeFrequency: "monthly", priority: 0.6 },
  { path: "/svg-viewbox", changeFrequency: "monthly", priority: 0.6 },
  { path: "/svgo", changeFrequency: "monthly", priority: 0.6 },
  { path: "/svg-nan-path", changeFrequency: "monthly", priority: 0.6 },
];

export default function Sitemap() {
  return ENTRIES.map(({ path, changeFrequency, priority }) => ({
    url: path === "/" ? "https://svg-optimize.com" : `https://svg-optimize.com${path}`,
    lastModified: lastModifiedFor(path),
    changeFrequency,
    priority,
  }));
}
