"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { prepareSvg } from "../lib/rasterize";
import {
  buildPdf,
  intrinsicSizePx,
  svgWarnings,
  type Orientation,
  type PageSizeName,
  type PdfOptions,
  type PdfSource,
  type ScaleMode,
} from "../lib/pdf";
import { UploadCloud } from "lucide-react";
import { track } from "../lib/track";

interface Item extends PdfSource {
  id: number;
  warnings: string[];
  thumb: string;
}

const PAGE_LABELS: { value: PageSizeName; label: string }[] = [
  { value: "fit", label: "Same size as the SVG" },
  { value: "a4", label: "A4" },
  { value: "letter", label: "US Letter" },
  { value: "a3", label: "A3" },
  { value: "a5", label: "A5" },
  { value: "legal", label: "US Legal" },
];

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  return `${(n / 1024).toFixed(n < 10240 ? 2 : 1)} KB`;
}

let nextId = 1;

export function SvgToPdfTool() {
  const [items, setItems] = useState<Item[]>([]);
  const [pageSize, setPageSize] = useState<PageSizeName>("a4");
  const [orientation, setOrientation] = useState<Orientation>("auto");
  const [marginMm, setMarginMm] = useState(10);
  const [scale, setScale] = useState<ScaleMode>("fit");
  const [result, setResult] = useState<{ stamp: string; bytes?: Uint8Array; url?: string; error?: string } | null>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addSvg = useCallback((name: string, text: string) => {
    const prepared = prepareSvg(text);
    const size = intrinsicSizePx(prepared);
    const thumb = URL.createObjectURL(new Blob([prepared.markup], { type: "image/svg+xml" }));
    setItems((list) => [
      ...list,
      { id: nextId++, name: name.replace(/\.svg$/i, "") || "image", prepared, ...size, warnings: svgWarnings(prepared.markup), thumb },
    ]);
  }, []);

  const onFiles = useCallback(
    async (files: FileList | File[] | null) => {
      if (!files) return;
      track("upload", { page: "svg-to-pdf", method: "file", count: Array.from(files).length });
      const problems: string[] = [];
      for (const file of Array.from(files)) {
        if (!(file.type === "image/svg+xml" || /\.svg$/i.test(file.name))) {
          problems.push(`${file.name} is not an SVG file.`);
          continue;
        }
        try {
          addSvg(file.name, await file.text());
        } catch (e) {
          problems.push(`${file.name}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
      setError(problems.join(" "));
    },
    [addSvg]
  );

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const text = e.clipboardData?.getData("text") || "";
      if (!/<svg[\s\S]*<\/svg>/i.test(text)) return;
      try {
        addSvg("pasted", text);
        setError("");
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [addSvg]);

  // 文件或选项变化时重新生成。库在第一次进来时才下载。
  // busy 不单独存：结果记着自己对应哪一组输入，对不上就是还在生成。
  const stamp = `${items.map((i) => i.id).join(",")}|${pageSize}|${orientation}|${marginMm}|${scale}`;
  useEffect(() => {
    if (!items.length) return;
    let cancelled = false;
    const opts: PdfOptions = {
      pageSize,
      orientation,
      marginMm,
      scale,
      title: items.length === 1 ? items[0].name : `${items[0].name} and ${items.length - 1} more`,
    };
    buildPdf(items, opts)
      .then((bytes) => {
        if (cancelled) return;
        setResult({ stamp, bytes, url: URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" })) });
      })
      .catch((e) => !cancelled && setResult({ stamp, error: e instanceof Error ? e.message : String(e) }));
    return () => {
      cancelled = true;
    };
  }, [items, pageSize, orientation, marginMm, scale, stamp]);

  const current = items.length && result?.stamp === stamp ? result : null;
  const pdf = current?.bytes && current.url ? { bytes: current.bytes, url: current.url } : null;
  const busy = items.length > 0 && !current;
  const shownError = error || current?.error || "";

  // 换了新结果就释放旧的 blob URL
  useEffect(() => {
    const url = result?.url;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [result]);

  const remove = (id: number) =>
    setItems((list) => {
      const gone = list.find((i) => i.id === id);
      if (gone) URL.revokeObjectURL(gone.thumb);
      return list.filter((i) => i.id !== id);
    });

  const move = (id: number, delta: number) =>
    setItems((list) => {
      const i = list.findIndex((x) => x.id === id);
      const j = i + delta;
      if (i < 0 || j < 0 || j >= list.length) return list;
      const copy = [...list];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });

  const filename = items.length === 1 ? `${items[0].name}.pdf` : "svg-images.pdf";

  const download = () => {
    if (!pdf) return;
    track("download", { page: "svg-to-pdf", pages: items.length });
    const a = document.createElement("a");
    a.href = pdf.url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const fixedPage = pageSize !== "fit";

  return (
    <div className="flex flex-col gap-6">
      <div
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 min-h-[210px] rounded-[var(--radius-card)] border-[1.5px] border-dashed p-8 text-center transition-all duration-200 ${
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
          multiple
          accept=".svg,image/svg+xml"
          className="hidden"
          onChange={(e) => {
            onFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <span className="mb-1 flex h-12 w-12 items-center justify-center rounded-2xl border border-gray-200 bg-gray-50 text-gray-700"><UploadCloud size={22} strokeWidth={1.6} aria-hidden /></span>
        <p className="text-base font-semibold tracking-tight text-gray-900 sm:text-lg">
          {items.length ? "Drop more SVG files to add pages" : "Drop SVG files here, click to choose, or paste SVG code"}
        </p>
        <p className="text-sm text-gray-500">One page per SVG, kept as vectors. Converted in your browser, nothing is uploaded.</p>
      </div>

      {shownError && <p className="rounded-xl border border-red-100 bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[var(--color-danger)]" role="alert">{shownError}</p>}

      {items.length > 0 && (
        <ol className="divide-y divide-gray-100 rounded-xl border border-gray-200">
          {items.map((it, index) => (
            <li key={it.id} className="flex flex-wrap items-center gap-3 p-3">
              <span className="w-6 text-center text-sm text-gray-400">{index + 1}</span>
              <div className="flex h-14 w-14 shrink-0 items-center justify-center checker rounded-lg border border-gray-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={it.thumb} alt="" className="max-h-12 max-w-12" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-900">{it.name}.svg</p>
                <p className="text-xs text-gray-500">
                  {Math.round(it.widthPx)} × {Math.round(it.heightPx)} px
                </p>
                {it.warnings.map((w) => (
                  <p key={w} className="text-xs text-amber-700">
                    {w}
                  </p>
                ))}
              </div>
              <div className="flex gap-1 text-sm">
                <button
                  type="button"
                  aria-label={`Move ${it.name} up`}
                  disabled={index === 0}
                  className="btn btn-secondary btn-sm btn-icon"
                  onClick={() => move(it.id, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={`Move ${it.name} down`}
                  disabled={index === items.length - 1}
                  className="btn btn-secondary btn-sm btn-icon"
                  onClick={() => move(it.id, 1)}
                >
                  ↓
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${it.name}`}
                  className="btn btn-danger-ghost btn-sm"
                  onClick={() => remove(it.id)}
                >
                  ✕
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}

      <div className="grid gap-4 card p-4 sm:p-5 text-sm sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium text-gray-900">Page size</span>
          <select
            className="h-10 rounded-lg border border-gray-300 bg-white px-2.5"
            value={pageSize}
            onChange={(e) => setPageSize(e.target.value as PageSizeName)}
          >
            {PAGE_LABELS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium text-gray-900">Orientation</span>
          <select
            className="h-10 rounded-lg border border-gray-300 bg-white px-2.5 disabled:opacity-50"
            value={orientation}
            disabled={!fixedPage}
            onChange={(e) => setOrientation(e.target.value as Orientation)}
          >
            <option value="auto">Automatic (per image)</option>
            <option value="portrait">Portrait</option>
            <option value="landscape">Landscape</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium text-gray-900">Margin: {marginMm} mm</span>
          <input type="range" min={0} max={40} value={marginMm} onChange={(e) => setMarginMm(Number(e.target.value))} />
        </label>
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium text-gray-900">Scaling</span>
          <label className="flex items-center gap-2">
            <input type="radio" disabled={!fixedPage} checked={scale === "fit"} onChange={() => setScale("fit")} />
            Fit to the page
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" disabled={!fixedPage} checked={scale === "actual"} onChange={() => setScale("actual")} />
            Actual size (96 dpi); shrink only if too big
          </label>
        </div>
      </div>

      {items.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 card p-4 sm:p-5">
          <button
            type="button"
            disabled={!pdf || busy}
            className="btn btn-primary"
            onClick={download}
          >
            {current?.error ? "Could not build PDF" : busy || !pdf ? "Building PDF…" : `Download ${filename} (${formatBytes(pdf.bytes.length)})`}
          </button>
          {pdf && !busy && (
            <a href={pdf.url} target="_blank" rel="noopener" className="text-sm text-blue-700 underline">
              Open in a new tab
            </a>
          )}
          <span className="text-sm text-gray-500">
            {items.length} page{items.length > 1 ? "s" : ""}
          </span>
        </div>
      )}
    </div>
  );
}
