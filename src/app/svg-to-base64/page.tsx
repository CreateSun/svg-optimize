import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "../components/SiteFooter";
import { SvgToBase64Tool } from "../components/SvgToBase64Tool";
import { SvgToBase64Article, svgToBase64Faqs } from "../components/SvgToBase64Article";

const title = "SVG to Base64 & Data URI Converter — Compare Both Sizes";
const description =
  "Convert SVG to a base64 or URL-encoded data URI for CSS and HTML, and see which is smaller. In our tests URL encoding was 24–42% smaller after gzip. No upload.";
const canonical = "https://svg-optimize.com/svg-to-base64";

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

export default function SvgToBase64Page() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "SVG to Base64 and Data URI Converter",
        url: canonical,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
      },
      {
        "@type": "FAQPage",
        mainEntity: svgToBase64Faqs.map(({ question, answer }) => ({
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
        <div className="flex w-full min-w-0 max-w-4xl flex-col gap-8 rounded-2xl border border-gray-100 bg-white/90 p-4 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="mb-2 text-2xl font-extrabold tracking-tight text-gray-800 sm:text-3xl">
              SVG to Base64 and Data URI
            </h1>
            <Link href="/" className="text-sm text-blue-600 hover:text-gray-700">
              SVG Optimizer →
            </Link>
          </div>
          <p className="text-base text-gray-500 sm:text-lg">
            Get a base64 string and a URL-encoded data URI for the same SVG, side by side, with the byte size of
            each. Paste either into CSS or an &lt;img&gt; tag.
          </p>
          <SvgToBase64Tool />
          <SvgToBase64Article />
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
