import type { ExportedLayer, ExportOptions, PluginToUiMessage, UiToPluginMessage } from "./types";

const MAX_LAYERS = 30;

let currentOptions: ExportOptions = {
  outlineText: true,
  includeIds: false,
};

let exportSeq = 0;

figma.showUI(__html__, {
  width: 420,
  height: 580,
  themeColors: true,
});

function post(msg: PluginToUiMessage): void {
  figma.ui.postMessage(msg);
}

function isExportable(node: SceneNode): node is SceneNode & ExportMixin {
  return "exportAsync" in node && typeof node.exportAsync === "function";
}

async function exportCurrentSelection(): Promise<void> {
  const seq = ++exportSeq;
  const selection = figma.currentPage.selection;
  const exportable = selection.filter(isExportable);
  const truncated = exportable.length > MAX_LAYERS;
  const slice = exportable.slice(0, MAX_LAYERS);

  const layers: ExportedLayer[] = [];

  for (const node of slice) {
    // Abort stale export if selection changed while exporting
    if (seq !== exportSeq) return;
    try {
      const bytes = await node.exportAsync({
        format: "SVG",
        svgOutlineText: currentOptions.outlineText,
        svgIdAttribute: currentOptions.includeIds,
      });
      const box =
        ("absoluteRenderBounds" in node && node.absoluteRenderBounds) ||
        ("absoluteBoundingBox" in node && node.absoluteBoundingBox) ||
        null;
      layers.push({
        id: node.id,
        name: node.name || "layer",
        width: "width" in node ? Math.round(node.width * 100) / 100 : 0,
        height: "height" in node ? Math.round(node.height * 100) / 100 : 0,
        bounds: box
          ? { x: box.x, y: box.y, width: box.width, height: box.height }
          : undefined,
        bytes,
      });
    } catch (err) {
      post({
        type: "error",
        message: `Failed to export "${node.name}": ${err instanceof Error ? err.message : String(err)}`,
      });
    }
  }

  if (seq !== exportSeq) return;

  post({
    type: "selection",
    editorType: figma.editorType,
    totalSelected: exportable.length,
    truncated,
    layers,
  });
}

let timer: ReturnType<typeof setTimeout> | null = null;
function scheduleExport(): void {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    void exportCurrentSelection();
  }, 80);
}

figma.on("selectionchange", scheduleExport);

figma.ui.onmessage = (msg: UiToPluginMessage) => {
  if (!msg || typeof msg !== "object") return;

  if (msg.type === "ready" || msg.type === "re-export") {
    currentOptions = {
      outlineText: !!msg.options?.outlineText,
      includeIds: !!msg.options?.includeIds,
    };
    void exportCurrentSelection();
    return;
  }

  if (msg.type === "notify") {
    figma.notify(msg.message, { error: !!msg.error, timeout: 2200 });
    return;
  }

  // Links inside the plugin iframe cannot open a browser tab on their own.
  // openExternal is the only supported path, and it does not need networkAccess.
  if (msg.type === "open-external" && /^https:\/\/svg-optimize\.com(\/|$)/.test(msg.url)) {
    figma.openExternal(msg.url);
  }
};
