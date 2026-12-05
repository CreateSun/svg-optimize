import type { Metadata } from "next";
import { HomePage } from "../components/home";
import {
  SvgoArticle,
  svgoFaqs,
} from "../components/SvgoArticle";

const title = "SVGO Online — What It Changes and How to Run It in a Browser";
const description =
  "SVGO online without installing anything: what the optimizer rewrites, where the browser version differs from the command line, and which plugins to leave off before you ship a file.";
const canonical = "https://svg-optimize.com/svgo";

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

export default function SvgoPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "SVGO Online",
        url: canonical,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Any",
        offers: {
          "@type": "Offer",
          price: 0,
          priceCurrency: "USD",
        },
      },
      {
        "@type": "Article",
        headline: "SVGO Online",
        description,
        mainEntityOfPage: canonical,
        datePublished: "2026-11-19",
        dateModified: "2026-12-05",
      },
      {
        "@type": "FAQPage",
        mainEntity: svgoFaqs.map(({ question, answer }) => ({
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
        heading="SVGO Online"
        lede="Run SVGO online without installing anything: drop SVG files below, choose which plugins run, compare each result before download. Files are processed in your browser and never uploaded."
        article={<SvgoArticle />}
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
