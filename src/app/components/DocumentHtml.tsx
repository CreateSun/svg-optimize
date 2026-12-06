"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

export default function DocumentHtml({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const pathname = usePathname();
  const lang = pathname === "/zh" || pathname.startsWith("/zh/") ? "zh" : "en";

  return <html lang={lang} className={className}>{children}</html>;
}
