import Link from "next/link";

export const compressorFaqs: readonly {
  question: string;
  answer: string;
}[] = [
  {
    question: "Can I compress a folder of SVGs at once?",
    answer:
      "Select the SVG files inside the folder, or drop several files together. The interface accepts multiple files but does not provide a folder picker or recursively scan subfolders. They share one set of switches. Download each result on its own, or use “Download all as .zip” to get every result in one archive. Use smaller groups if browser memory becomes a constraint.",
  },
  {
    question: "Does the svg compressor upload my files?",
    answer:
      "No. Selected files are read on your device, and pasted markup is processed in the browser too. Copying and downloading use the locally generated result. The website still requests its own resources and runs analytics and advertising scripts; local file processing does not mean the entire website makes no network requests.",
  },
  {
    question: "Will the compressed SVG look the same?",
    answer:
      "It may, but identical appearance is not guaranteed. Rounding, path rewrites, and removals can change details, while ID or style changes can affect the surrounding page. Inspect every preview, then test the downloaded file at its intended dimensions and in its actual context. Keep the original for comparison.",
  },
  {
    question: "Why is this not the same as running SVGO in a terminal?",
    answer:
      "The browser provides a bundled engine and checkbox controls. A terminal workflow uses the SVGO version you install, with configuration and commands you maintain. Versions and settings can differ, so neither matching bytes nor matching size is assured. The CLI is useful when the same process must run in scripts or CI.",
  },
  {
    question: "Which setting should I leave off?",
    answer:
      "Leave Remove viewBox off when you need the SVG to scale with its coordinate box intact. Also keep optional removals off unless you know the content is unnecessary. For assets with referenced IDs or accessibility text, leave cleanupIDs, removeTitle, and removeDesc off, which is how they start. Turn them on only for standalone decorative files.",
  },
  {
    question: "How do I clean up an SVG file?",
    answer:
      "Drop the file here and leave the default switches on. Cleanup removes comments, editor metadata, unused definitions, empty containers, and redundant attributes, so the drawing is left without the extra markup an editor added. There is no separate clean-up mode and no clean-up-only tool on this page: the same switches that clean up also rewrite styles, numbers, and paths. Turn off path and style options if you only want the unused markup gone. ID cleanup, title and description removal already start off.",
  },
  {
    question: "Can this tool simplify an SVG path?",
    answer:
      "Yes. Path data simplification, path merging, and group collapsing start enabled, so coordinates and repeated structure are rewritten into a shorter form. How much a path changes depends on its source, and there is no slider for the strength. This is not an image tracer: it does not turn a PNG or a photo into vector shapes, and embedded raster images are not recompressed.",
  },
];

export function CompressorArticle() {
  return (
    <article className="w-full min-w-0 max-w-4xl space-y-8 break-words text-left text-base leading-7 text-gray-800">
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">
          Compress more than one file
        </h2>
        <p>
          Use this svg compressor to work through a collection of icons or
          illustrations together. Select several SVG files in the file chooser,
          or drop them onto the upload area. Every file uses the current checkbox
          settings. Changing a switch updates the files in the session, so review
          the whole collection after an adjustment, especially when the drawings
          came from different sources.
        </p>
        <p>
          Each result has its own preview, size comparison, copy controls, and
          download button. Once two or more results are on the page, a
          &quot;Download all as .zip&quot; button above the table packs every
          optimized file into one archive. The archive is built in your browser
          and never leaves the device. In a test with 20 Simple Icons logos
          (2026-12-03, simple-icons 14), the originals added up to 32,580 bytes,
          the optimized files to 28,944 bytes, and the resulting zip was 16,216
          bytes. Two files that share a name are saved as <code>name.svg</code>{" "}
          and <code>name (2).svg</code> so neither overwrites the other. There is
          no job queue and the interface imposes no file-size cap, but browser
          memory is the practical limit. Start with a manageable selection and
          use fewer files if the page becomes slow.
        </p>
        <p>
          Paste accepts one SVG markup string at a time. It is useful for a single
          snippet, while selecting or dropping files is the route for a batch.
          Keep your source files so you can revisit a result later.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">
          How this differs from the SVGO command line
        </h2>
        <p>
          The browser workflow centers on checkboxes and a live preview. You can
          copy each result as SVG markup, Base64, or a CSS data-URI, or download
          its SVG file. For a data URI, URL encoding is usually smaller than
          Base64; the{" "}
          <Link href="/svg-to-base64" className="text-blue-700 underline underline-offset-4">
            SVG to data URI page
          </Link>{" "}
          measures both for your file. This page installs nothing. A browser session suits a
          batch you want to inspect visually while deciding which transformations
          to keep.
        </p>
        <p>
          The SVGO command-line tool runs in a terminal. A config file records
          your chosen transformations, and scripts or CI can apply them as part
          of a repeatable build. That workflow is useful for maintained asset
          directories and automated checks. It requires managing the tool and its
          configuration in your own environment.
        </p>
        <p>
          This svg compressor does not promise the same SVGO version or identical
          output bytes as a terminal installation. Compare settings and results
          before moving a workflow between them. For the related optimizer and
          its general usage guide, visit{" "}
          <Link href="/" className="text-blue-700 underline underline-offset-4">
            SVG Optimize
          </Link>
          .
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">
          Which switches change the file the most
        </h2>
        <p>
          The biggest opportunity depends on what fills the source file. For an
          editor export, removing comments, metadata, and editor namespaces may
          matter most. Unused defs and empty containers can also add overhead.
          Those cleanup options start on. They mostly address extra markup,
          whereas a drawing dominated by coordinates may benefit more from path
          processing.
        </p>
        <p>
          Style minification, shorter colors, numeric cleanup, path data
          simplification, merged paths, and collapsed groups are also on by
          default. These switches seek more compact representations of the
          drawing. Their relative effect varies: a file with repetitive styling
          differs from one containing long paths. Use the per-file size readout
          to compare adjustments without expecting a particular reduction.
        </p>
        <p>
          Some switches change more than size. cleanupIDs can break CSS or
          script references, removeTitle and removeDesc can remove
          accessibility text, and converting shapes to paths changes how you
          later edit or select elements. All four start off, so the default
          result keeps IDs, titles, descriptions and basic shapes; turn them on
          when you know the file does not need them. Styles can also be converted
          to attributes, which is on by default. Check these choices against the way the asset is embedded,
          styled, and used.
        </p>
        <p>
          Other removals stay off unless you enable them. Keeping Remove viewBox
          off preserves the scale box; keeping Remove dimensions off retains
          width and height. Removing the root xmlns, embedded raster images,
          style elements, or script elements is also off by default. Deleting
          such content can remove functionality or visible artwork, so a smaller
          result alone is not a reason to enable those switches.
        </p>
        <p>
          Path numbers are rounded to 3 decimal places. That precision is fixed,
          with no slider to adjust it. Reset turns every plugin off; it does not
          restore the defaults. If you use Reset to compare settings, you must
          select the transformations you want again. Keep the original separately
          rather than treating Reset as a way to recover its exact contents.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">
          How to clean up and simplify an SVG file
        </h2>
        <p>
          Cleaning up an SVG means removing what an editor left behind: comments,
          metadata, editor namespaces, unused definitions, empty containers, and
          attributes that add bytes without changing the picture. Use the file
          chooser or the drop area, leave the removal switches at their defaults,
          and compare the preview with the original. Nothing is installed and no
          source file is overwritten, so you can keep the export and clean up a
          copy.
        </p>
        <p>
          Simplifying is a different kind of change. Path data is rewritten into a
          shorter form, coordinates are rounded to three decimal places, repeated
          structure is merged, and groups are collapsed. These switches also start
          enabled. That means one pass both cleans up the file and simplifies its
          geometry, which is convenient for an icon set but makes the two effects
          hard to separate. If you only want the unused markup gone, turn the path,
          style, and ID options off and leave the removal options on.
        </p>
        <p>
          There is no strength slider and no separate clean-up button. Every switch
          is a yes-or-no plugin, and changing one recomputes the output from the
          file held in the session. If a simplified path loses a fine detail,
          turning path simplification off restores the geometry from that session
          copy; it is not an undo history, so re-select the switches you still want
          rather than relying on Reset. For a file whose result comes back blank,
          the{" "}
          <Link
            href="/svg-nan-path"
            className="text-blue-700 underline underline-offset-4"
          >
            NaN in path data
          </Link>{" "}
          page explains the one failure this tool will not warn you about.
        </p>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">
          Frequently asked questions
        </h2>
        {compressorFaqs.map(({ question, answer }) => (
          <div key={question} className="space-y-2">
            <h3 className="text-lg font-semibold text-gray-900">{question}</h3>
            <p>{answer}</p>
          </div>
        ))}
      </section>
    </article>
  );
}
