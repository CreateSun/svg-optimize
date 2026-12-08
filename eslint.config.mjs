import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

/**
 * Next 16 移除了 `next lint`，这里直接用 ESLint 的 flat config。
 * eslint-config-next 16 自己就是 flat config 数组，不需要再套 FlatCompat。
 */
export default defineConfig([
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    // eslint-config-next 16 带上了 React Compiler 的规则集。这几处 effect 里的
    // setState 是有意的：一是等外部脚本（/svgo-web.js）加载完再置 ready，
    // 二是 svgFiles/params 变化后重算结果——都是「同步外部系统后更新本地状态」，
    // 不是可以挪到渲染期的派生值。reactCompiler 没有开启，运行时行为不变，
    // 所以降为 warn，避免整仓库 lint 红着，也避免以后真问题被淹没。
    rules: {
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  globalIgnores([
    ".next/**",
    ".open-next/**",
    ".vercel/**",
    ".wrangler/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // 构建产物：esbuild 打的 IIFE，源码在 scripts/build-svgo-web.mjs
    "public/svgo-web.js",
    // Penpot 插件静态托管产物，源码在 plugins/penpot/
    "public/penpot/**",
    // 独立设计平台插件目录（自有 tsconfig 与构建）
    "plugins/**",
  ]),
]);
