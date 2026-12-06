"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  byteLength,
  toBase64DataUri,
  toUrlEncodedDataUri,
  wrapUsage,
  type Usage,
} from "../lib/dataUri";
import { UploadCloud } from "lucide-react";
import { track } from "../lib/track";

type SvgoFn = (args: Record<string, unknown>) => { result?: { data?: string } } | undefined;

function formatBytes(n: number) {
  if (n < 1024) return `${n.toLocaleString("en-US")} B`;
  return `${(n / 1024).toFixed(n < 10240 ? 2 : 1)} KB`;
}

/** gzip 后的字节数。data URI 通常放在 CSS / HTML 里，传输时会被 gzip，这个数比原长度更接近真实成本。 */
async function gzipSize(text: string): Promise<number | null> {
  if (typeof CompressionStream === "undefined") return null;
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream("gzip"));
  const buf = await new Response(stream).arrayBuffer();
  return buf.byteLength;
}

/** 按需加载优化器 bundle（645KB）。只有勾选「先用 SVGO 优化」时才加载。 */
function loadSvgo(): Promise<SvgoFn> {
  const w = window as unknown as { svgo?: SvgoFn };
  if (w.svgo) return Promise.resolve(w.svgo);
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-svgo-bundle="1"]');
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", () => (w.svgo ? resolve(w.svgo) : reject(new Error("SVGO failed to load"))));
    script.addEventListener("error", () => reject(new Error("SVGO failed to load")));
    if (!existing) {
      script.src = "/svgo-web.js";
      script.async = true;
      script.dataset.svgoBundle = "1";
      document.body.appendChild(script);
    }
  });
}

let svgoPlugins: Promise<Record<string, boolean>> | null = null;
function loadPlugins() {
  svgoPlugins ??= fetch("/config.json")
    .then((r) => r.json())
    .then((d: { plugins: { id: string; active?: boolean }[] }) =>
      Object.fromEntries(d.plugins.map((p) => [p.id, !!p.active]))
    );
  return svgoPlugins;
}

const SAMPLE = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
  <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
</svg>`;

const USAGES: { id: Usage; label: string }[] = [
  { id: "raw", label: "Data URI" },
  { id: "css", label: "CSS background-image" },
  { id: "img", label: "HTML <img>" },
];

interface Variant {
  key: "url" | "base64";
  title: string;
  uri: string;
  output: string;
  bytes: number;
  gzip: number | null;
}

export function SvgToBase64Tool() {
  const [svg, setSvg] = useState("");
  const [name, setName] = useState("");
  const [optimize, setOptimize] = useState(false);
  const [collapse, setCollapse] = useState(true);
  const [usage, setUsage] = useState<Usage>("raw");
  const [optimized, setOptimized] = useState<{ input: string; output: string } | null>(null);
  const [gz, setGz] = useState<{ url: number | null; base64: number | null }>({ url: null, base64: null });
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [copied, setCopied] = useState<string>("");
  const inputRef = useRef<HTMLInputElement>(null);

  const loadText = useCallback((fileName: string, text: string) => {
    if (!/<svg[\s>]/i.test(text)) {
      setError(`${fileName || "The pasted text"} does not contain an <svg> element.`);
      return;
    }
    setError("");
    setName(fileName);
    setSvg(text);
  }, []);

  const onFiles = useCallback(
    (files: FileList | null) => {
      const file = files?.[0];
      if (!file) return;
      if (!(file.type === "image/svg+xml" || /\.svg$/i.test(file.name))) {
        setError(`${file.name} is not an SVG file.`);
        return;
      }
      track("upload", { page: "svg-to-base64", method: "file", count: 1 });
      file.text().then((t) => loadText(file.name, t));
    },
    [loadText]
  );

  // 页面任意位置粘贴 SVG 代码都能载入；在文本框里粘贴时交给文本框自己处理。
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest?.("textarea, input")) return;
      const text = e.clipboardData?.getData("text") || "";
      if (/<svg[\s\S]*<\/svg>/i.test(text)) loadText("pasted.svg", text);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [loadText]);

  // 勾选优化时跑 SVGO；取消勾选或换文件时直接回到原文。
  useEffect(() => {
    if (!optimize || !svg.trim()) return;
    let cancelled = false;
    Promise.all([loadSvgo(), loadPlugins()])
      .then(([svgo, plugins]) => {
        if (cancelled) return;
        const id = "b64";
        svgo({ id, action: "load", data: svg });
        const out = svgo({
          id,
          action: "process",
          settings: { floatPrecision: 3, gzip: false, original: false, pretty: false, plugins },
        })?.result?.data;
        // 优化失败或产出 NaN 坐标时保留原文，不给出一个画不出来的结果。
        setOptimized({ input: svg, output: typeof out === "string" && out && !/NaN/.test(out) ? out : svg });
      })
      .catch((e) => !cancelled && setError(e instanceof Error ? e.message : String(e)));
    return () => {
      cancelled = true;
    };
  }, [optimize, svg]);

  // 优化结果只在对应当前输入时使用，换文件后等新结果出来前先显示原文的编码。
  const source = optimize && optimized?.input === svg ? optimized.output : svg;
  const optimizing = optimize && !!svg.trim() && optimized?.input !== svg && !error;

  const variants = useMemo<Variant[]>(() => {
    if (!source.trim()) return [];
    const url = toUrlEncodedDataUri(source, { collapseWhitespace: collapse });
    const b64 = toBase64DataUri(source);
    return [
      { key: "url", title: "URL-encoded", uri: url, output: wrapUsage(url, usage), bytes: url.length, gzip: null },
      { key: "base64", title: "Base64", uri: b64, output: wrapUsage(b64, usage), bytes: b64.length, gzip: null },
    ];
  }, [source, collapse, usage]);

  useEffect(() => {
    if (!variants.length) return;
    let cancelled = false;
    Promise.all(variants.map((v) => gzipSize(v.uri))).then(([url, base64]) => {
      if (!cancelled) setGz({ url, base64 });
    });
    return () => {
      cancelled = true;
    };
  }, [variants]);

  const smaller = variants.length ? (variants[0].bytes <= variants[1].bytes ? "url" : "base64") : null;
  const sourceBytes = byteLength(svg);

  const copy = (key: string, text: string) =>
    navigator.clipboard?.writeText(text).then(() => {
      track("copy", { page: "svg-to-base64", type: key });
      setCopied(key);
      setTimeout(() => setCopied(""), 1500);
    });

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 min-h-[180px] rounded-[var(--radius-card)] border-[1.5px] border-dashed p-6 text-center transition-all duration-200 ${
          dragging ? "border-blue-500 bg-blue-50/70 shadow-[0_0_0_4px_rgb(36_89_220/0.08)]" : "border-gray-300 bg-white hover:border-gray-400"
        }`}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          onFiles(e.dataTransfer.files);
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".svg,image/svg+xml"
          className="hidden"
          onChange={(e) => onFiles(e.target.files)}
        />
        <span className="mb-1 flex h-12 w-12 items-center justify-center rounded-2xl border border-gray-200 bg-gray-50 text-gray-700"><UploadCloud size={22} strokeWidth={1.6} aria-hidden /></span>
        <p className="text-base font-semibold tracking-tight text-gray-900 sm:text-lg">
          {name ? `Loaded: ${name} — drop another to replace` : "Drop an SVG here, click to choose, or paste SVG code"}
        </p>
        <p className="text-sm text-gray-500">Encoded in your browser. The file is not uploaded.</p>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="svg-source" className="text-sm font-medium text-gray-900">
            SVG code{svg ? ` (${formatBytes(sourceBytes)})` : ""}
          </label>
          {!svg && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => loadText("sample.svg", SAMPLE)}
            >
              Try a sample icon
            </button>
          )}
        </div>
        <textarea
          id="svg-source"
          className="h-36 w-full rounded-lg border border-gray-300 p-2 font-mono text-xs text-gray-800"
          spellCheck={false}
          placeholder="<svg xmlns=&quot;http://www.w3.org/2000/svg&quot; …>…</svg>"
          value={svg}
          onChange={(e) => {
            setSvg(e.target.value);
            setName(name || "edited.svg");
            setError("");
          }}
        />
      </div>

      <div className="flex flex-col gap-3 card p-4 sm:p-5 text-sm sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={optimize}
            onChange={(e) => {
              setOptimize(e.target.checked);
            }}
          />
          Optimize with SVGO first {optimizing && <span className="text-gray-500">(loading…)</span>}
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={collapse} onChange={(e) => setCollapse(e.target.checked)} />
          Collapse whitespace (URL-encoded only)
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-gray-700">Output as</span>
          {USAGES.map((u) => (
            <label key={u.id} className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 transition hover:border-gray-400">
              <input type="radio" name="usage" checked={usage === u.id} onChange={() => setUsage(u.id)} />
              {u.label}
            </label>
          ))}
        </div>
      </div>

      {error && <p className="rounded-xl border border-red-100 bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[var(--color-danger)]" role="alert">{error}</p>}

      {variants.length > 0 && (
        <div className="grid min-w-0 gap-4 md:grid-cols-2">
          {variants.map((v) => {
            const g = gz[v.key];
            return (
              <section key={v.key} className="flex min-w-0 flex-col gap-2 card p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-medium text-gray-900">
                    {v.title}
                    {smaller === v.key && (
                      <span className="ml-2 rounded bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">
                        smaller
                      </span>
                    )}
                  </h3>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={v.uri} alt={`${v.title} preview`} className="h-8 w-8 rounded border border-gray-100 object-contain" />
                </div>
                <p className="text-sm text-gray-600">
                  {formatBytes(v.bytes)}
                  {g !== null && ` · ${formatBytes(g)} gzipped`}
                  {sourceBytes > 0 && ` · ${((v.bytes / sourceBytes) * 100).toFixed(0)}% of the SVG`}
                </p>
                <textarea
                  readOnly
                  aria-label={`${v.title} output`}
                  className="h-32 w-full rounded-lg border border-gray-200 bg-gray-50 p-2 font-mono text-xs text-gray-800"
                  value={v.output}
                  onFocus={(e) => e.currentTarget.select()}
                />
                <button
                  type="button"
                  className={`btn self-start ${smaller === v.key ? "btn-primary" : "btn-secondary"}`}
                  onClick={() => copy(v.key, v.output)}
                >
                  {copied === v.key ? "Copied" : `Copy ${v.title.toLowerCase()}`}
                </button>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
