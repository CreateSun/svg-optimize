"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { GUIDE_LINKS, TOOL_LINKS, type NavItem } from "./navLinks";

function useLang() {
  const pathname = usePathname() || "/";
  const lang: "en" | "zh" = pathname === "/zh" || pathname.startsWith("/zh/") ? "zh" : "en";
  return { pathname, lang };
}

function Dropdown({
  label,
  items,
  lang,
  pathname,
  wide,
}: {
  label: string;
  items: NavItem[];
  lang: "en" | "zh";
  pathname: string;
  wide?: boolean;
}) {
  // 记下是在哪个路径上展开的，换页后自然收起，不用在 effect 里 setState
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const setOpen = (v: boolean | ((cur: boolean) => boolean)) =>
    setOpenAt((cur) => ((typeof v === "function" ? v(cur === pathname) : v) ? pathname : null));
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        className="btn btn-ghost btn-sm gap-1"
        onClick={() => setOpen((v) => !v)}
      >
        {label}
        <ChevronDown
          aria-hidden
          size={14}
          className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 pt-2">
          <div
            className={`card animate-fade-up grid gap-0.5 p-1.5 shadow-[var(--shadow-pop)] ${
              wide ? "w-[22rem] grid-cols-1" : "w-60"
            }`}
          >
            {items.map((it) => {
              const active = pathname === it.href;
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  className={`rounded-lg px-3 py-2 transition-colors hover:bg-gray-100 ${
                    active ? "bg-gray-100" : ""
                  }`}
                >
                  <span className="block text-sm font-medium text-gray-900">
                    {lang === "zh" ? it.zh : it.en}
                  </span>
                  {it.hint_en && (
                    <span className="block text-xs text-gray-500">
                      {lang === "zh" ? it.hint_zh : it.hint_en}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function SiteHeader() {
  const { pathname, lang } = useLang();
  const [mobileOpenAt, setMobileOpenAt] = useState<string | null>(null);
  const mobileOpen = mobileOpenAt === pathname;
  const setMobileOpen = (fn: (v: boolean) => boolean) =>
    setMobileOpenAt((cur) => (fn(cur === pathname) ? pathname : null));
  const home = lang === "zh" ? "/zh" : "/";

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200/70 bg-[color-mix(in_srgb,var(--color-canvas)_82%,transparent)] backdrop-blur-md">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:shadow"
      >
        {lang === "zh" ? "跳到正文" : "Skip to content"}
      </a>
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Link href={home} className="mr-3 flex items-center gap-2 rounded-lg" aria-label="SVG Optimize home">
          <BrandMark className="h-7 w-7" />
          <span className="text-[15px] font-semibold tracking-tight text-gray-900">SVG Optimize</span>
        </Link>

        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Main">
          <Dropdown
            label={lang === "zh" ? "工具" : "Tools"}
            items={TOOL_LINKS}
            lang={lang}
            pathname={pathname}
            wide
          />
          <Dropdown
            label={lang === "zh" ? "指南" : "Guides"}
            items={GUIDE_LINKS}
            lang={lang}
            pathname={pathname}
          />
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <Link
            href={lang === "zh" ? "/" : "/zh"}
            hrefLang={lang === "zh" ? "en" : "zh-CN"}
            className="btn btn-ghost btn-sm"
          >
            {lang === "zh" ? "English" : "中文"}
          </Link>
          <button
            type="button"
            className="btn btn-ghost btn-icon md:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-x-0 bottom-0 top-14 z-40 overflow-y-auto bg-[var(--color-canvas)] px-4 pb-10 pt-4 md:hidden">
          <p className="eyebrow px-2 pb-2">{lang === "zh" ? "工具" : "Tools"}</p>
          <ul className="card divide-y divide-gray-100 overflow-hidden">
            {TOOL_LINKS.map((it) => (
              <li key={it.href}>
                <Link href={it.href} className="flex min-h-12 flex-col justify-center px-4 py-2.5 active:bg-gray-50">
                  <span className="text-[15px] font-medium text-gray-900">{lang === "zh" ? it.zh : it.en}</span>
                  <span className="text-xs text-gray-500">{lang === "zh" ? it.hint_zh : it.hint_en}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="eyebrow px-2 pb-2 pt-6">{lang === "zh" ? "指南" : "Guides"}</p>
          <ul className="card divide-y divide-gray-100 overflow-hidden">
            {GUIDE_LINKS.map((it) => (
              <li key={it.href}>
                <Link href={it.href} className="flex min-h-12 items-center px-4 text-[15px] text-gray-900 active:bg-gray-50">
                  {lang === "zh" ? it.zh : it.en}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
