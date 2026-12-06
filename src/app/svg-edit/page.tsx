import type { Metadata } from "next";
import Script from "next/script";
import { SvgEditWorkspace } from "../components/SvgEditWorkspace";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import type { CSSProperties } from "react";

// 编辑器原先单独加载 Space Grotesk + IBM Plex Mono，现在与全站统一用 Geist
const fontVars = {
  "--font-svg-edit-display": "var(--font-geist-sans)",
  "--font-svg-edit-mono": "var(--font-geist-mono)",
} as CSSProperties;

export const metadata: Metadata = {
  title: "SVG Editor - Free Online SVG Code Editor with Live Preview",
  description:
    "Free online SVG editor with live preview, code formatting, root attribute controls, and local-only processing. Edit SVG markup safely in your browser.",
  keywords: [
    "SVG editor",
    "online SVG editor",
    "SVG code editor",
    "edit SVG online",
    "SVG live preview",
    "SVG markup editor",
    "free SVG editor",
  ],
  alternates: {
    canonical: "/svg-edit",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    url: "https://svg-optimize.com/svg-edit",
    title: "SVG Editor - Free Online SVG Code Editor with Live Preview",
    description:
      "Edit SVG code online with live preview, formatting tools, and local-only processing.",
    siteName: "SVG Optimize",
    images: [{ url: "https://svg-optimize.com/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary",
    title: "SVG Editor - Free Online SVG Code Editor with Live Preview",
    description:
      "Edit SVG code online with live preview, formatting tools, and local-only processing.",
  },
};

export default function SvgEditPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "SVG Editor",
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    url: "https://svg-optimize.com/svg-edit",
    description:
      "Free online SVG editor with live preview, code formatting, and local-only processing.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: [
      "Live SVG preview",
      "SVG code editing",
      "Format and minify SVG markup",
      "Root width and height controls",
      "Browser-only local processing",
    ],
  };

  return (
    <div style={fontVars}>
      <SiteHeader />
      <Script
        id="svg-edit-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <SvgEditWorkspace />
      <SiteFooter lang="en" />
    </div>
  );
}
