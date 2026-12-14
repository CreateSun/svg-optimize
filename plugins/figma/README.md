# SVG Optimize — Figma Plugin (Design Mode + Dev Mode)

100% offline Figma plugin backed by **SVGO 3.3** and the shared browser utilities from [`svg-optimize.com`](https://svg-optimize.com).

## Features (v0.1 MVP)

- **Design Mode & Dev Mode** (`editorType: ["figma", "dev"]`, `capabilities: ["inspect"]`)
- **Live SVGO 3.3 optimization** with before/after byte count, percentage saved, `viewBox` check, and NaN path corruption guard
- **4 Presets**: `Safe`, `currentColor` (monochrome icons), `Inline` (strips `xmlns` & dimensions), `Keep IDs`
- **Multi-format Copy**:
  - Optimized SVG (with checkerboard / light / dark preview)
  - URL-encoded vs Base64 Data URI (side-by-side byte comparison, auto-highlights the smaller one; Raw / CSS `background-image` / `<img>`)
  - React TSX / JSX component (`camelCase` attributes + `{...props}`)
- **Local Export**:
  - Single `.svg` or multi-layer `.zip` (via `src/app/lib/zip.ts`)
  - Multi-resolution `favicon.ico` (16/32/48/256px via `src/app/lib/rasterize.ts` + `src/app/lib/ico.ts`)
- **Zero network requests** (`networkAccess.allowedDomains: ["none"]`)

## Development

```bash
cd plugins/figma
npm install
npm run build      # builds dist/code.js and self-contained dist/ui.html
npm run typecheck  # TypeScript check
npm test           # unit tests for presets & JSX output
```

Watch mode during local iteration:

```bash
npm run watch
```

## Preview in a Regular Browser (No Figma Desktop Needed)

You can test the full plugin UI (presets, SVGO compression, Data URI comparison, React JSX, ZIP, and `.ico` export) without Figma Desktop using the built-in simulator:

```bash
cd plugins/figma
npm run build
python3 -m http.server 8787
# Open http://127.0.0.1:8787/dev-preview.html
```

## Load in Figma Desktop (Required Only for Final Verification & Publishing)

Figma requires Figma Desktop (free on macOS/Windows) to load a local `manifest.json` and click Publish to Figma Community:

1. Install Figma Desktop (`brew install --cask figma` or download from figma.com/downloads).
2. Menu: **Plugins → Development → Import plugin from manifest…**
3. Select `plugins/figma/manifest.json`.
4. Run **SVG Optimize — Clean SVG, Data URI, JSX & Favicon** in either Design Mode or Dev Mode.

## Publishing Checklist

- `manifest.json` carries the real Plugin ID assigned by Figma (`1714245518061819359`). Keep it — published updates must use the same ID.
- Asset sizes are already correct: `assets/icon.png` (128×128) and `assets/cover.png` (1920×1080).
- Listing copy lives in `assets/LISTING.md`; paste it into the publish form as-is.
- Support / Website URL: `https://svg-optimize.com`
