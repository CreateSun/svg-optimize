import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { GUIDE_LINKS, TOOL_LINKS } from "./navLinks";

/** 全站页脚。工具页和内容页共用，新增页面在 navLinks.ts 登记一次即可。 */
export function SiteFooter({ lang }: { lang: "en" | "zh" }) {
  const zh = lang === "zh";
  return (
    <footer className="mt-20 border-t border-gray-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-3">
          <Link href={zh ? "/zh" : "/"} className="inline-flex items-center gap-2 rounded-lg">
            <BrandMark className="h-7 w-7" />
            <span className="text-[15px] font-semibold tracking-tight text-gray-900">SVG Optimize</span>
          </Link>
          <p className="max-w-xs text-sm leading-6 text-gray-500">
            {zh
              ? "免费的 SVG 工具集。所有文件都在你的浏览器里处理，不会上传到服务器。"
              : "Free SVG tools for designers and developers. Every file is processed in your browser and never uploaded."}
          </p>
        </div>

        <FooterColumn title={zh ? "工具" : "Tools"}>
          {TOOL_LINKS.map((it) => (
            <FooterLink key={it.href} href={it.href === "/" && zh ? "/zh" : it.href}>
              {zh ? it.zh : it.en}
            </FooterLink>
          ))}
        </FooterColumn>

        <FooterColumn title={zh ? "指南" : "Guides"}>
          {GUIDE_LINKS.map((it) => (
            <FooterLink key={it.href} href={it.href}>
              {zh ? it.zh : it.en}
            </FooterLink>
          ))}
        </FooterColumn>

        <FooterColumn title={zh ? "关于" : "About"}>
          <FooterLink href={zh ? "/" : "/zh"}>{zh ? "English" : "中文版"}</FooterLink>
          <FooterLink href={zh ? "/zh/privacy" : "/privacy"}>{zh ? "隐私政策" : "Privacy Policy"}</FooterLink>
          <li className="pt-2">
            <a
              href="https://peerpush.com/p/svg-optimize"
              target="_blank"
              rel="noopener"
              aria-label="SVG Optimize on PeerPush"
              className="inline-block rounded-lg opacity-80 transition-opacity hover:opacity-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://peerpush.com/p/svg-optimize/badge.png"
                alt="SVG Optimize on PeerPush"
                width={180}
                height={51}
                loading="lazy"
                style={{ width: 180, height: "auto" }}
              />
            </a>
          </li>
        </FooterColumn>
      </div>
      <div className="border-t border-gray-100">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-gray-400 sm:px-6">
          <span>&copy; {new Date().getFullYear()} SVG Optimize</span>
          <span>{zh ? "基于开源的 SVGO 构建" : "Built on the open-source SVGO"}</span>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="pb-3 text-sm font-medium text-gray-900">{title}</p>
      <ul className="space-y-2">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-sm text-gray-500 transition-colors hover:text-gray-900">
        {children}
      </Link>
    </li>
  );
}
