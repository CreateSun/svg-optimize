import type { Metadata } from "next";
import { PageShell } from "../components/PageShell";
import { NanArticle, nanFaqs } from "../components/NanArticle";

const title = "NaN in SVG Path Data: How to Spot a Broken Optimized File";
const description =
  "An optimizer can return a smaller SVG whose path coordinates read NaN. This page shows what NaN in a path means, the arc syntax that triggers it, and how to check a file before you ship it.";
const canonical = "https://svg-optimize.com/svg-nan-path";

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

export default function SvgNanPathPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: "NaN in SVG path data",
        description,
        mainEntityOfPage: canonical,
        datePublished: "2026-11-19",
        dateModified: "2026-11-19",
      },
      {
        "@type": "FAQPage",
        mainEntity: nanFaqs.map(({ question, answer }) => ({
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
    <PageShell title="NaN in SVG path data" eyebrow="Guide">
        <div className="doc"><NanArticle /></div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
    </PageShell>
  );
}
