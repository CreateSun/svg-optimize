"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { encodeIco, readIcoDirectory, type IcoFormat } from "../lib/ico";
import { prepareSvg, rasterize, type PreparedSvg } from "../lib/rasterize";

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
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-8 text-center transition ${
          dragging ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-gray-50 hover:border-blue-400"
        }`}
        onClick={() => inputRef.current?.click()}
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
        <p className="text-lg font-semibold text-gray-700">
          {source ? `Loaded: ${source.name}.svg — drop another to replace` : "Drop an SVG here, click to choose, or paste SVG code"}
        </p>
        <p className="text-sm text-gray-500">Converted in your browser. The file is not uploaded.</p>
      </div>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="grid gap-4 rounded-xl border border-gray-200 p-4 sm:grid-cols-2">
        <div className="space-y-2">
          <p className="font-semibold text-gray-800">Sizes in the .ico</p>
          <div className="flex flex-wrap gap-2">
            {ALL_SIZES.map((s) => (
              <label key={s} className="flex items-center gap-1 rounded border px-2 py-1 text-sm">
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
                className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-700 hover:bg-gray-200"
                onClick={() => setSizes(p.sizes)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-3 text-sm">
          <div>
            <p className="font-semibold text-gray-800">Image format inside the .ico</p>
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
        <div className="space-y-4 rounded-xl border border-gray-200 p-4">
          <div className="flex flex-wrap items-end gap-6">
            {rendered.map((r) => (
              <figure key={r.size} className="flex flex-col items-center gap-1">
                <div className="flex items-center justify-center rounded bg-[conic-gradient(#eee_25%,#fff_0_50%,#eee_0_75%,#fff_0)] bg-[length:12px_12px] p-1">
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
              className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
              onClick={() => download(ico, `${source.name}.ico`, "image/x-icon")}
            >
              Download {source.name}.ico ({formatBytes(ico.length)})
            </button>
            {touchIcon && (
              <button
                type="button"
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50"
                onClick={() => download(touchIcon, "apple-touch-icon.png", "image/png")}
              >
                apple-touch-icon.png (180×180)
              </button>
            )}
            <button
              type="button"
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50"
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
            <p className="pb-1 text-sm font-semibold text-gray-800">HTML for your &lt;head&gt;</p>
            <pre className="overflow-x-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">{snippet}</pre>
            <button
              type="button"
              className="mt-1 text-sm text-blue-700 underline"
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
