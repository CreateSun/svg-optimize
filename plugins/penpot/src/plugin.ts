const MAX_LAYERS = 30;

let exportSeq = 0;

penpot.ui.open("SVG Optimize", `?theme=${penpot.theme}`, {
  width: 420,
  height: 580,
});

async function exportCurrentSelection(): Promise<void> {
  const seq = ++exportSeq;
  const selection = penpot.selection ?? [];
  const truncated = selection.length > MAX_LAYERS;
  const slice = selection.slice(0, MAX_LAYERS);

  const layers: Array<{
    id: string;
    name: string;
    bounds?: { x: number; y: number; width: number; height: number };
    bytes: Uint8Array;
  }> = [];

  for (const shape of slice) {
    if (seq !== exportSeq) return;
    try {
      const bytes = await shape.export({ type: "svg" });
      const b = shape.bounds;
      layers.push({
        id: shape.id,
        name: shape.name || "shape",
        bounds: b
          ? { x: b.x, y: b.y, width: b.width, height: b.height }
          : undefined,
        bytes,
      });
    } catch (err) {
      penpot.ui.sendMessage({
        type: "error",
        message: `Failed to export "${shape.name}": ${
          err instanceof Error ? err.message : String(err)
        }`,
      });
    }
  }

  if (seq !== exportSeq) return;

  penpot.ui.sendMessage({
    type: "selection",
    theme: penpot.theme,
    totalSelected: selection.length,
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

penpot.on("selectionchange", scheduleExport);

penpot.on("themechange", (theme) => {
  penpot.ui.sendMessage({ type: "theme", theme });
});

penpot.ui.onMessage<{ type?: string }>((msg) => {
  if (msg?.type === "ready") {
    void exportCurrentSelection();
  }
});
