import { Metadata } from "next";
import { PageShell } from "../components/PageShell";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Your SVG files are processed in your browser and never uploaded. This page lists what the site does collect: anonymous usage statistics through pvuv.ai and advertising cookies from Google AdSense.",
  alternates: { canonical: "https://svg-optimize.com/privacy" },
};

// 写之前核对过代码和 pvuv 脚本（2026-12-07）。改动统计 / 广告 / 本地存储时同步改这里和 /zh/privacy。
const UPDATED = "December 7, 2026";

export default function Privacy() {
  return (
    <PageShell title="Privacy Policy" lang="en" lede={`Last updated: ${UPDATED}`}>
      <div className="doc space-y-10">
        <section className="space-y-3">
          <h2 className="text-2xl font-semibold tracking-tight text-gray-900">Summary</h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Your files stay on your device.</strong> Every tool on this site reads, optimizes and converts
              SVG files with JavaScript in your browser. File contents are never sent to our servers or to anyone
              else.
            </li>
            <li>
              <strong>We count visits and tool usage.</strong> An analytics service, pvuv.ai, records which pages are
              viewed and which tool buttons are used, with a random visitor ID. It does not receive your files.
            </li>
            <li>
              <strong>The site shows ads.</strong> Google AdSense may set cookies to show and measure ads.
            </li>
            <li>We do not ask for your name or email, and there are no accounts.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold tracking-tight text-gray-900">How your files are processed</h2>
          <p>
            When you drop, choose or paste an SVG, the file is read by your browser and processed on your computer.
            The optimized file, ZIP, ICO, PDF or data URI is generated in the same tab and downloaded or copied from
            there. We never see the file, its name or its contents.
          </p>
          <p>
            The page itself still loads scripts from our server and from the services below, so using the site does
            make network requests. None of them carry your files.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold tracking-tight text-gray-900">Usage statistics (pvuv.ai)</h2>
          <p>
            We use pvuv.ai to understand how many people visit and whether the tools work for them. It collects:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>pages viewed, the referring page, time on page and how far you scroll;</li>
            <li>
              tool events such as &ldquo;file added&rdquo;, &ldquo;optimization finished&rdquo;, &ldquo;setting
              changed&rdquo;, &ldquo;copied&rdquo; and &ldquo;downloaded&rdquo;, with counts and size savings, but
              never file names or contents;
            </li>
            <li>
              technical details such as browser type, screen size, language and time zone, plus script errors and
              page load times;
            </li>
            <li>
              a random visitor ID stored in a first-party cookie and in your browser&apos;s local storage, so repeat
              visits are counted once.
            </li>
          </ul>
          <p>
            Like any web server, pvuv.ai receives your IP address when the script sends data. We use these statistics
            only in aggregate, to decide what to fix and build next. We do not sell them.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold tracking-tight text-gray-900">Advertising (Google AdSense)</h2>
          <p>
            Pages on this site load Google AdSense. Google and its partners may use cookies and similar technologies
            to show ads, limit how often you see them and measure their performance, including ads based on your
            visits to this and other sites. You can turn off personalized ads at{" "}
            <a href="https://adssettings.google.com" target="_blank" rel="noopener" className="link">
              adssettings.google.com
            </a>{" "}
            and read how Google uses data at{" "}
            <a
              href="https://policies.google.com/technologies/partner-sites"
              target="_blank"
              rel="noopener"
              className="link"
            >
              policies.google.com/technologies/partner-sites
            </a>
            .
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold tracking-tight text-gray-900">Cookies and local storage</h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>pvuv.ai</strong>: a visitor ID cookie and the same ID in local storage, as described above.
            </li>
            <li>
              <strong>Google AdSense</strong>: advertising cookies set by Google.
            </li>
            <li>
              <strong>SVG Editor</strong>: the editor keeps a short list of your recent imports in your
              browser&apos;s local storage so you can reopen them. It never leaves your device.
            </li>
          </ul>
          <p>
            You can delete cookies and site data in your browser settings at any time, and block them for this site.
            The tools keep working without them.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold tracking-tight text-gray-900">Hosting</h2>
          <p>
            The site is served by Cloudflare. Like any host, Cloudflare processes request data such as your IP
            address to deliver pages and protect the site from abuse.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold tracking-tight text-gray-900">Changes to this policy</h2>
          <p>
            When we add or remove a service that handles visitor data, we update this page and the date at the top.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold tracking-tight text-gray-900">Contact</h2>
          <p>
            Questions about this policy:{" "}
            <a href="mailto:svgoptimizeoffice@gmail.com" className="link">
              svgoptimizeoffice@gmail.com
            </a>
            .
          </p>
        </section>
      </div>
    </PageShell>
  );
}
