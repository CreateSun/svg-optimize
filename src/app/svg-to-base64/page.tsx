import type { Metadata } from "next";
import { PageShell } from "../components/PageShell";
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
    <>
      <PageShell kind="tool" title="SVG to Base64 and Data URI" lede={<>Get a base64 string and a URL-encoded data URI for the same SVG, side by side, with the byte size of
            each. Paste either into CSS or an &lt;img&gt; tag.</>}>
        <div className="tool"><SvgToBase64Tool /></div>
        <div className="doc mx-auto max-w-3xl pt-10"><SvgToBase64Article /></div>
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
