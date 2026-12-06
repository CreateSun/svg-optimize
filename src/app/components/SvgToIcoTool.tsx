"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { encodeIco, readIcoDirectory, type IcoFormat } from "../lib/ico";
import { prepareSvg, rasterize, type PreparedSvg } from "../lib/rasterize";
import { UploadCloud } from "lucide-react";
import { track } from "../lib/track";

const ALL_SIZES = [16, 24, 32, 48, 64, 128, 256] as const;
const PRESETS: { label: string; sizes: number[] }[] = [
  { label: "Favicon (16, 32, 48)", sizes: [16, 32, 48] },
  { label: "Windows app icon (16–256)", sizes: [16, 24, 32, 48, 64, 128, 256] },
  { label: "Single 32×32", sizes: [32] },
];

interface Rendered {
  size: number;
  png: Uint8Array;
  rgba: Uint8ClampedArray;
  dataUrl: string;
}

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  return `${(n / 1024).toFixed(n < 10240 ? 2 : 1)} KB`;
}

function download(bytes: Uint8Array | Blob, filename: string, type: string) {
  const blob = bytes instanceof Blob ? bytes : new Blob([bytes as BlobPart], { type });
  track("download", { page: "svg-to-ico", file: filename.split(".").pop() || "" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function SvgToIcoTool() {
  const [source, setSource] = useState<{ name: string; text: string } | null>(null);
  const [prepared, setPrepared] = useState<PreparedSvg | null>(null);
  const [sizes, setSizes] = useState<number[]>([16, 32, 48]);
  const [format, setFormat] = useState<IcoFormat>("png");
  const [padding, setPadding] = useState(0);
  const [useBg, setUseBg] = useState(false);
  const [bg, setBg] = useState("#ffffff");
  const [rendered, setRendered] = useState<Rendered[]>([]);
  const [touchIcon, setTouchIcon] = useState<Uint8Array | null>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const loadText = useCallback((name: string, text: string) => {
    try {
      setPrepared(prepareSvg(text));
      setSource({ name: name.replace(/\.svg$/i, "") || "favicon", text });
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  const onFiles = useCallback(
    (files: FileList | null) => {
      const file = files?.[0];
      if (!file) return;
      if (!(file.type === "image/svg+xml" || /\.svg$/i.test(file.name))) {
        setError(`${file.name} is not an SVG file.`);
        return;
      }
      track("upload", { page: "svg-to-ico", method: "file", count: 1 });
      file.text().then((t) => loadText(file.name, t));
    },
    [loadText]
  );

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const text = e.clipboardData?.getData("text") || "";
      if (/<svg[\s\S]*<\/svg>/i.test(text)) loadText("pasted", text);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [loadText]);

  // 任一选项变化就重新渲染全部尺寸
  useEffect(() => {
    if (!prepared) return;
    let cancelled = false;
    const opts = { paddingPercent: padding, background: useBg ? bg : null };
    Promise.all(
      [...sizes].sort((a, b) => a - b).map(async (size) => ({ size, ...(await rasterize(prepared, size, opts)) }))
    )
      .then(async (list) => {
        if (cancelled) return;
        setRendered(list);
        const touch = await rasterize(prepared, 180, {
          paddingPercent: padding,
          background: useBg ? bg : "#ffffff",
        });
        if (!cancelled) setTouchIcon(touch.png);
      })
      .catch((e) => !cancelled && setError(e instanceof Error ? e.message : String(e)));
    return () => {
      cancelled = true;
    };
  }, [prepared, sizes, padding, useBg, bg]);

  const ico = useMemo(() => {
    const list = rendered.filter((r) => sizes.includes(r.size));
    if (!list.length) return null;
    return encodeIco(list, format);
  }, [rendered, sizes, format]);

  const directory = useMemo(() => (ico ? readIcoDirectory(ico) : []), [ico]);
  const otherFormatSize = useMemo(() => {
    const list = rendered.filter((r) => sizes.includes(r.size));
    if (!list.length) return 0;
    return encodeIco(list, format === "png" ? "compatible" : "png").length;
  }, [rendered, sizes, format]);

  const toggleSize = (size: number) =>
    setSizes((s) => (s.includes(size) ? s.filter((x) => x !== size) : [...s, size]));

  const snippet = `<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">`;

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
          accept=".svg,image/svg+xml"
          className="hidden"
          onChange={(e) => onFiles(e.target.files)}
        />
        <span className="mb-1 flex h-12 w-12 items-center justify-center rounded-2xl border border-gray-200 bg-gray-50 text-gray-700"><UploadCloud size={22} strokeWidth={1.6} aria-hidden /></span>
        <p className="text-base font-semibold tracking-tight text-gray-900 sm:text-lg">
          {source ? `Loaded: ${source.name}.svg — drop another to replace` : "Drop an SVG here, click to choose, or paste SVG code"}
        </p>
        <p className="text-sm text-gray-500">Converted in your browser. The file is not uploaded.</p>
      </div>

      {error && <p className="rounded-xl border border-red-100 bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[var(--color-danger)]" role="alert">{error}</p>}

      <div className="grid gap-4 card p-4 sm:p-5 sm:grid-cols-2">
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-900">Sizes in the .ico</p>
          <div className="flex flex-wrap gap-2">
            {ALL_SIZES.map((s) => (
              <label key={s} className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-sm transition hover:border-gray-400">
                <input type="checkbox" checked={sizes.includes(s)} onChange={() => toggleSize(s)} />
                {s}
              </label>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSizes(p.sizes)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-3 text-sm">
          <div>
            <p className="text-sm font-medium text-gray-900">Image format inside the .ico</p>
            <label className="flex items-center gap-2">
              <input type="radio" checked={format === "png"} onChange={() => setFormat("png")} />
              PNG for every size (smallest; right for favicons)
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" checked={format === "compatible"} onChange={() => setFormat("compatible")} />
              BMP below 256, PNG at 256 (old Windows and icon editors)
            </label>
          </div>
          <label className="flex items-center gap-2">
            Padding
            <input
              type="range"
              min={0}
              max={30}
              value={padding}
              onChange={(e) => setPadding(Number(e.target.value))}
            />
            {padding}%
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={useBg} onChange={(e) => setUseBg(e.target.checked)} />
            Background
            <input type="color" value={bg} disabled={!useBg} onChange={(e) => setBg(e.target.value)} />
            <span className="text-gray-500">{useBg ? bg : "transparent"}</span>
          </label>
        </div>
      </div>

      {rendered.length > 0 && ico && source && (
        <div className="space-y-4 card p-4 sm:p-5">
          <div className="flex flex-wrap items-end gap-6">
            {rendered.map((r) => (
              <figure key={r.size} className="flex flex-col items-center gap-1">
                <div className="flex items-center justify-center checker rounded-lg border border-gray-200 p-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={r.dataUrl} width={r.size} height={r.size} alt={`${r.size}×${r.size} preview`} style={{ imageRendering: "pixelated" }} />
                </div>
                <figcaption className="text-xs text-gray-500">{r.size}×{r.size}</figcaption>
              </figure>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => download(ico, `${source.name}.ico`, "image/x-icon")}
            >
              Download {source.name}.ico ({formatBytes(ico.length)})
            </button>
            {touchIcon && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => download(touchIcon, "apple-touch-icon.png", "image/png")}
              >
                apple-touch-icon.png (180×180)
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => download(new Blob([prepared?.markup ?? source.text], { type: "image/svg+xml" }), "icon.svg", "image/svg+xml")}
            >
              icon.svg
            </button>
          </div>
          <p className="text-sm text-gray-600">
            The other format would be {formatBytes(otherFormatSize)}. Inside this file:{" "}
            {directory.map((d) => `${d.size}px ${d.isPng ? "PNG" : "BMP"} ${formatBytes(d.length)}`).join(" · ")}
          </p>
          <div>
            <p className="pb-1.5 text-sm font-medium text-gray-900">HTML for your &lt;head&gt;</p>
            <pre className="overflow-x-auto rounded-xl bg-gray-900 p-4 font-mono text-xs leading-5 text-gray-100">{snippet}</pre>
            <button
              type="button"
              className="btn btn-secondary btn-sm mt-2"
              onClick={() =>
                navigator.clipboard?.writeText(snippet).then(() => {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                })
              }
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
