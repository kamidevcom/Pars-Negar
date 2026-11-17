"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { resolveTelButtonLocation, trackContactClick, trackPageView } from "@/lib/analytics";

/**
 * Root analytics helpers:
 * - page_view on App Router client navigations (first load is covered by gtag config)
 * - contact_click on tel: CTAs via one document listener
 */
export function SiteAnalytics() {
  const pathname = usePathname();
  const isFirstPath = useRef(true);

  useEffect(() => {
    if (isFirstPath.current) {
      isFirstPath.current = false;
      return;
    }
    if (pathname.startsWith("/admin")) return;

    trackPageView({
      pagePath: `${pathname}${window.location.search}`,
    });
  }, [pathname]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a[href^='tel:']");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (window.location.pathname.startsWith("/admin")) return;

      trackContactClick({
        buttonLocation: resolveTelButtonLocation(anchor),
        contactMethod: "phone",
      });
    }

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
