import Link from "next/link";

/** 全站页脚。工具页和内容页共用，新增页面在这里登记一次即可。 */
export function SiteFooter({ lang }: { lang: "en" | "zh" }) {
  return (
      <footer className="text-gray-400 text-xs text-center select-none py-4 pt-8">
        <div className="flex flex-wrap justify-center gap-8 py-4 text-sm">
          <Link
            href={lang === "en" ? "/" : "/zh"}
            className="text-blue-600 hover:text-gray-700"
          >
            Home
          </Link>
          <Link
            href="/svg-edit"
            className="text-blue-600 hover:text-gray-700"
          >
            {lang === "zh" ? "SVG 编辑器" : "SVG Editor"}
          </Link>
          <Link
            href="/what-is-svg"
            className="text-blue-600 hover:text-gray-700"
          >
            {lang === "zh" ? "SVG 是什么" : "What Is SVG"}
          </Link>
          <Link
            href="/svg-vs-png"
            className="text-blue-600 hover:text-gray-700"
          >
            {lang === "zh" ? "SVG 与 PNG" : "SVG vs PNG"}
          </Link>
          <Link
            href="/svg-viewbox"
            className="text-blue-600 hover:text-gray-700"
          >
            viewBox
          </Link>
          <Link href="/svgo" className="text-blue-600 hover:text-gray-700">
            SVGO
          </Link>
          <Link
            href="/svg-nan-path"
            className="text-blue-600 hover:text-gray-700"
          >
            {lang === "zh" ? "NaN 路径检查" : "NaN in Paths"}
          </Link>
          <Link
            href="/svg-optimization"
            className="text-blue-600 hover:text-gray-700"
          >
            {lang === "zh" ? "SVG 优化实测" : "SVG Optimization"}
          </Link>
          <Link
            href="/svg-compressor"
            className="text-blue-600 hover:text-gray-700"
          >
            {lang === "zh" ? "SVG 压缩" : "SVG Compressor"}
          </Link>
          <Link
            href="/svg-to-ico"
            className="text-blue-600 hover:text-gray-700"
          >
            {lang === "zh" ? "SVG 转 ICO" : "SVG to ICO"}
          </Link>
          <Link
            href="/svg-to-pdf"
            className="text-blue-600 hover:text-gray-700"
          >
            {lang === "zh" ? "SVG 转 PDF" : "SVG to PDF"}
          </Link>
          <Link
            href="/svg-to-base64"
            className="text-blue-600 hover:text-gray-700"
          >
            {lang === "zh" ? "SVG 转 Base64" : "SVG to Base64"}
          </Link>
          <Link
            href={lang === "en" ? "/privacy" : "/zh/privacy"}
            className="text-blue-600 hover:text-gray-700"
          >
            Privacy Policy
          </Link>
        </div>
        <div className="flex justify-center pt-2">
          <a
            href="https://peerpush.com/p/svg-optimize"
            target="_blank"
            rel="noopener"
            aria-label="SVG Optimize on PeerPush"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://peerpush.com/p/svg-optimize/badge.png"
              alt="SVG Optimize on PeerPush"
              width={230}
              height={65}
              loading="lazy"
              style={{ width: 230, height: "auto" }}
            />
          </a>
        </div>
        <div>
          &copy; {new Date().getFullYear()} - SVG Optimizer&nbsp;|&nbsp;Powered by SVG
          Optimizer
        </div>
      </footer>
  );
}
