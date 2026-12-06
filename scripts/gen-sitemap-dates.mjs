/**
 * 在构建期算出每一页的 lastmod，写进 src/app/sitemap-dates.json。
 *
 * 为什么不能放在 sitemap.ts 里跑：
 * OpenNext 把 sitemap 这条路由放进 worker 里执行，而 worker 里没有 git，
 * `execSync("git log …")` 必然抛错，于是每次请求都落到写死的 FALLBACK，
 * lastmod 从此再也不更新。构建期算好、以 JSON 模块的形式打进 bundle，
 * 才能保证线上拿到的是真实的提交时间。
 *
 * 没有 git（比如 CI 只传了源码快照）时保留上一次的 JSON，不要覆盖成空。
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outFile = join(root, "src/app/sitemap-dates.json");

/** 每一页真正会改变内容的源文件。page.tsx 往往只是薄壳，正文在 components/*.tsx 里。 */
const PAGE_SOURCES = {
  "/": ["src/app/page.tsx", "src/app/components/home.tsx", "src/app/components/EnglishArticle.tsx"],
  "/zh": ["src/app/zh/page.tsx", "src/app/components/home.tsx", "src/app/components/ZhArticle.tsx"],
  "/privacy": ["src/app/privacy/page.tsx"],
  "/svg-edit": ["src/app/svg-edit/page.tsx", "src/app/components/SvgEditWorkspace.tsx"],
  "/svg-compressor": ["src/app/svg-compressor/page.tsx", "src/app/components/CompressorArticle.tsx"],
  "/svg-optimization": [
    "src/app/svg-optimization/page.tsx",
    "src/app/components/SvgOptimizationArticle.tsx",
  ],
  "/svg-to-ico": [
    "src/app/svg-to-ico/page.tsx",
    "src/app/components/SvgToIcoArticle.tsx",
    "src/app/components/SvgToIcoTool.tsx",
  ],
  "/svg-to-pdf": [
    "src/app/svg-to-pdf/page.tsx",
    "src/app/components/SvgToPdfArticle.tsx",
    "src/app/components/SvgToPdfTool.tsx",
  ],
  "/svg-to-base64": [
    "src/app/svg-to-base64/page.tsx",
    "src/app/components/SvgToBase64Article.tsx",
    "src/app/components/SvgToBase64Tool.tsx",
    "src/app/lib/dataUri.ts",
  ],
  "/what-is-svg": ["src/app/what-is-svg/page.tsx", "src/app/components/WhatIsSvgArticle.tsx"],
  "/svg-vs-png": ["src/app/svg-vs-png/page.tsx", "src/app/components/SvgVsPngArticle.tsx"],
  "/svg-viewbox": ["src/app/svg-viewbox/page.tsx", "src/app/components/SvgViewBoxArticle.tsx"],
  "/svgo": ["src/app/svgo/page.tsx", "src/app/components/SvgoArticle.tsx"],
  "/svg-nan-path": ["src/app/svg-nan-path/page.tsx", "src/app/components/NanArticle.tsx"],
};

function gitLastCommit(sources) {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cI", "--", ...sources], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return out || null;
  } catch {
    return null;
  }
}

const previous = existsSync(outFile) ? JSON.parse(readFileSync(outFile, "utf8")) : {};

const dates = {};
let fromGit = 0;
for (const [route, sources] of Object.entries(PAGE_SOURCES)) {
  const iso = gitLastCommit(sources);
  if (iso) {
    dates[route] = iso.slice(0, 10);
    fromGit += 1;
  } else if (previous[route]) {
    dates[route] = previous[route];
  }
}

if (fromGit === 0) {
  console.warn("[sitemap-dates] git 不可用，保留现有 JSON，不覆盖");
  process.exit(0);
}

writeFileSync(outFile, `${JSON.stringify(dates, null, 2)}\n`);
console.log(`[sitemap-dates] 写入 ${Object.keys(dates).length} 条（${fromGit} 条来自 git）`);
