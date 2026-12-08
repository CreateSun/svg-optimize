# Figma Community Listing Copy

## Name
SVG Optimize — Clean SVG, Data URI, JSX & Favicon

## Tagline (max 100 chars)
Optimize SVGs with SVGO 3.3 in Design & Dev Mode. Copy Data URI, React JSX, or export ZIP & .ico.

## Category
Development / Import & Export

## Tags
`svg`, `svgo`, `svg-export`, `dev-mode`, `data-uri`, `react`, `jsx`, `favicon`, `ico`, `optimize`

## Support / Website URL
https://svg-optimize.com

## Description

Export production-ready SVGs straight from Figma **Design Mode** and **Dev Mode** — 100% offline, with zero uploads.

Powered by **SVGO 3.3** and the browser utilities behind [svg-optimize.com](https://svg-optimize.com).

### What you get
- **Instant SVGO 3.3 compression**: Select any vector, icon, or frame to see before/after byte size, percentage saved, and `viewBox` status in real time.
- **Built-in NaN path guard**: Automatically detects when SVGO emits corrupted `NaN` path coordinates and falls back safely.
- **4 ready-to-use presets**:
  - **Safe**: Lossless SVGO defaults while always keeping `viewBox`.
  - **currentColor**: Replaces fills and strokes with `currentColor` for single-color icons.
  - **Inline**: Strips `xmlns` and fixed dimensions for responsive inline HTML.
  - **Keep IDs**: Preserves Figma layer IDs for CSS/JS animations.
- **Copy in the format developers actually need**:
  - Clean **SVG** (with checkerboard / light / dark preview)
  - **URL-encoded vs Base64 Data URI** side-by-side with live byte counts (automatically highlights the smaller format; copy as Raw URI, CSS `background-image`, or `<img>`)
  - **React TSX / JSX** component with camelCase attributes and `{...props}`
- **One-click exports**:
  - Single `.svg` or batch `.zip` when multiple layers are selected
  - Multi-resolution **Favicon `.ico`** (16, 32, 48, 256px) rendered locally via Canvas

### Privacy
This plugin runs 100% locally inside Figma (`networkAccess.allowedDomains: ["none"]`). Your designs never leave your machine.

Need all 39 SVGO toggles, batch external file optimization, or viewBox / NaN path diagnostics? Visit [svg-optimize.com](https://svg-optimize.com).

## Release Notes (v0.1.0)
Initial release: Design Mode & Dev Mode support, SVGO 3.3 presets, URL-encoded vs Base64 Data URI comparison, React TSX/JSX export, batch ZIP export, and multi-resolution Favicon `.ico` export.
