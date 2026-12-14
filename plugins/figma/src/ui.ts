import {
  byteLength,
  toBase64DataUri,
  toUrlEncodedDataUri,
  wrapUsage,
  type Usage,
} from "../../../src/app/lib/dataUri";
import { encodeIco, type IcoFormat, type IcoImage } from "../../../src/app/lib/ico";
import { prepareSvg, rasterize } from "../../../src/app/lib/rasterize";
import { buildZip } from "../../../src/app/lib/zip";
import {
  PRESETS,
  combineSvgLayers,
  optimizeSvg,
  svgToJsx,
  type OptimizeResult,
  type PresetId,
} from "./presets";
import type { LayerBounds, PluginToUiMessage, UiToPluginMessage } from "./types";

type ActiveTab = "svg" | "datauri" | "jsx" | "ico";
type UriEncoding = "url" | "base64";
type MultiMode = "separate" | "combine";

interface ProcessedLayer {
  id: string;
  name: string;
  rawSvg: string;
  result: OptimizeResult;
}

const decoder = new TextDecoder("utf-8");

const state = {
  editorType: "figma" as string,
  truncated: false,
  totalSelected: 0,
  rawLayers: [] as Array<{ id: string; name: string; bounds?: LayerBounds; rawSvg: string }>,
  processed: [] as ProcessedLayer[],
  multiMode: "separate" as MultiMode,
  activeIndex: 0,
  preset: "safe" as PresetId,
  floatPrecision: 2,
  pretty: false,
  outlineText: true,
  tab: "svg" as ActiveTab,
  previewBg: "checker" as "checker" | "light" | "dark",
  uriEncoding: "url" as UriEncoding,
  uriUsage: "raw" as Usage,
  jsxTypeScript: true,
  icoFormat: "compatible" as IcoFormat,
  icoPadding: 0,
  errorMessage: null as string | null,
};

function $<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing element #${id}`);
  return el as T;
}

function postToPlugin(msg: UiToPluginMessage): void {
  parent.postMessage({ pluginMessage: msg }, "*");
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(2)} KB`;
}

function safeFileName(name: string, ext: string): string {
  const cleaned = name
    .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "-")
    .replace(/\.(svg|ico|zip)$/i, "")
    .trim();
  return `${cleaned || "icon"}.${ext}`;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for restricted iframe contexts
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.left = "-9999px";
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try {
    return document.execCommand("copy");
  } finally {
    ta.remove();
  }
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function recomputeAll(): void {
  const opts = {
    preset: state.preset,
    floatPrecision: state.floatPrecision,
    pretty: state.pretty,
  };
  if (state.rawLayers.length > 1 && state.multiMode === "combine") {
    const mergedSvg = combineSvgLayers(state.rawLayers);
    state.processed = [
      {
        id: "combined",
        name: `combined-${state.rawLayers.length}-layers`,
        rawSvg: mergedSvg,
        // The merged tree has child <svg> elements whose width/height and the
        // root's xmlns must survive; see OptimizeOptions.combined.
        result: optimizeSvg(mergedSvg, { ...opts, combined: true }),
      },
    ];
    state.activeIndex = 0;
    return;
  }

  state.processed = state.rawLayers.map((layer) => ({
    id: layer.id,
    name: layer.name,
    rawSvg: layer.rawSvg,
    result: optimizeSvg(layer.rawSvg, opts),
  }));
  if (state.activeIndex >= state.processed.length) {
    state.activeIndex = 0;
  }
}

function getCurrentOutputText(): string {
  const active = state.processed[state.activeIndex];
  if (!active) return "";
  const svg = active.result.svg;
  if (state.tab === "svg") return svg;
  if (state.tab === "datauri") {
    const uri =
      state.uriEncoding === "url" ? toUrlEncodedDataUri(svg) : toBase64DataUri(svg);
    return wrapUsage(uri, state.uriUsage);
  }
  if (state.tab === "jsx") {
    return svgToJsx(svg, active.name, state.jsxTypeScript);
  }
  return svg;
}

function renderPresets(): void {
  const bar = $("presetBar");
  bar.innerHTML = "";
  for (const preset of PRESETS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `preset-btn${state.preset === preset.id ? " active" : ""}`;
    btn.textContent = preset.label;
    btn.title = preset.hint;
    btn.onclick = () => {
      const prevKeepIds = state.preset === "keepIds";
      const nextKeepIds = preset.id === "keepIds";
      state.preset = preset.id;
      if (prevKeepIds !== nextKeepIds) {
        postToPlugin({
          type: "re-export",
          options: { outlineText: state.outlineText, includeIds: nextKeepIds },
        });
      }
      recomputeAll();
      render();
    };
    bar.appendChild(btn);
  }
}

function render(): void {
  renderPresets();

  const modePill = $("modePill");
  modePill.textContent = state.editorType === "dev" ? "Dev Mode" : "Design";

  const hasSelection = state.processed.length > 0;
  const active = hasSelection ? state.processed[state.activeIndex] : null;

  const layerName = $("layerName");
  const layerSelect = $<HTMLSelectElement>("layerSelect");
  const multiModeGroup = $("multiModeGroup");
  const statsBytes = $("statsBytes");
  const statsViewBox = $("statsViewBox");
  const warnBanner = $("warnBanner");
  const emptyState = $("emptyState");
  const panelSvg = $("panelSvg");
  const panelDataUri = $("panelDataUri");
  const panelJsx = $("panelJsx");
  const panelIco = $("panelIco");
  const btnCopy = $<HTMLButtonElement>("btnCopy");
  const btnDownload = $<HTMLButtonElement>("btnDownload");

  const isMulti = state.rawLayers.length > 1;
  multiModeGroup.classList.toggle("hidden", !isMulti);
  multiModeGroup.querySelectorAll<HTMLButtonElement>(".seg-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.multi === state.multiMode);
  });

  if (!hasSelection || !active) {
    layerName.textContent = "No layer selected";
    layerName.classList.remove("hidden");
    layerSelect.classList.add("hidden");
    statsBytes.textContent = "Select a vector, frame, or icon";
    statsViewBox.textContent = "";
    warnBanner.classList.toggle("hidden", !state.errorMessage);
    if (state.errorMessage) warnBanner.textContent = state.errorMessage;
    emptyState.classList.remove("hidden");
    panelSvg.classList.add("hidden");
    panelDataUri.classList.add("hidden");
    panelJsx.classList.add("hidden");
    panelIco.classList.add("hidden");
    btnCopy.disabled = true;
    btnDownload.disabled = true;
    btnCopy.textContent = "Copy SVG";
    btnDownload.textContent = "Download .svg";
    return;
  }

  emptyState.classList.add("hidden");

  // Layer header
  if (isMulti && state.multiMode === "combine") {
    layerName.textContent = `Combined (${state.rawLayers.length})`;
    layerName.classList.remove("hidden");
    layerSelect.classList.add("hidden");
  } else if (state.processed.length === 1) {
    layerName.textContent = active.name;
    layerName.classList.remove("hidden");
    layerSelect.classList.add("hidden");
  } else {
    layerName.textContent = `${state.processed.length} layers`;
    layerName.classList.remove("hidden");
    layerSelect.classList.remove("hidden");
    layerSelect.innerHTML = "";
    state.processed.forEach((item, idx) => {
      const opt = document.createElement("option");
      opt.value = String(idx);
      opt.textContent = item.name;
      if (idx === state.activeIndex) opt.selected = true;
      layerSelect.appendChild(opt);
    });
  }

  // Stats
  const totalOrig = state.processed.reduce((s, p) => s + p.result.originalBytes, 0);
  const totalOpt = state.processed.reduce((s, p) => s + p.result.optimizedBytes, 0);
  const pct = totalOrig > 0 ? ((totalOrig - totalOpt) / totalOrig) * 100 : 0;
  const pctLabel = pct >= 0 ? `-${pct.toFixed(1)}%` : `+${Math.abs(pct).toFixed(1)}%`;

  statsBytes.innerHTML = `<span>${formatBytes(totalOrig)} → <strong>${formatBytes(
    totalOpt
  )}</strong></span><span class="badge-save">${pctLabel}</span>`;
  statsViewBox.textContent = active.result.viewBox
    ? `viewBox="${active.result.viewBox}"`
    : "No viewBox";

  // Warnings
  const warnings: string[] = [];
  if (state.errorMessage) warnings.push(state.errorMessage);
  if (state.truncated) {
    warnings.push(
      `Showing first ${state.processed.length} of ${state.totalSelected} selected layers to keep Figma responsive.`
    );
  }
  if (active.result.warning) warnings.push(active.result.warning);
  if (warnings.length > 0) {
    warnBanner.textContent = warnings.join(" ");
    warnBanner.classList.remove("hidden");
  } else {
    warnBanner.classList.add("hidden");
  }

  // Tab visibility
  panelSvg.classList.toggle("hidden", state.tab !== "svg");
  panelDataUri.classList.toggle("hidden", state.tab !== "datauri");
  panelJsx.classList.toggle("hidden", state.tab !== "jsx");
  panelIco.classList.toggle("hidden", state.tab !== "ico");

  // Populate active tab
  if (state.tab === "svg") {
    const stage = $("previewStage");
    stage.className = `preview-stage ${state.previewBg}`;
    stage.innerHTML = active.result.svg;
    $<HTMLTextAreaElement>("svgCode").value = active.result.svg;
  } else if (state.tab === "datauri") {
    const urlUri = toUrlEncodedDataUri(active.result.svg);
    const b64Uri = toBase64DataUri(active.result.svg);
    const urlBytes = byteLength(urlUri);
    const b64Bytes = byteLength(b64Uri);
    $("urlSize").textContent = formatBytes(urlBytes);
    $("base64Size").textContent = formatBytes(b64Bytes);
    $("tagUrlSmaller").classList.toggle("hidden", !(urlBytes <= b64Bytes));
    $("tagBase64Smaller").classList.toggle("hidden", !(b64Bytes < urlBytes));
    $("cardUrl").classList.toggle("active", state.uriEncoding === "url");
    $("cardBase64").classList.toggle("active", state.uriEncoding === "base64");
    $<HTMLTextAreaElement>("dataUriCode").value = getCurrentOutputText();
  } else if (state.tab === "jsx") {
    $<HTMLTextAreaElement>("jsxCode").value = getCurrentOutputText();
  }

  // Action buttons
  btnCopy.disabled = false;
  btnDownload.disabled = false;

  if (state.tab === "ico") {
    btnCopy.textContent = "Copy SVG";
    btnDownload.textContent = "Download favicon.ico";
  } else {
    const copyLabels: Record<Exclude<ActiveTab, "ico">, string> = {
      svg: "Copy SVG",
      datauri: "Copy Data URI",
      jsx: state.jsxTypeScript ? "Copy TSX" : "Copy JSX",
    };
    btnCopy.textContent = copyLabels[state.tab];
    btnDownload.textContent =
      state.processed.length > 1
        ? `Download .zip (${state.processed.length})`
        : "Download .svg";
  }
}

async function handleDownload(): Promise<void> {
  const active = state.processed[state.activeIndex];
  if (!active) return;

  if (state.tab === "ico") {
    const checked = Array.from(
      document.querySelectorAll<HTMLInputElement>(".ico-size:checked")
    )
      .map((el) => Number(el.value))
      .filter((n) => Number.isFinite(n) && n > 0);
    if (checked.length === 0) {
      postToPlugin({ type: "notify", message: "Pick at least one icon size", error: true });
      return;
    }

    const btn = $<HTMLButtonElement>("btnDownload");
    btn.disabled = true;
    btn.textContent = "Building .ico…";
    try {
      const prepared = prepareSvg(active.result.svg);
      const images: IcoImage[] = [];
      for (const size of checked) {
        const rendered = await rasterize(prepared, size, {
          paddingPercent: state.icoPadding,
          background: null,
        });
        images.push({ size, png: rendered.png, rgba: rendered.rgba });
      }
      const icoBytes = encodeIco(images, state.icoFormat);
      const blob = new Blob([icoBytes as BlobPart], { type: "image/x-icon" });
      downloadBlob(blob, safeFileName(active.name, "ico"));
      postToPlugin({
        type: "notify",
        message: `Exported ${safeFileName(active.name, "ico")} (${checked.join("/")}px)`,
      });
    } catch (err) {
      postToPlugin({
        type: "notify",
        message: `ICO export failed: ${err instanceof Error ? err.message : String(err)}`,
        error: true,
      });
    } finally {
      render();
    }
    return;
  }

  if (state.processed.length > 1) {
    const blob = await buildZip(
      state.processed.map((item) => ({
        filename: item.name,
        svg: item.result.svg,
      }))
    );
    downloadBlob(blob, "svg-optimize-export.zip");
    postToPlugin({
      type: "notify",
      message: `Downloaded ZIP with ${state.processed.length} optimized SVGs`,
    });
    return;
  }

  const blob = new Blob([active.result.svg], { type: "image/svg+xml;charset=utf-8" });
  const filename = safeFileName(active.name, "svg");
  downloadBlob(blob, filename);
  postToPlugin({ type: "notify", message: `Downloaded ${filename}` });
}

function bindEvents(): void {
  $<HTMLSelectElement>("layerSelect").addEventListener("change", (e) => {
    state.activeIndex = Number((e.target as HTMLSelectElement).value) || 0;
    render();
  });

  document.querySelectorAll<HTMLButtonElement>("#multiModeGroup .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.multiMode = (btn.dataset.multi as MultiMode) || "separate";
      recomputeAll();
      render();
    });
  });

  $<HTMLInputElement>("precisionInput").addEventListener("input", (e) => {
    state.floatPrecision = Number((e.target as HTMLInputElement).value);
    $("precisionVal").textContent = String(state.floatPrecision);
    recomputeAll();
    render();
  });

  $<HTMLInputElement>("prettyInput").addEventListener("change", (e) => {
    state.pretty = (e.target as HTMLInputElement).checked;
    recomputeAll();
    render();
  });

  $<HTMLInputElement>("outlineTextInput").addEventListener("change", (e) => {
    state.outlineText = (e.target as HTMLInputElement).checked;
    postToPlugin({
      type: "re-export",
      options: {
        outlineText: state.outlineText,
        includeIds: state.preset === "keepIds",
      },
    });
  });

  document.querySelectorAll<HTMLButtonElement>(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.tab = (btn.dataset.tab as ActiveTab) || "svg";
      render();
    });
  });

  document.querySelectorAll<HTMLButtonElement>(".bg-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      document.querySelectorAll(".bg-dot").forEach((d) => d.classList.remove("active"));
      dot.classList.add("active");
      state.previewBg = (dot.dataset.bg as "checker" | "light" | "dark") || "checker";
      render();
    });
  });

  $("cardUrl").addEventListener("click", () => {
    state.uriEncoding = "url";
    render();
  });

  $("cardBase64").addEventListener("click", () => {
    state.uriEncoding = "base64";
    render();
  });

  document.querySelectorAll<HTMLButtonElement>("#usageGroup .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document
        .querySelectorAll("#usageGroup .seg-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.uriUsage = (btn.dataset.usage as Usage) || "raw";
      render();
    });
  });

  document.querySelectorAll<HTMLButtonElement>("#jsxLangGroup .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document
        .querySelectorAll("#jsxLangGroup .seg-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.jsxTypeScript = btn.dataset.lang !== "js";
      render();
    });
  });

  $<HTMLInputElement>("icoPadInput").addEventListener("input", (e) => {
    state.icoPadding = Number((e.target as HTMLInputElement).value);
    $("icoPadVal").textContent = `${state.icoPadding}%`;
  });

  document.querySelectorAll<HTMLButtonElement>("#icoFmtGroup .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document
        .querySelectorAll("#icoFmtGroup .seg-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.icoFormat = (btn.dataset.fmt as IcoFormat) || "compatible";
    });
  });

  $("btnCopy").addEventListener("click", async () => {
    const text = getCurrentOutputText();
    if (!text) return;
    const ok = await copyText(text);
    postToPlugin({
      type: "notify",
      message: ok ? "Copied to clipboard" : "Copy failed — select and press Cmd/Ctrl+C",
      error: !ok,
    });
  });

  $("btnDownload").addEventListener("click", () => {
    void handleDownload();
  });

  // The plugin iframe cannot open a browser tab itself; hand the URL to the
  // plugin code, which calls figma.openExternal.
  document.querySelectorAll<HTMLAnchorElement>("a[data-external]").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const url = a.getAttribute("href");
      if (url) postToPlugin({ type: "open-external", url });
    });
  });
}

window.onmessage = (event: MessageEvent<{ pluginMessage?: PluginToUiMessage }>) => {
  const msg = event.data?.pluginMessage;
  if (!msg) return;

  if (msg.type === "error") {
    state.errorMessage = msg.message;
    render();
    return;
  }

  if (msg.type === "selection") {
    state.errorMessage = null;
    state.editorType = msg.editorType;
    state.totalSelected = msg.totalSelected;
    state.truncated = msg.truncated;
    state.rawLayers = msg.layers.map((layer) => ({
      id: layer.id,
      name: layer.name,
      bounds: layer.bounds,
      rawSvg: decoder.decode(new Uint8Array(layer.bytes)),
    }));
    state.activeIndex = 0;
    recomputeAll();
    render();
  }
};

bindEvents();
render();
postToPlugin({
  type: "ready",
  options: { outlineText: state.outlineText, includeIds: false },
});
