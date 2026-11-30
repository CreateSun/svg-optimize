import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "../components/SiteFooter";
import { SvgToIcoTool } from "../components/SvgToIcoTool";
import { SvgToIcoArticle, svgToIcoFaqs } from "../components/SvgToIcoArticle";

const title = "SVG to ICO Converter — Multi-Size Favicon.ico in Your Browser";
const description =
  "Convert SVG to ICO with 16, 32, 48 and 256 px sizes in one file. Each size is rendered from the vector, not scaled down. Free, no upload.";
const canonical = "https://svg-optimize.com/svg-to-ico";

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

export default function SvgToIcoPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "SVG to ICO Converter",
        url: canonical,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
      },
      {
        "@type": "FAQPage",
        mainEntity: svgToIcoFaqs.map(({ question, answer }) => ({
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
              SVG to ICO Converter
            </h1>
            <Link href="/" className="text-sm text-blue-600 hover:text-gray-700">
              SVG Optimizer →
            </Link>
          </div>
          <p className="text-base text-gray-500 sm:text-lg">
            Turn one SVG into a multi-size .ico for favicons and Windows icons. Every size is
            drawn from the vector at its own resolution, so 16×16 stays sharp.
          </p>
          <SvgToIcoTool />
          <SvgToIcoArticle />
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
