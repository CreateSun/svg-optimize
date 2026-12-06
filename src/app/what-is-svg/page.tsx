import type { Metadata } from "next";
import { PageShell } from "../components/PageShell";
import {
  WhatIsSvgArticle,
  whatIsSvgFaqs,
} from "../components/WhatIsSvgArticle";

const title = "What Is SVG? Vector Files Explained for the Web";
const description =
  "What is SVG? It is a text-based vector format for logos, icons, and illustrations that stays sharp at any size. Photos still belong in PNG or JPEG.";
const canonical = "https://svg-optimize.com/what-is-svg";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical,
  },
  openGraph: {
    title,
    description,
    images: [{ url: "https://svg-optimize.com/opengraph-image", width: 1200, height: 630 }],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function WhatIsSvgPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: "What Is SVG",
        description,
        mainEntityOfPage: canonical,
        datePublished: "2026-11-19",
        dateModified: "2026-11-19",
      },
      {
        "@type": "FAQPage",
        mainEntity: whatIsSvgFaqs.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: {
            "@type": "Answer",
            text: answer,
          },
        })),
      },
    ],
  };

  return (
    <PageShell title="What Is SVG" eyebrow="Guide">
        <div className="doc"><WhatIsSvgArticle /></div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
    </PageShell>
  );
}
