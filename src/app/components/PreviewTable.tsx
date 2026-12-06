"use client";
import React, { useState } from "react";
import { Check, Code2, Columns2, Copy, Download, Trash2, TriangleAlert } from "lucide-react";

export type SvgResult = {
  id: string;
  filename: string;
  originalSvg: string;
  optimizeSvg: string;
  base64SVG: string;
  encodeSVG: string;
  originalBytes: number;
  optimizedBytes: number;
  /** true when the optimizer failed or produced NaN and the original was kept */
  keptOriginal: boolean;
};

export type CopyKind = "optimize" | "base64" | "encode";
export type PreviewBg = "checker" | "light" | "dark";

type PreviewTableProps = {
  results: SvgResult[];
  previewBg: PreviewBg;
  copiedKey: string | null;
  onCopy: (id: string, type: CopyKind) => void;
  onDownload: (id: string) => void;
  onDelete: (id: string) => void;
  onPanel: (panel: "compare" | "code") => void;
  t: (key: string) => string;
};

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10240 ? 2 : 1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

export function savedPct(before: number, after: number) {
  if (!before) return 0;
  return Math.round((1000 * (before - after)) / before) / 10;
}

function toDataUri(svg: string) {
  try {
    return "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svg)));
  } catch {
    return "";
  }
}

function Preview({ svg, bg, className = "" }: { svg: string; bg: PreviewBg; className?: string }) {
  const src = toDataUri(svg);
  const bgClass = bg === "checker" ? "checker" : bg === "dark" ? "preview-dark" : "preview-light";
  return (
    <div className={`flex items-center justify-center overflow-hidden ${bgClass} ${className}`}>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="max-h-full max-w-full object-contain" draggable={false} />
      )}
    </div>
  );
}

function ResultRow({
  r,
  previewBg,
  copiedKey,
  onCopy,
  onDownload,
  onDelete,
  onPanel,
  t,
}: Omit<PreviewTableProps, "results"> & { r: SvgResult }) {
  const [panel, setPanel] = useState<"none" | "compare" | "code">("none");
  const pct = savedPct(r.originalBytes, r.optimizedBytes);
  const barWidth = r.originalBytes ? Math.max(2, (100 * r.optimizedBytes) / r.originalBytes) : 100;

  const toggle = (p: "compare" | "code") => {
    setPanel((cur) => {
      const next = cur === p ? "none" : p;
      if (next !== "none") onPanel(next);
      return next;
    });
  };

  const copyBtn = (kind: CopyKind, label: string) => {
    const done = copiedKey === `${r.id}:${kind}`;
    return (
      <button type="button" className="btn btn-ghost btn-sm min-w-[6.75rem] justify-start" onClick={() => onCopy(r.id, kind)}>
        {done ? <Check size={13} className="text-[var(--color-success)]" aria-hidden /> : <Copy size={13} aria-hidden />}
        {done ? t("copied") : label}
      </button>
    );
  };

  return (
    <li className="card animate-fade-up overflow-hidden">
      <div className="flex flex-col gap-4 p-3 sm:flex-row sm:items-center sm:p-4">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <button
            type="button"
            onClick={() => toggle("compare")}
            className="shrink-0 overflow-hidden rounded-[10px] border border-gray-200 transition hover:border-gray-400"
            aria-label={`${t("compare")} ${r.filename}.svg`}
          >
            <Preview svg={r.optimizeSvg} bg={previewBg} className="h-16 w-16 p-2" />
          </button>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-medium text-gray-900" title={`${r.filename}.svg`}>
                {r.filename}.svg
              </p>
              {r.keptOriginal ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-[var(--color-warn)]">
                  <TriangleAlert size={11} aria-hidden />
                  {t("kept_original")}
                </span>
              ) : (
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                    pct > 0 ? "bg-[var(--color-success-soft)] text-[var(--color-success)]" : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {pct > 0 ? `−${pct}%` : `${pct}%`}
                </span>
              )}
            </div>
            <p className="font-mono text-xs tabular-nums text-gray-500">
              {formatBytes(r.originalBytes)} <span className="text-gray-300">→</span>{" "}
              <span className="text-gray-900">{formatBytes(r.optimizedBytes)}</span>
            </p>
            <div className="h-1 w-full max-w-[220px] overflow-hidden rounded-full bg-gray-100" aria-hidden>
              <div
                className="h-full rounded-full bg-gray-900 transition-[width] duration-500 ease-out"
                style={{ width: `${Math.min(100, barWidth)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1 sm:justify-end">
          <button
            type="button"
            className={`btn btn-ghost btn-sm ${panel === "compare" ? "bg-gray-100 text-gray-900" : ""}`}
            onClick={() => toggle("compare")}
            aria-expanded={panel === "compare"}
          >
            <Columns2 size={13} aria-hidden />
            {t("compare")}
          </button>
          <button
            type="button"
            className={`btn btn-ghost btn-sm ${panel === "code" ? "bg-gray-100 text-gray-900" : ""}`}
            onClick={() => toggle("code")}
            aria-expanded={panel === "code"}
          >
            <Code2 size={13} aria-hidden />
            {t("code")}
          </button>
          {copyBtn("optimize", t("copy_svg"))}
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onDownload(r.id)}>
            <Download size={13} aria-hidden />
            {t("download")}
          </button>
          <button
            type="button"
            className="btn btn-danger-ghost btn-sm btn-icon"
            onClick={() => onDelete(r.id)}
            aria-label={`${t("delete")} ${r.filename}.svg`}
            title={t("delete")}
          >
            <Trash2 size={14} aria-hidden />
          </button>
        </div>
      </div>

      {panel === "compare" && (
        <div className="grid grid-cols-2 gap-px border-t border-gray-100 bg-gray-100">
          {[
            { label: t("before"), svg: r.originalSvg, bytes: r.originalBytes },
            { label: t("after"), svg: r.optimizeSvg, bytes: r.optimizedBytes },
          ].map((side) => (
            <figure key={side.label} className="bg-white">
              <Preview svg={side.svg} bg={previewBg} className="h-56 p-6 sm:h-72" />
              <figcaption className="flex items-center justify-between border-t border-gray-100 px-4 py-2 text-xs text-gray-500">
                <span className="font-medium text-gray-900">{side.label}</span>
                <span className="font-mono tabular-nums">{formatBytes(side.bytes)}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {panel === "code" && (
        <div className="border-t border-gray-100 bg-gray-50/60 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
            <p className="text-xs text-gray-500">{t("code_hint")}</p>
            <div className="flex flex-wrap gap-1">
              {copyBtn("base64", t("copy_base64"))}
              {copyBtn("encode", t("copy_css"))}
            </div>
          </div>
          <textarea
            readOnly
            value={r.optimizeSvg}
            spellCheck={false}
            aria-label={`${r.filename}.svg optimized code`}
            onFocus={(e) => e.currentTarget.select()}
            className="h-48 w-full resize-y rounded-[10px] border border-gray-200 bg-white p-3 font-mono text-xs leading-5 text-gray-700 outline-none focus:border-gray-400"
          />
        </div>
      )}
    </li>
  );
}

export default function PreviewTable(props: PreviewTableProps) {
  return (
    <ul className="space-y-3">
      {props.results.map((r) => (
        <ResultRow key={r.id} r={r} {...props} />
      ))}
    </ul>
  );
}
