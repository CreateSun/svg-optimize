import type { Metadata } from "next";
import { HomePage } from "../components/home";
import {
  CompressorArticle,
  compressorFaqs,
} from "../components/CompressorArticle";

const title = "SVG Compressor — Compress, Clean Up and Simplify SVG Files";
const description =
  "How to compress an SVG file: drop it in the browser, leave the cleanup switches on, check path simplification in the preview, then download. Files are not uploaded.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "https://svg-optimize.com/svg-compressor",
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

export default function SvgCompressorPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "SVG Compressor",
        url: "https://svg-optimize.com/svg-compressor",
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Any",
        offers: {
          "@type": "Offer",
          price: 0,
          priceCurrency: "USD",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: compressorFaqs.map(({ question, answer }) => ({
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
    <>
      <HomePage
        heading="SVG Compressor"
        lede="Compress, clean up, or simplify an SVG file in the browser, then compare the size of each result before you download it."
        article={<CompressorArticle />}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
