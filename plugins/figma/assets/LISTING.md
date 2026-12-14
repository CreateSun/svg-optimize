# Figma Community Listing Copy

## Name
SVG Optimize — Clean SVG, Data URI, JSX & Favicon

## Tagline (max 100 chars)
Copy ready-to-ship code from Figma: Data URI, React JSX, favicon .ico, optimized SVG.

## Category
Development / Import & Export

## Tags
`svg`, `svgo`, `svg-export`, `dev-mode`, `data-uri`, `react`, `jsx`, `favicon`, `ico`, `optimize`

## Support / Website URL
https://svg-optimize.com

## Description

Figma shows you a design. Hand it to a developer and it becomes a different problem: which Data URI encoding is smaller, whether the icon inherits `currentColor`, whether the favicon is one file or five, whether the layer IDs survive. This plugin answers those inside Figma instead of in a browser tab afterwards.

Everything runs 100% offline. No uploads, no account, `networkAccess.allowedDomains: ["none"]`.

### Copy the format you are actually going to ship

- **URL-encoded vs Base64 Data URI**, side by side with live byte counts. It tells you which one is smaller instead of leaving you to guess. Copy as a raw URI, a CSS `background-image`, or an `<img>` tag.
- **React TSX / JSX**: camelCase attributes and `{...props}` spread, ready to paste into a component.
- **Multi-resolution favicon `.ico`**: 16 / 32 / 48 / 256px packed into one real `.ico`, rendered locally with Canvas. No server round trip.
- **Clean SVG** with checkerboard, light and dark previews, so you catch a transparent-hole mistake before it ships.

### Pick the right preset for the job

- **currentColor**: rewrites every fill and stroke to `currentColor`, so one CSS rule recolours the whole icon.
- **Inline**: strips `xmlns` and the fixed `width`/`height`, keeps `viewBox`, for pasting straight into HTML.
- **Keep IDs**: preserves Figma's own layer IDs (`clip0_1234_5678` instead of `a`). Use this when two icons share a page and the shortened IDs would collide.
- **Safe**: lossless defaults, `viewBox` always kept.

### Batch and combine

Select several layers and export them separately (as a `.zip`) or merge them into one SVG positioned exactly as they sit on the canvas.

### About the optimization

Byte savings depend on what Figma emitted. Across typical exports, a plain rectangle saves about 3%, an icon with a `clipPath` about 17%, and a grouped layer with named IDs about 32%. Smaller shapes have less to strip, so treat the presets as a delivery aid rather than a size guarantee.

A NaN path guard watches for SVGO emitting corrupted coordinates and falls back to the original instead of shipping a broken file.

### Privacy

Runs entirely inside Figma. Your designs never leave your machine.

Need all 39 SVGO toggles, batch optimization of external files, or viewBox / NaN diagnostics? Visit [svg-optimize.com](https://svg-optimize.com).

## Release Notes (v0.1.0)
Initial release: Design Mode & Dev Mode support, URL-encoded vs Base64 Data URI comparison, React TSX/JSX export, multi-resolution Favicon `.ico` export, batch ZIP export, and four SVGO 3.3 presets.

