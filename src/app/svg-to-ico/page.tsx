import type { Metadata } from "next";
import { PageShell } from "../components/PageShell";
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
    <>
      <PageShell kind="tool" title="SVG to ICO Converter" lede={<>Turn one SVG into a multi-size .ico for favicons and Windows icons. Every size is
            drawn from the vector at its own resolution, so 16×16 stays sharp.</>}>
        <div className="tool"><SvgToIcoTool /></div>
        <div className="doc mx-auto max-w-3xl pt-10"><SvgToIcoArticle /></div>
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
