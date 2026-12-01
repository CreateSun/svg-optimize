import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "../components/SiteFooter";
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
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-200">
      <main className="flex flex-col items-center px-2 pt-10">
        <div className="flex w-full max-w-4xl flex-col gap-8 rounded-2xl border border-gray-100 bg-white/90 p-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h1 className="mb-2 text-2xl font-extrabold tracking-tight text-gray-800 sm:text-3xl">
              SVG to PDF Converter
            </h1>
            <Link href="/" className="text-sm text-blue-600 hover:text-gray-700">
              SVG Optimizer →
            </Link>
          </div>
          <p className="text-base text-gray-500 sm:text-lg">
            Turn one or many SVG files into a PDF that stays vector: sharp at any zoom, text still selectable.
            Everything runs in your browser, so the files never leave your device.
          </p>
          <SvgToPdfToolLoader />
          <SvgToPdfArticle />
        </div>
        <SiteFooter lang="en" />
      </main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
    </div>
  );
}
