"use client";

import { useEffect } from "react";
import { resolveTelButtonLocation, trackContactClick } from "@/lib/analytics";

/**
 * Single document-level listener for tel: CTAs.
 * Mount once in the root layout — do not add per-link onClick handlers.
 */
export function SiteAnalytics() {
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
