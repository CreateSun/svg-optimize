export interface ExportOptions {
  outlineText: boolean;
  includeIds: boolean;
}

export interface LayerBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ExportedLayer {
  id: string;
  name: string;
  width: number;
  height: number;
  bounds?: LayerBounds;
  /** UTF-8 bytes returned by node.exportAsync({ format: "SVG" }) */
  bytes: Uint8Array;
}

export type PluginToUiMessage =
  | {
      type: "selection";
      editorType: "figma" | "dev" | "figjam" | "slides" | "buzz";
      totalSelected: number;
      truncated: boolean;
      layers: ExportedLayer[];
    }
  | {
      type: "error";
      message: string;
    };

export type UiToPluginMessage =
  | {
      type: "ready";
      options: ExportOptions;
    }
  | {
      type: "re-export";
      options: ExportOptions;
    }
  | {
      type: "notify";
      message: string;
      error?: boolean;
    }
  | {
      type: "open-external";
      url: string;
    };
