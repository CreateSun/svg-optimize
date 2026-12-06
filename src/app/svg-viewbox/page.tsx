import type { Metadata } from "next";
import { PageShell } from "../components/PageShell";
import {
  SvgViewBoxArticle,
  svgViewBoxFaqs,
} from "../components/SvgViewBoxArticle";

const title = "SVG viewBox Explained: Coordinates and Scaling";
const description =
  "The SVG viewBox sets the drawing's coordinates. Width and height control display size, and removing the viewBox can stop the image from scaling.";
const canonical = "https://svg-optimize.com/svg-viewbox";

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

export default function SvgViewBoxPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: "SVG viewBox",
        description,
        mainEntityOfPage: canonical,
        datePublished: "2026-11-19",
        dateModified: "2026-11-19",
      },
      {
        "@type": "FAQPage",
        mainEntity: svgViewBoxFaqs.map(({ question, answer }) => ({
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
    <PageShell title="SVG viewBox" eyebrow="Guide">
        <div className="doc"><SvgViewBoxArticle /></div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
    </PageShell>
  );
}
