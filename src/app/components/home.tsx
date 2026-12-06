"use client";
import React, { useState, useCallback, useEffect, useMemo, useRef } from "react";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Archive, Eraser, Grid2x2, Moon, SlidersHorizontal, Sun, X } from "lucide-react";
import UploadArea from "./UploadArea";
import ParamsPanel from "./ParamsPanel";
import PreviewTable, { formatBytes, savedPct } from "./PreviewTable";
import type { CopyKind, PreviewBg, SvgResult } from "./PreviewTable";
import Toast from "./ErrorTip";
import type { ToastMessage } from "./ErrorTip";
import { Introduction } from "./Introduction";
import { useI18n } from "../i18n/useI18n";
import HowToUse from "./HowToUse";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { pageId, track } from "../lib/track";

interface Param {
  id: string;
  name: string;
  name_en: string;
  active: boolean;
}

interface SvgFile {
  id: string;
  filename: string;
  content: string;
}

// svgo类型声明
interface WindowWithSvgo extends Window {
  svgo: unknown;
}
declare const window: WindowWithSvgo;

function isSVGFile(file: File) {
  return file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg");
}

function encodeSVG(svg: string) {
  return (
    "data:image/svg+xml," +
    svg
      .replace(/"/g, "'")
      .replace(/%/g, "%25")
      .replace(/#/g, "%23")
      .replace(/{/g, "%7B")
      .replace(/}/g, "%7D")
      .replace(/</g, "%3C")
      .replace(/>/g, "%3E")
  );
}

function base64SVG(svg: string) {
  return "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svg)));
}

const encoder = typeof TextEncoder !== "undefined" ? new TextEncoder() : null;
function byteLength(s: string) {
  return encoder ? encoder.encode(s).length : s.length;
}

function newId() {
  return Date.now() + Math.random().toString(36).slice(2);
}

/**
 * A typical design-tool export: editor namespaces, metadata, comments and
 * six-decimal coordinates. Lets a first-time visitor see the tool work
 * without hunting for a file.
 */
const SAMPLE_SVG = `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<!-- Created with Inkscape (http://www.inkscape.org/) -->
<svg xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:cc="http://creativecommons.org/ns#" xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns:svg="http://www.w3.org/2000/svg" xmlns="http://www.w3.org/2000/svg" xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="96" height="96" viewBox="0 0 96 96" version="1.1" id="svg8" inkscape:version="1.2.2 (b0a8486541, 2022-12-01)" sodipodi:docname="sample-icon.svg">
  <title>Sample icon</title>
  <defs id="defs2">
    <linearGradient id="linearGradient-unused"><stop offset="0" style="stop-color:#000000;stop-opacity:1" /></linearGradient>
  </defs>
  <sodipodi:namedview id="base" pagecolor="#ffffff" bordercolor="#666666" borderopacity="1.0" inkscape:pageopacity="0.0" inkscape:pageshadow="2" inkscape:zoom="5.6" inkscape:cx="48.000000" inkscape:cy="48.000000" inkscape:document-units="px" inkscape:current-layer="layer1" showgrid="false" />
  <metadata id="metadata5">
    <rdf:RDF><cc:Work rdf:about=""><dc:format>image/svg+xml</dc:format><dc:type rdf:resource="http://purl.org/dc/dcmitype/StillImage" /><dc:title>Sample icon</dc:title></cc:Work></rdf:RDF>
  </metadata>
  <g inkscape:label="Layer 1" inkscape:groupmode="layer" id="layer1" transform="translate(0.000000,0.000000)">
    <g id="g-background">
      <rect style="fill:#18181b;fill-opacity:1.000000;stroke:none;stroke-width:1.000000" id="rect10" width="96.000000" height="96.000000" x="0.000000" y="0.000000" rx="22.000000" ry="22.000000" />
    </g>
    <g id="g-curve">
      <path style="fill:none;fill-opacity:1;stroke:#ffffff;stroke-width:6.500000;stroke-linecap:round;stroke-linejoin:miter;stroke-opacity:1.000000" d="M 24.000000,67.500000 C 33.000000,67.500000 36.000000,28.500000 48.000000,28.500000 C 60.000000,28.500000 63.000000,67.500000 72.000000,67.500000" id="path12" inkscape:connector-curvature="0" sodipodi:nodetypes="csc" />
    </g>
    <g id="g-nodes">
      <circle style="fill:#5f93f8;fill-opacity:1.000000;stroke:#18181b;stroke-width:4.000000;stroke-opacity:1" id="circle14" cx="48.000000" cy="28.500000" r="7.800000" />
      <circle style="fill:#ffffff;fill-opacity:1.000000;stroke:none" id="circle16" cx="24.000000" cy="67.500000" r="5.100000" />
      <circle style="fill:#ffffff;fill-opacity:1.000000;stroke:none" id="circle18" cx="72.000000" cy="67.500000" r="5.100000" />
    </g>
  </g>
</svg>
`;

const PREVIEW_BG_OPTIONS: { value: PreviewBg; icon: ReactNode; label: string }[] = [
  { value: "checker", icon: <Grid2x2 size={14} aria-hidden />, label: "Transparent" },
  { value: "light", icon: <Sun size={14} aria-hidden />, label: "Light" },
  { value: "dark", icon: <Moon size={14} aria-hidden />, label: "Dark" },
];

export function HomePage({
  article,
  heading,
  lede,
}: {
  article?: ReactNode;
  heading?: string;
  lede?: string;
}) {
  const t = useI18n();
  const pathname = usePathname();
  const lang = pathname.startsWith("/zh") ? "zh" : "en";
  const page = pageId(pathname);

  const [params, setParams] = useState<Param[]>([]);
  // config.json 里的默认开关，「恢复默认」回到这里，而不是全部关掉
  const [defaults, setDefaults] = useState<Record<string, boolean>>({});
  const [svgFiles, setSvgFiles] = useState<SvgFile[]>([]);
  const [results, setResults] = useState<SvgResult[]>([]);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [showParams, setShowParams] = useState(false);
  const [previewBg, setPreviewBg] = useState<PreviewBg>("checker");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  // 优化器 bundle 是否就绪。它只在本组件挂载时才加载（645KB），
  // 内容页不再为它付费。
  const [svgoReady, setSvgoReady] = useState(false);
  // 已经上报过 optimize_done 的文件 id，参数切换引起的重算不重复上报
  const reportedRef = useRef<Set<string>>(new Set());

  const notify = useCallback((text: string, tone: ToastMessage["tone"] = "error") => {
    setToast({ id: Date.now(), text, tone });
  }, []);
  const closeToast = useCallback(() => setToast(null), []);

  // 按需加载 /svgo-web.js：只有渲染了 HomePage 的页面才需要它。
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ((window as unknown as { svgo?: unknown }).svgo) {
      setSvgoReady(true);
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>('script[data-svgo-bundle="1"]');
    const script = existing ?? document.createElement("script");
    const onLoad = () => setSvgoReady(true);
    script.addEventListener("load", onLoad);
    if (!existing) {
      script.src = "/svgo-web.js";
      script.async = true;
      script.dataset.svgoBundle = "1";
      document.body.appendChild(script);
    }
    return () => script.removeEventListener("load", onLoad);
  }, []);

  // 动态加载config.json初始化参数
  useEffect(() => {
    fetch("/config.json")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.plugins)) {
          const list = data.plugins.map((p: { id: string; name: string; name_en: string; active?: boolean }) => ({
            id: p.id,
            name: p.name,
            name_en: p.name_en,
            active: !!p.active,
          }));
          setDefaults(Object.fromEntries(list.map((p: Param) => [p.id, p.active])));
          setParams(list);
        }
      })
      .catch((error) => {
        console.error(error);
        notify(t("load_params_failed"));
      });
  }, [notify, t]);

  const optimizeAll = useCallback((files: SvgFile[], params: Param[]) => {
    if (typeof window === "undefined" || !window.svgo) return;
    const svgo = window.svgo as (args: Record<string, unknown>) => {
      result: { data?: string };
    };
    const settings = {
      floatPrecision: 3,
      gzip: true,
      original: false,
      pretty: false,
      plugins: Object.fromEntries(params.map((p) => [p.id, p.active])),
    };
    const newResults: SvgResult[] = files.map((f) => {
      const original = f.content || "";
      // 空文件或读取失败的内容没有可优化的 markup，直接回落到原文，
      // 避免优化器返回空结果时整页崩溃。
      let optimized = original;
      let keptOriginal = true;
      if (original.trim()) {
        svgo({ id: f.id, action: "load", data: original });
        // 优化器可能返回空结果（处理失败），此时回落到原文。
        const candidate = svgo({ id: f.id, action: "process", settings })?.result?.data;
        // 坐标被写成 NaN 的文件无法正常渲染，宁可保留原文件。
        if (typeof candidate === "string" && candidate && !/NaN/.test(candidate)) {
          optimized = candidate.replace("<style/>", "").replace("<defs></defs>", "");
          keptOriginal = false;
        }
      }
      return {
        id: f.id,
        filename: f.filename,
        originalSvg: original,
        optimizeSvg: optimized,
        base64SVG: base64SVG(optimized),
        encodeSVG: encodeSVG(optimized),
        originalBytes: byteLength(original),
        optimizedBytes: byteLength(optimized),
        keptOriginal,
      };
    });
    setResults(newResults);
  }, []);

  useEffect(() => {
    if (svgFiles.length && params.length && typeof window !== "undefined" && window.svgo) {
      optimizeAll(svgFiles, params);
    } else if (!svgFiles.length) {
      setResults([]);
    }
  }, [svgFiles, params, svgoReady, optimizeAll]);

  // 新文件第一次出结果时上报一次，衡量「上传 → 成功优化」这一步
  useEffect(() => {
    const fresh = results.filter((r) => !reportedRef.current.has(r.id));
    if (!fresh.length) return;
    fresh.forEach((r) => reportedRef.current.add(r.id));
    const before = fresh.reduce((s, r) => s + r.originalBytes, 0);
    const after = fresh.reduce((s, r) => s + r.optimizedBytes, 0);
    track("optimize_done", {
      page,
      count: fresh.length,
      saved_pct: savedPct(before, after),
      kept_original: fresh.filter((r) => r.keptOriginal).length,
    });
  }, [results, page]);

  const addFiles = useCallback((files: SvgFile[]) => {
    setSvgFiles((cur) => [...files, ...cur]);
  }, []);

  const handleFiles = useCallback(
    (files: FileList | File[], method: "drop" | "pick" | "paste") => {
      const fileArr = Array.from(files);
      const svgs = fileArr.filter(isSVGFile);
      const rejected = fileArr.filter((f) => !isSVGFile(f));
      if (rejected.length) {
        notify(
          rejected.length === 1
            ? `${rejected[0].name} — ${t("not_svg_file")}`
            : `${rejected.length} ${t("not_svg_files")}`
        );
      }
      if (!fileArr.length) notify(t("no_svg_file"));
      if (!svgs.length) return;
      track("upload", { page, method, count: svgs.length, rejected: rejected.length });
      Promise.all(
        svgs.map(
          (file) =>
            new Promise<SvgFile>((resolve) => {
              const reader = new FileReader();
              reader.onload = (e) =>
                resolve({
                  id: newId(),
                  filename: file.name.replace(/\.svg$/i, ""),
                  content: (e.target?.result as string) || "",
                });
              reader.onerror = () => resolve({ id: newId(), filename: file.name.replace(/\.svg$/i, ""), content: "" });
              reader.readAsText(file);
            })
        )
      ).then(addFiles);
    },
    [notify, t, page, addFiles]
  );
  // 粘贴：在输入框里粘贴时不拦截（比如插件筛选框）
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.closest("input, textarea, [contenteditable='true']") || target.isContentEditable)) return;
      const text = e.clipboardData?.getData("text") || "";
      if (/<svg[\w\W]*?>[\w\W]+<\/svg>/gi.test(text)) {
        const id = newId();
        addFiles([{ id, filename: `pasted-${svgFiles.length + 1}`, content: text }]);
        track("upload", { page, method: "paste", count: 1 });
        notify(t("pasted_ok"), "success");
      } else if (e.clipboardData?.files?.length) {
        // 从访达/资源管理器复制的文件
        handleFiles(e.clipboardData.files, "paste");
      } else if (text.trim()) {
        notify(t("paste_not_svg"));
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [t, page, notify, addFiles, handleFiles, svgFiles.length]);


  const handleSample = useCallback(() => {
    addFiles([{ id: newId(), filename: "sample-icon", content: SAMPLE_SVG }]);
    track("upload", { page, method: "sample", count: 1 });
  }, [addFiles, page]);

  const handleParamChange = useCallback(
    (id: string, active: boolean) => {
      setParams((ps) => ps.map((p) => (p.id === id ? { ...p, active } : p)));
      track("setting_change", { page, plugin: id, on: active });
    },
    [page]
  );

  const handleParamReset = useCallback(() => {
    setParams((ps) => ps.map((p) => ({ ...p, active: defaults[p.id] ?? false })));
    track("setting_reset", { page });
  }, [page, defaults]);

  const isDefault = useMemo(
    () => params.every((p) => (defaults[p.id] ?? false) === p.active),
    [params, defaults]
  );

  const handleCopy = useCallback(
    (id: string, type: CopyKind) => {
      const r = results.find((r) => r.id === id);
      if (!r) return;
      const text = type === "optimize" ? r.optimizeSvg : type === "base64" ? r.base64SVG : r.encodeSVG;
      if (!navigator.clipboard) {
        notify(t("browser_not_support_clipboard"));
        return;
      }
      navigator.clipboard.writeText(text).then(
        () => {
          const key = `${id}:${type}`;
          setCopiedKey(key);
          setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 1600);
          track("copy", { page, type });
        },
        () => notify(t("copy_failed"))
      );
    },
    [results, notify, t, page]
  );

  const saveBlob = (blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownload = useCallback(
    (id: string) => {
      const r = results.find((r) => r.id === id);
      if (!r) return;
      saveBlob(new Blob([r.optimizeSvg], { type: "image/svg+xml" }), r.filename + ".svg");
      track("download", { page, saved_pct: savedPct(r.originalBytes, r.optimizedBytes) });
    },
    [results, page]
  );

  // 全部打成一个 ZIP 下载。fflate 在点击时才加载。
  const handleDownloadAll = useCallback(async () => {
    if (!results.length) return;
    try {
      const { buildZip } = await import("../lib/zip");
      const blob = await buildZip(results.map((r) => ({ filename: r.filename, svg: r.optimizeSvg })));
      saveBlob(blob, `svg-optimize-${results.length}-files.zip`);
      track("download_zip", { page, count: results.length });
    } catch (e) {
      console.error(e);
      notify(t("zip_failed"));
    }
  }, [results, notify, t, page]);

  const handleDelete = useCallback((id: string) => {
    setSvgFiles((files) => files.filter((f) => f.id !== id));
  }, []);

  const handleClear = useCallback(() => {
    setSvgFiles([]);
    track("clear_all", { page });
  }, [page]);

  const totals = useMemo(() => {
    const before = results.reduce((s, r) => s + r.originalBytes, 0);
    const after = results.reduce((s, r) => s + r.optimizedBytes, 0);
    return { before, after, pct: savedPct(before, after) };
  }, [results]);

  const activeCount = params.filter((p) => p.active).length;
  const waitingForEngine = svgFiles.length > 0 && !svgoReady;

  // 移动端设置抽屉打开时锁定页面滚动
  useEffect(() => {
    document.body.style.overflow = showParams ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [showParams]);

  const settings = (
    <ParamsPanel
      params={params}
      onChange={handleParamChange}
      onReset={handleParamReset}
      isDefault={isDefault}
      t={t}
    />
  );

  return (
    <>
      <SiteHeader />
      <main id="main" className="min-w-0">
        {/* 标题区 */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 [background-image:radial-gradient(circle_at_1px_1px,rgb(24_24_27/0.07)_1px,transparent_0)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
          />
          <div className="relative mx-auto max-w-6xl px-4 pb-8 pt-12 sm:px-6 sm:pb-10 sm:pt-16">
            <div className="flex flex-wrap gap-2 pb-5">
              <span className="chip">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[var(--color-success)]" />
                {t("chip_local")}
              </span>
              <span className="chip">{t("chip_batch")}</span>
              <span className="chip">{t("chip_free")}</span>
            </div>
            <h1 className="max-w-3xl text-balance text-[2.1rem] font-semibold leading-[1.08] tracking-[-0.03em] text-gray-900 sm:text-5xl">
              {heading ?? t("title")}
            </h1>
            <p className="mt-4 max-w-2xl text-pretty text-base leading-7 text-gray-500 sm:text-lg sm:leading-8">
              {lede ?? t("description")}
            </p>
          </div>
        </section>

        {/* 工作区 */}
        <section aria-label={t("workspace")} className="tool mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="min-w-0 space-y-3">
              {results.length === 0 && !waitingForEngine ? (
                <UploadArea onFiles={handleFiles} onSample={handleSample} t={t} />
              ) : (
                <>
                  <div className="card flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {waitingForEngine
                          ? t("loading_engine")
                          : `${results.length} ${results.length === 1 ? t("file_one") : t("file_many")}`}
                      </p>
                      {!waitingForEngine && (
                        <p className="font-mono text-xs tabular-nums text-gray-500">
                          {formatBytes(totals.before)} → <span className="text-gray-900">{formatBytes(totals.after)}</span>
                          {totals.pct > 0 && (
                            <span className="ml-2 font-sans font-semibold text-[var(--color-success)]">
                              {t("saved")} {totals.pct}%
                            </span>
                          )}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <div
                        role="radiogroup"
                        aria-label={t("preview_bg")}
                        className="flex rounded-[10px] border border-gray-200 bg-gray-50 p-0.5"
                      >
                        {PREVIEW_BG_OPTIONS.map((o) => (
                          <button
                            key={o.value}
                            type="button"
                            role="radio"
                            aria-checked={previewBg === o.value}
                            title={o.label}
                            aria-label={o.label}
                            onClick={() => setPreviewBg(o.value)}
                            className={`flex h-7 w-8 items-center justify-center rounded-lg transition ${
                              previewBg === o.value ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"
                            }`}
                          >
                            {o.icon}
                          </button>
                        ))}
                      </div>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={handleClear}>
                        <Eraser size={13} aria-hidden />
                        {t("clear_all")}
                      </button>
                      {results.length > 1 && (
                        <button type="button" className="btn btn-primary btn-sm" onClick={handleDownloadAll}>
                          <Archive size={13} aria-hidden />
                          {t("download_all_zip")}
                        </button>
                      )}
                    </div>
                  </div>
                  <PreviewTable
                    results={results}
                    previewBg={previewBg}
                    copiedKey={copiedKey}
                    onCopy={handleCopy}
                    onDownload={handleDownload}
                    onDelete={handleDelete}
                    onPanel={(panel) => track("result_panel", { page, panel })}
                    t={t}
                  />
                  <UploadArea onFiles={handleFiles} compact t={t} />
                </>
              )}
            </div>

            {/* 桌面端设置面板 */}
            <aside
              aria-label={t("settings_title")}
              className="card sticky top-20 hidden h-[calc(100vh-6.5rem)] max-h-[720px] overflow-hidden lg:block"
            >
              {settings}
            </aside>
          </div>

          {article === undefined && (
            <div className="mx-auto max-w-3xl">
              <HowToUse />
              <Introduction t={t} />
            </div>
          )}
        </section>

        {article !== undefined && (
          <div className="doc mx-auto mt-16 max-w-3xl px-4 sm:mt-20 sm:px-6">{article}</div>
        )}
      </main>
      <SiteFooter lang={lang} />

      {/* 移动端：设置按钮 + 底部抽屉 */}
      <div className="fixed bottom-5 right-4 z-40 lg:hidden">
        <button
          type="button"
          className="btn btn-primary h-11 rounded-full px-4 shadow-[var(--shadow-pop)]"
          onClick={() => setShowParams(true)}
        >
          <SlidersHorizontal size={15} aria-hidden />
          {t("params")}
          <span className="rounded-full bg-white/15 px-1.5 text-xs tabular-nums">{activeCount}</span>
        </button>
      </div>
      {showParams && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={t("settings_title")}>
          <button
            type="button"
            aria-label={t("close")}
            className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
            onClick={() => setShowParams(false)}
          />
          <div className="animate-fade-up absolute inset-x-0 bottom-0 flex h-[82vh] flex-col overflow-hidden rounded-t-2xl bg-white shadow-[var(--shadow-pop)]">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-2">
              <span aria-hidden className="mx-auto h-1 w-10 rounded-full bg-gray-200" />
              <button
                type="button"
                className="btn btn-ghost btn-icon absolute right-2 top-1"
                onClick={() => setShowParams(false)}
                aria-label={t("close")}
              >
                <X size={18} aria-hidden />
              </button>
            </div>
            <div className="min-h-0 flex-1">{settings}</div>
          </div>
        </div>
      )}
      <Toast toast={toast} onClose={closeToast} />
    </>
  );
}
