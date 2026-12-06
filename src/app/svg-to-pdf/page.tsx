import type { Metadata } from "next";
import { PageShell } from "../components/PageShell";
import { SvgToPdfToolLoader } from "../components/SvgToPdfToolLoader";
import { SvgToPdfArticle, svgToPdfFaqs } from "../components/SvgToPdfArticle";

const title = "SVG to PDF Converter — Keep Vectors, Merge Many Files, No Upload";
const description =
  "Convert SVG to PDF in your browser. Vector output with selectable text, A4 / Letter / fit-to-image pages, several SVGs merged into one PDF. Free, no upload.";
const canonical = "https://svg-optimize.com/svg-to-pdf";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: {
    title,
    description,
    url: canonical,
    images: [{ url: "https://svg-optimize.com/opengraph-image", width: 1200, height: 630 }],
  },
  robots: { index: true, follow: true },
};

export default function SvgToPdfPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "SVG to PDF Converter",
        url: canonical,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
      },
      {
        "@type": "FAQPage",
        mainEntity: svgToPdfFaqs.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ],
  };

  return (
    <>
      <PageShell kind="tool" title="SVG to PDF Converter" lede={<>Turn one or many SVG files into a PDF that stays vector: sharp at any zoom, text still selectable.
            Everything runs in your browser, so the files never leave your device.</>}>
        <div className="tool"><SvgToPdfToolLoader /></div>
        <div className="doc mx-auto max-w-3xl pt-10"><SvgToPdfArticle /></div>
      </PageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
