/**
 * Product analytics events, sent through pvuv.ai (already loaded in the root layout).
 *
 * pvuv exposes `window.pvuv("event", name, props)`. If the script is blocked or not
 * loaded yet, calls are dropped silently: analytics must never break a tool.
 *
 * Event names are stable identifiers used in the pvuv funnel
 * (upload → optimize_done → download / copy). Do not rename them casually.
 */
type Props = Record<string, string | number | boolean>;

type PvuvFn = (kind: "event", name: string, props?: Props) => void;

export function track(name: string, props?: Props) {
  if (typeof window === "undefined") return;
  try {
    const pvuv = (window as unknown as { pvuv?: PvuvFn }).pvuv;
    if (typeof pvuv === "function") pvuv("event", name, props);
  } catch {
    // ignore
  }
}

/** Page id for event props, e.g. "/svg-compressor" → "svg-compressor". */
export function pageId(pathname: string) {
  return pathname.replace(/^\/+|\/+$/g, "") || "home";
}
