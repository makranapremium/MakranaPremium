"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";

/** Header, footer, WhatsApp and analytics belong to the website, not to the admin panel. */
export default function SiteChrome({ children }: { children: ReactNode }) {
  return /^\/(admin|login)(\/|$)/.test(usePathname()) ? null : <>{children}</>;
}

/** Counts a page view. No cookies and no personal data. */
export function CountView() {
  const path = usePathname();
  useEffect(() => {
    if (!navigator.webdriver) navigator.sendBeacon?.("/api/track", path);
  }, [path]);
  return null;
}
