"use client";
import dynamic from "next/dynamic";

/**
 * 工具本体在浏览器里才加载：服务端不打包 jsPDF，页面首屏 JS 也不背它。
 * jsPDF 与 svg2pdf.js 本身还要等用户第一次放进文件才会下载（见 lib/pdf.ts）。
 */
const SvgToPdfTool = dynamic(() => import("./SvgToPdfTool").then((m) => m.SvgToPdfTool), {
  ssr: false,
  loading: () => (
    <div className="rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-8 text-center text-gray-500">
      Loading converter…
    </div>
  ),
});

export function SvgToPdfToolLoader() {
  return <SvgToPdfTool />;
}
