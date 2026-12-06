import type { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

/**
 * Shared frame for tool and article pages: sticky header, page title block,
 * content column, footer. `kind="tool"` gives the wider column the tools need.
 */
export function PageShell({
  title,
  lede,
  eyebrow,
  children,
  lang = "en",
  kind = "article",
}: {
  title: ReactNode;
  lede?: ReactNode;
  eyebrow?: ReactNode;
  children: ReactNode;
  lang?: "en" | "zh";
  kind?: "tool" | "article";
}) {
  const width = kind === "tool" ? "max-w-6xl" : "max-w-3xl";
  return (
    <>
      <SiteHeader />
      <main id="main" className="min-w-0">
        <div className={`mx-auto ${width} px-4 pb-6 pt-10 sm:px-6 sm:pt-14`}>
          {eyebrow && <p className="eyebrow pb-3">{eyebrow}</p>}
          <h1 className="text-balance text-3xl font-semibold tracking-[-0.025em] text-gray-900 sm:text-[2.6rem] sm:leading-[1.1]">
            {title}
          </h1>
          {lede && (
            <p className="mt-4 max-w-2xl text-pretty text-base leading-7 text-gray-500 sm:text-lg sm:leading-8">
              {lede}
            </p>
          )}
        </div>
        <div className={`mx-auto ${width} min-w-0 space-y-10 px-4 sm:px-6`}>{children}</div>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
