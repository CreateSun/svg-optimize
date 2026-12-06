import Link from "next/link";

export const svgToBase64Faqs: readonly { question: string; answer: string }[] = [
  {
    question: "Is base64 or URL encoding better for SVG data URIs?",
    answer:
      "URL encoding, in almost every case. In our test of 40 icons it was 24–27% smaller than base64 before compression and 24–42% smaller after gzip. Base64 only wins when the SVG is mostly non-ASCII text, such as a label written in Chinese, because each of those characters costs 9 bytes when percent-encoded and about 4 bytes in base64.",
  },
  {
    question: "Why is base64 SVG bigger than the original file?",
    answer:
      "Base64 turns every 3 bytes into 4 characters, so the output is always about 33% larger than the input, plus the 26-character data:image/svg+xml;base64, prefix. Across 20 Simple Icons the base64 data URIs were 35.3% larger than the SVG files; across 20 Lucide icons, 39.6% larger.",
  },
  {
    question: "Which characters have to be escaped in an SVG data URI?",
    answer:
      "At minimum % and #, because they mean something in a URL: # starts a fragment and truncates the image, and % starts an escape. For a URI that is valid by the spec you also escape < > \" { } | \\ ^ and the backtick, plus line breaks if the URI goes into a CSS string. Non-ASCII characters are percent-encoded as UTF-8. This tool escapes exactly that set and leaves everything else as it is.",
  },
  {
    question: "Do I need charset=utf-8 in an SVG data URI?",
    answer:
      "Not with this tool. Non-ASCII characters are percent-encoded as UTF-8 bytes, and the base64 output is encoded from UTF-8 bytes, so both decode correctly without a charset parameter. You would only need it if you pasted raw non-ASCII characters into the URI yourself.",
  },
  {
    question: "Why are the quotes changed from double to single?",
    answer:
      "So the data URI can sit inside url(\"…\") in CSS or src=\"…\" in HTML without escaping every attribute quote, which would cost 3 bytes each as %22. The swap is skipped when the SVG already contains single quotes, for example font-family=\"'Open Sans'\", because the quotes would no longer pair up. In that case double quotes are escaped instead.",
  },
  {
    question: "Can I use currentColor or CSS variables inside a data URI SVG?",
    answer:
      "No. An SVG used as a background image or an img source is rendered as an isolated document. It cannot see the page's text color, CSS variables, fonts or stylesheets, so currentColor falls back to black. To recolor an icon from CSS, use it as a mask-image with a background-color, or inline the SVG in the HTML.",
  },
  {
    question: "Is my SVG uploaded anywhere?",
    answer:
      "No. Both encodings are computed in your browser tab with JavaScript. If you tick the SVGO option, the optimizer also runs in the tab. The page still loads its analytics and ad scripts, but the SVG itself is never sent to a server.",
  },
  {
    question: "When should I not use a data URI at all?",
    answer:
      "When the same image is used on many pages, or when it is larger than a few kilobytes. A separate .svg file is cached once and shared; a data URI is downloaded again with every stylesheet or HTML page that contains it, and it delays rendering because it is part of the CSS that blocks the first paint.",
  },
];

const link = "text-blue-700 underline underline-offset-4";
const th = "border border-gray-200 bg-gray-50 px-2 py-1 text-left font-semibold";
const td = "border border-gray-200 px-2 py-1";

export function SvgToBase64Article() {
  return (
    <article className="w-full min-w-0 max-w-4xl space-y-8 break-words text-left text-base leading-7 text-gray-800">
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">How to convert SVG to base64 or a data URI</h2>
        <ol className="list-decimal space-y-2 pl-6">
          <li>Drop an SVG file into the box above, choose one from disk, or paste the SVG code into the text field.</li>
          <li>
            Both encodings appear side by side with their size, their gzipped size and a small preview rendered from
            the data URI itself. The smaller one is marked.
          </li>
          <li>
            Pick how you want the result: the bare data URI, a CSS <code>background-image</code> declaration, or an
            HTML <code>&lt;img&gt;</code> tag. Copy it.
          </li>
          <li>
            Tick <strong>Optimize with SVGO first</strong> if the SVG came from a design tool. Removing editor
            metadata and rounding coordinates shrinks both encodings before you paste them anywhere.
          </li>
        </ol>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">Base64 vs URL-encoded: what we measured</h2>
        <p>
          Most tutorials hand you a base64 string by default, and most converters only offer that. Because SVG is
          text, it does not need base64: the markup can go into the URI almost unchanged, with a handful of
          characters escaped. To see how much that matters, we encoded two sets of 20 real icons with the same code
          this page runs, then put each set into a stylesheet of 20 rules and compressed it the way a web server
          would.
        </p>
        <p>
          The sets were 20 brand logos from Simple Icons 14 (GitHub, Google, Docker, Linux, Rust and others: filled
          paths, long coordinate strings) and 20 interface icons from Lucide 0.460.0 (house, search, settings, mail
          and others: short stroked paths with repeated attributes). Measured on 2026-12-06.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] border-collapse text-sm">
            <thead>
              <tr>
                <th className={th}>Set (20 icons)</th>
                <th className={th}>SVG files</th>
                <th className={th}>Base64 URIs</th>
                <th className={th}>URL-encoded URIs</th>
                <th className={th}>URL vs base64</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className={td}>Simple Icons</td>
                <td className={td}>27,648 B</td>
                <td className={td}>37,420 B (+35.3%)</td>
                <td className={td}>28,428 B (+2.8%)</td>
                <td className={td}>−24.0%</td>
              </tr>
              <tr>
                <td className={td}>Lucide</td>
                <td className={td}>8,743 B</td>
                <td className={td}>12,204 B (+39.6%)</td>
                <td className={td}>8,947 B (+2.3%)</td>
                <td className={td}>−26.7%</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The base64 overhead is fixed by the encoding: 4 output characters for every 3 input bytes, plus a 26-character
          prefix. Lucide comes out worse than the theoretical 33% because its files are small, so the prefix weighs
          more. URL encoding adds less than 3% because it only touches <code>&lt;</code>, <code>&gt;</code>,{" "}
          <code>#</code> and a few other characters, and it saves bytes elsewhere by collapsing the line breaks and
          indentation that Lucide ships with.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">After gzip the gap gets wider</h2>
        <p>
          A data URI rarely travels alone. It sits inside a CSS or HTML file, and that file is compressed on the way
          to the browser. So the number that matters is the compressed size of the stylesheet, not the length of the
          string. We built one stylesheet per set and encoding and compressed each with gzip level 9 and Brotli
          quality 11.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] border-collapse text-sm">
            <thead>
              <tr>
                <th className={th}>Stylesheet with 20 icons</th>
                <th className={th}>Base64</th>
                <th className={th}>URL-encoded</th>
                <th className={th}>Difference</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className={td}>Simple Icons, gzip</td>
                <td className={td}>14,975 B</td>
                <td className={td}>11,378 B</td>
                <td className={td}>−24.0%</td>
              </tr>
              <tr>
                <td className={td}>Simple Icons, Brotli</td>
                <td className={td}>13,611 B</td>
                <td className={td}>10,035 B</td>
                <td className={td}>−26.3%</td>
              </tr>
              <tr>
                <td className={td}>Lucide, gzip</td>
                <td className={td}>2,578 B</td>
                <td className={td}>1,507 B</td>
                <td className={td}>−41.5%</td>
              </tr>
              <tr>
                <td className={td}>Lucide, Brotli</td>
                <td className={td}>2,403 B</td>
                <td className={td}>1,331 B</td>
                <td className={td}>−44.6%</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Compression works by finding repeated byte sequences. Twenty Lucide icons repeat the same{" "}
          <code>xmlns</code>, <code>stroke-width=&apos;2&apos;</code>, <code>stroke-linecap=&apos;round&apos;</code>{" "}
          and so on, and in URL-encoded form those repeats stay byte-for-byte identical, so gzip stores them once.
          Base64 encodes in 3-byte groups, so the same attribute produces a different string depending on where it
          starts, and most of the repetition is lost. Simple Icons are mostly unique path coordinates, which do not
          repeat in either encoding, so the gap stays near the uncompressed 24%.
        </p>
        <p>
          A common claim is that base64 &quot;compresses back down&quot; and the overhead does not matter after
          gzip. For these 40 icons it did not: the base64 stylesheet was still 3.6 KB larger for the brand logos and
          1.7 times the size for the interface icons.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">When base64 is the right choice</h2>
        <p>
          URL encoding is cheap for ASCII and expensive for everything else. A Chinese, Japanese or Korean character
          is 3 bytes in UTF-8 and becomes 9 characters when percent-encoded; in base64 the same 3 bytes become 4
          characters. We tested a 154-byte SVG whose only content is a 15-character Chinese text label: the
          URL-encoded URI was 279 bytes and the base64 one 234. Base64 was 16% smaller.
        </p>
        <p>
          Base64 is also the safer choice when you cannot control where the string ends up. It contains only
          letters, digits, <code>+</code>, <code>/</code> and <code>=</code>, so it survives unquoted CSS{" "}
          <code>url()</code>, JSON, YAML, email HTML and template engines that mangle quotes. Some older tools and
          libraries that accept a data URI also only parse the base64 form. If a URL-encoded URI works in the
          browser but breaks in your build pipeline, switch to base64 rather than debugging the escaping.
        </p>
        <p>
          The tool shows both sizes for your own file and marks the smaller one, so you do not have to guess which
          case you are in.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">What the URL encoder changes, and why</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong>Escapes <code>%</code> and <code>#</code>.</strong> These two break images in practice. A raw{" "}
            <code>#</code> (as in <code>fill=&quot;#2563eb&quot;</code>) starts a URL fragment, and everything after
            it is dropped, so the browser sees half an SVG and shows nothing.
          </li>
          <li>
            <strong>Escapes <code>&lt;</code> <code>&gt;</code> <code>&quot;</code> <code>{"{ }"}</code>{" "}
            <code>|</code> <code>\</code> <code>^</code> and the backtick.</strong> Browsers accept most of these
            raw, but they are not allowed in a URL by RFC 3986, and validators, minifiers and some CSS
            preprocessors reject or rewrite them.
          </li>
          <li>
            <strong>Swaps attribute quotes to single quotes</strong>, unless the SVG already contains a single
            quote. The result is meant to be wrapped in double quotes, so attribute values no longer have to be
            escaped.
          </li>
          <li>
            <strong>Collapses whitespace</strong> (optional, on by default): line breaks and tabs become spaces,
            runs of spaces become one, and whitespace between tags is removed. Turn it off if your SVG has{" "}
            <code>&lt;text&gt;</code> elements whose spacing between tags matters.
          </li>
          <li>
            <strong>Percent-encodes non-ASCII characters as UTF-8.</strong> This keeps the URI pure ASCII, so it
            does not depend on the encoding of the stylesheet it is pasted into.
          </li>
        </ul>
        <p>
          Nothing else is touched. In particular, the encoder does not optimize the drawing: it does not round
          numbers, merge paths or remove metadata. That is what the SVGO option is for.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">Optimize before you encode</h2>
        <p>
          Encoding multiplies whatever is in the file, including editor metadata, comments and over-precise
          coordinates. Running the same two sets through SVGO with this site&apos;s default settings first gave:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] border-collapse text-sm">
            <thead>
              <tr>
                <th className={th}>Set (20 icons)</th>
                <th className={th}>SVG after SVGO</th>
                <th className={th}>Base64 URIs</th>
                <th className={th}>URL-encoded URIs</th>
                <th className={th}>Gzipped CSS, base64 → URL</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className={td}>Simple Icons</td>
                <td className={td}>25,189 B (−8.9%)</td>
                <td className={td}>34,120 B</td>
                <td className={td}>25,969 B</td>
                <td className={td}>13,285 → 10,162 B</td>
              </tr>
              <tr>
                <td className={td}>Lucide</td>
                <td className={td}>7,076 B (−19.1%)</td>
                <td className={td}>9,976 B</td>
                <td className={td}>7,768 B</td>
                <td className={td}>2,304 → 1,367 B</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Icon sets like these are already lean, so SVGO saves 9–19%. Files exported from Figma, Illustrator or
          Inkscape usually carry much more overhead; see the{" "}
          <Link href="/svg-optimization" className={link}>
            SVG optimization measurements
          </Link>{" "}
          for numbers on design-tool exports. If you want to compare the optimizer settings one by one before
          encoding, use the{" "}
          <Link href="/" className={link}>
            SVG Optimize tool
          </Link>
          , which also gives a base64 and URL-encoded copy of every result.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">Using the data URI in CSS and HTML</h2>
        <pre className="overflow-x-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">{`.icon-home {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' …%3E…%3C/svg%3E");
  background-size: contain;
}

<img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0i…" width="24" height="24" alt="Home">`}</pre>
        <p>
          Always wrap the URL-encoded form in double quotes. It contains spaces, single quotes and parentheses,
          which end an unquoted <code>url()</code>. Give the element a size: an SVG without <code>width</code> and{" "}
          <code>height</code> attributes has no intrinsic size as a background image, and the{" "}
          <Link href="/svg-viewbox" className={link}>
            viewBox
          </Link>{" "}
          decides how it scales.
        </p>
        <p>
          To color an icon from CSS, a background image will not work, because the SVG cannot see the page&apos;s{" "}
          <code>currentColor</code>. Use the data URI as a mask instead:
        </p>
        <pre className="overflow-x-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">{`.icon {
  width: 24px;
  height: 24px;
  background-color: currentColor;
  mask: url("data:image/svg+xml,…") center / contain no-repeat;
}`}</pre>
        <p>
          Keep data URIs for small images that appear on one page or in one component: icons, bullets, checkbox
          marks, loading spinners. Anything over a few kilobytes, or used across the whole site, is better as a
          separate .svg file that the browser caches once. A data URI inside a stylesheet is downloaded with that
          stylesheet every time it changes, and it blocks rendering until the CSS has arrived.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">FAQ</h2>
        {svgToBase64Faqs.map(({ question, answer }) => (
          <div key={question} className="space-y-1">
            <h3 className="text-lg font-semibold text-gray-900">{question}</h3>
            <p>{answer}</p>
          </div>
        ))}
      </section>
    </article>
  );
}
