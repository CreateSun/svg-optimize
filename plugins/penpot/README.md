# SVG Optimize — Penpot Plugin

Web-native Penpot plugin (no desktop app required) sharing the SVGO 3.3 presets and browser utilities from `svg-optimize.com`.

## Build & Local Test in Penpot Web

```bash
cd plugins/penpot
npm install
npm run build
npm run serve   # serves dist/ at http://127.0.0.1:4400
```

Then in **Penpot Web** (`https://design.penpot.app`):
1. **Open or create a design file** (Plugins are only available inside a file, not on the Dashboard).
2. Press `Ctrl + Alt + P` (macOS: `Ctrl + Option + P`), or click the **Plugins** icon (puzzle piece) / top-left menu → **Plugins** → **Plugin manager**.
3. Paste `http://localhost:4400/manifest.json` and click **Install**.
4. Select any vector/board to optimize, copy SVG / Data URI / React TSX, or export `.zip` / `favicon.ico`.

## Deploy & Submit to Penpot Plugins Hub

Penpot loads published plugins directly from a static HTTPS URL (with CORS enabled):
- Host `plugins/penpot/dist/` at e.g. `https://svg-optimize.com/penpot/` (or Cloudflare Pages / GitHub Pages).
- Submit `https://svg-optimize.com/penpot/manifest.json` on [Penpot Plugins Hub](https://penpot.app/penpothub/plugins) (`Submit a Plugin`).
- Only requires `content:read` permission and runs 100% locally in the browser.
