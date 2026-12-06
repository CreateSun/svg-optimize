import Link from "next/link";

export const svgToPdfFaqs: readonly { question: string; answer: string }[] = [
  {
    question: "Is the PDF really vector, or is the SVG turned into an image first?",
    answer:
      "Vector. The converter translates paths, fills, gradients and text into PDF drawing instructions. We opened the output files and found no embedded image objects in any of them, and zooming in stays sharp at any level. The only bitmaps would come from <image> elements that are already inside your SVG.",
  },
  {
    question: "Is my SVG uploaded to a server?",
    answer:
      "No. The SVG is parsed, converted and packed into the PDF inside your browser tab, using two JavaScript libraries that download the first time you add a file. The page itself still loads its analytics and ad scripts, but your file is never sent anywhere.",
  },
  {
    question: "Can I put several SVG files into one PDF?",
    answer:
      "Yes. Add as many files as you like; each becomes one page, in the order shown in the list. Use the arrows to reorder and the cross to remove. In our test, four SVGs merged into one 7,950-byte PDF, against 16,507 bytes for the four separate PDFs, because the fixed overhead of about 3 KB is paid once.",
  },
  {
    question: "Will the text in my SVG be selectable and searchable in the PDF?",
    answer:
      "Yes, when it uses Latin letters. Text stays text: we extracted every label from a chart with 14 text elements. It is drawn in the standard PDF fonts (Helvetica, Times, Courier), not in the font you designed with, because the converter does not embed font files. For other scripts such as Chinese, Japanese or Cyrillic, or for a typeface that must look exactly right, convert the text to outlines before exporting.",
  },
  {
    question: "Why is part of my drawing missing in the PDF?",
    answer:
      "Three things are dropped without any error: SVG filters (blur, drop shadow), gradients or patterns used as a stroke, and anything that relies on external fonts or stylesheets. The tool warns about the first two when it sees them in your file. Replace a filter with a pre-blurred shape or an exported bitmap, and give strokes a solid color, or use your browser's print to PDF dialog for that file.",
  },
  {
    question: "Which page size should I choose?",
    answer:
      "Choose “Same size as the SVG” when the PDF is an asset that will be placed into another document, so there is no blank border to crop. Choose A4 or US Letter when it will be printed or sent as a document. The SVG is centered on the page and scaled to fit inside the margins, or kept at its real size with the “Actual size” option.",
  },
  {
    question: "What does “actual size” mean for an SVG?",
    answer:
      "It follows the CSS convention of 96 pixels per inch, so a 400 px wide SVG becomes 300 pt (about 106 mm) wide on the page. SVGs written in physical units are honored: a drawing declared as 210mm by 297mm fills an A4 sheet exactly. An SVG with no size at all takes its size from the viewBox.",
  },
  {
    question: "How is this different from printing the SVG to PDF in the browser?",
    answer:
      "Printing embeds real fonts and supports filters, so it handles complicated artwork and non-Latin text. The cost is size: in our tests the same four drawings came out 3 to 12 times larger. This tool gives small files and an exact page layout, with the limits described above. Use whichever fits the file.",
  },
];

const link = "text-blue-700 underline underline-offset-4";

export function SvgToPdfArticle() {
  return (
    <article className="w-full min-w-0 max-w-4xl space-y-8 break-words text-left text-base leading-7 text-gray-800">
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">How to convert SVG to PDF</h2>
        <ol className="list-decimal space-y-2 pl-6">
          <li>Drop one or more SVG files into the box above, choose them from disk, or paste SVG code anywhere on the page.</li>
          <li>
            Pick the page. <strong>Same size as the SVG</strong> makes a page exactly as large as the drawing plus
            your margin. A4, Letter, A3, A5 and Legal center the drawing on a standard sheet.
          </li>
          <li>Set the margin and choose whether the drawing fits the page or keeps its real size.</li>
          <li>With several files, put them in order with the arrows. Each file is one page.</li>
          <li>Download the PDF, or open it in a new tab to check it first.</li>
        </ol>
        <p>
          Nothing is uploaded. The converter code is downloaded when you add your first file, and from then on the
          work happens in the tab.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">Why keep the SVG as vectors in a PDF</h2>
        <p>
          The shortcut most people take is to save the SVG as a PNG and place the PNG in a document. That fixes the
          resolution at the moment of export. A logo that looks fine on screen is soft on a poster, and a diagram
          with thin lines turns to mush when a reader zooms in. A PDF can hold the same lines, curves and gradients
          that the SVG holds, so the printer or the viewer draws them at whatever resolution it needs.
        </p>
        <p>
          There is a size argument too. We converted four drawings to PDF with this tool and, for comparison,
          rendered the same A4 page as a 300 dpi PNG, which is what you would get by embedding a bitmap that is sharp
          enough to print.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-2 pr-4">Drawing (A4 page)</th>
                <th className="py-2 pr-4">SVG</th>
                <th className="py-2 pr-4">PDF from this tool</th>
                <th className="py-2 pr-4">Browser print to PDF</th>
                <th className="py-2">300 dpi PNG of the page</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Starburst logo, gradient fills, 96 hairlines", "8,946 B", "5,455 B", "17,006 B", "725,621 B"],
                ["Bar chart with 14 text labels", "2,796 B", "3,915 B", "46,581 B", "126,951 B"],
                ["Wide banner, curves, no width or height", "379 B", "3,628 B", "11,128 B", "59,744 B"],
                ["Page drawn in millimetres", "342 B", "3,509 B", "11,841 B", "46,979 B"],
              ].map((row) => (
                <tr key={row[0]} className="border-b">
                  {row.map((cell, i) => (
                    <td key={i} className="py-2 pr-4">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The PDF is 13 to 133 times smaller than the print-quality bitmap. Two honest caveats. A tiny SVG does not
          get smaller by becoming a PDF: even a 132-byte square produced a 3,254-byte file, because a PDF carries a
          fixed structure of about 3 KB (the file header, the page tree and the list of standard fonts). And a bitmap
          is the right answer for a photograph, which an SVG cannot hold in the first place; see{" "}
          <Link href="/svg-vs-png" className={link}>
            SVG vs PNG
          </Link>{" "}
          for where each format fits.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">Merging several SVGs into one PDF</h2>
        <p>
          Each SVG is placed on its own page and the pages are written into a single file. The fixed overhead is
          paid once, so merging is cheaper than converting separately: four of the drawings above came to 7,950
          bytes together, against 16,507 bytes as four separate files. Pages can have different sizes. When the page
          size is automatic, a portrait drawing gets a portrait sheet and a wide one gets a landscape sheet, which is
          why the merged test file mixes both.
        </p>
        <p>
          Use this for a set of diagrams to send as one document, an icon sheet for a client, or the exported
          frames of a design. If the icons are heavy, run them through the{" "}
          <Link href="/" className={link}>
            SVG optimizer
          </Link>{" "}
          first: smaller path data means a smaller PDF as well.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">Page size, margins and scale</h2>
        <p>
          Page sizes are the standard ones in points (1/72 inch): A4 is 595.28 × 841.89, US Letter 612 × 792, A3
          841.89 × 1190.55, A5 419.53 × 595.28 and US Legal 612 × 1008. Margins are in millimetres.
        </p>
        <p>
          The scale option decides what happens inside the margins. <strong>Fit to the page</strong> scales the
          drawing up or down until it touches the margin on its longer side, which suits logos and diagrams.{" "}
          <strong>Actual size</strong> places it at 96 dpi, the same rule browsers use for CSS pixels, and only
          shrinks it when it would not fit. Sizes written in physical units are respected: the page in millimetres in
          the table above declares <code>210mm</code> by <code>297mm</code> and fills an A4 sheet at actual size
          without any scaling.
        </p>
        <p>
          If your SVG has no <code>width</code> and <code>height</code>, the size comes from its <code>viewBox</code>.
          That is also what makes the drawing scale rather than get cropped; the{" "}
          <Link href="/svg-viewbox" className={link}>
            viewBox explainer
          </Link>{" "}
          has the details.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">What does not convert: measured limits</h2>
        <p>
          The conversion is done by svg2pdf.js and jsPDF, both MIT licensed. In our tests they handled paths, shapes,
          solid and gradient fills, strokes, <code>viewBox</code> scaling, millimetre units and text in the standard
          fonts. For things they cannot draw they do not fail: they skip it, and the PDF still downloads. We tested
          the gaps so that you do not have to find them in a printout.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-2 pr-4">In the SVG</th>
                <th className="py-2 pr-4">This tool</th>
                <th className="py-2">Browser print to PDF</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Gradient fill", "Drawn correctly", "Drawn correctly"],
                ["Gradient used as a stroke", "Stroke is dropped, nothing drawn", "Drawn correctly"],
                ["feGaussianBlur filter", "Skipped: hard-edged circle", "Blur drawn"],
                ["Font that is not installed (Inter)", "Drawn in Helvetica", "Drawn in a fallback font"],
                ["Chinese text", "Garbled characters", "Correct, and selectable"],
                ["Latin text in Arial", "Selectable text", "Selectable text"],
              ].map((row) => (
                <tr key={row[0]} className="border-b">
                  {row.map((cell, i) => (
                    <td key={i} className="py-2 pr-4">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The price of those extras is size. The test file with a blur and Chinese text was 3,560 bytes from this
          tool and 89,349 bytes from browser print, because print embeds the font and draws the blur. The
          gradient-stroke test was 3,877 and 10,771 bytes. When the tool detects a gradient stroke, a filter or
          unsupported text in a file, it prints a warning under that file before you download.
        </p>
        <p>
          The practical rule: artwork exported from a design tool as icons, charts and logos with solid or gradient
          fills converts cleanly and stays small. Artwork that leans on filters, non-Latin text or web fonts is
          better outlined first or printed from the browser.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">What the page loads, and when</h2>
        <p>
          The converter is two libraries, jsPDF and svg2pdf.js, about 520 KB of JavaScript before compression
          (roughly 160 KB over the wire). They are not part of the page you land on: the first-load JavaScript of
          this page is about 590 KB, close to the other tools on this site, and the PDF code is fetched the first
          time you add a file. If you only came to read, you never download it. Nothing in the conversion calls a
          server.
        </p>
        <p>
          Need a different output? The{" "}
          <Link href="/svg-to-ico" className={link}>
            SVG to ICO converter
          </Link>{" "}
          packs an SVG into a multi-size favicon in the same way, and the{" "}
          <Link href="/svg-edit" className={link}>
            SVG editor
          </Link>{" "}
          is the place to fix a file whose colors or sizes are wrong before you export.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">Common problems when converting SVG to PDF</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong>The page is blank.</strong> The SVG may have no <code>viewBox</code> and a size in percent, or
            its paths contain <code>NaN</code> values that every renderer ignores. See the{" "}
            <Link href="/svg-nan-path" className={link}>
              NaN path check
            </Link>
            .
          </li>
          <li>
            <strong>Everything is black.</strong> Icon sets use <code>currentColor</code>, which has no color outside a
            web page. Set a real color in the file first.
          </li>
          <li>
            <strong>The drawing is tiny on A4.</strong> Switch the scaling to “Fit to the page”, or use a page size
            that matches the SVG.
          </li>
          <li>
            <strong>The text looks different.</strong> Only standard fonts are used. Convert the text to outlines to
            keep the exact typeface.
          </li>
          <li>
            <strong>Part of the artwork is missing.</strong> Check the warning under the file: filters and gradient
            strokes are skipped.
          </li>
        </ul>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">Frequently asked questions</h2>
        {svgToPdfFaqs.map(({ question, answer }) => (
          <div key={question} className="space-y-2">
            <h3 className="text-lg font-semibold text-gray-900">{question}</h3>
            <p>{answer}</p>
          </div>
        ))}
      </section>
    </article>
  );
}
