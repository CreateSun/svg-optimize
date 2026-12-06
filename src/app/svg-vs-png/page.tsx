import type { Metadata } from "next";
import { PageShell } from "../components/PageShell";
import {
  SvgVsPngArticle,
  svgVsPngFaqs,
} from "../components/SvgVsPngArticle";

const title = "SVG vs PNG: Which Image Format Should You Use";
const description =
  "SVG vs PNG compares vectors with pixels. Logos and icons can stay sharp as SVG, while photos and screenshots are usually better as PNG.";
const canonical = "https://svg-optimize.com/svg-vs-png";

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

export default function SvgVsPngPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: "SVG vs PNG",
        description,
        mainEntityOfPage: canonical,
        datePublished: "2026-11-19",
        dateModified: "2026-11-19",
      },
      {
        "@type": "FAQPage",
        mainEntity: svgVsPngFaqs.map(({ question, answer }) => ({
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
    <PageShell title="SVG vs PNG" eyebrow="Guide">
        <div className="doc"><SvgVsPngArticle /></div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
    </PageShell>
  );
}
