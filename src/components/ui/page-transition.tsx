"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/ui/brand-logo";
import { siteConfig } from "@/data/site-config";
import { cn } from "@/lib/utils";
import styles from "./page-transition.module.css";

function isInternalNavigation(anchor: HTMLAnchorElement) {
  if (anchor.target && anchor.target !== "_self") return false;
  if (anchor.hasAttribute("download")) return false;
  if (anchor.dataset.noTransition !== undefined) return false;

  const href = anchor.getAttribute("href")?.trim();
  if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("javascript:")) {
    return false;
  }

  let url: URL;
  try {
    url = new URL(href, window.location.href);
  } catch {
    return false;
  }

  if (url.origin !== window.location.origin) return false;

  // Same document (including in-page hash jumps like #salon-apply) must not show the loader.
  const samePath = url.pathname === window.location.pathname && url.search === window.location.search;
  if (samePath) return false;

  // These open the in-page request modal instead of navigating.
  if (url.pathname === "/request" || url.pathname === "/consultation") return false;
  return true;
}

export function PageTransition() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const safetyTimer = useRef<number | null>(null);
  const lastPathRef = useRef(pathname);

  useEffect(() => {
    if (safetyTimer.current) {
      window.clearTimeout(safetyTimer.current);
      safetyTimer.current = null;
    }
    lastPathRef.current = pathname;
    const frame = window.requestAnimationFrame(() => setVisible(false));
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    function show() {
      setVisible(true);
      if (safetyTimer.current) window.clearTimeout(safetyTimer.current);
      safetyTimer.current = window.setTimeout(() => setVisible(false), 9000);
    }

    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (!isInternalNavigation(anchor)) return;
      show();
    }

    function onPopState() {
      // Ignore hash-only history changes on the same path.
      const nextPath = window.location.pathname;
      if (nextPath === lastPathRef.current) return;
      show();
    }

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
      if (safetyTimer.current) window.clearTimeout(safetyTimer.current);
    };
  }, []);

  if (pathname.startsWith("/admin")) return null;

  return (
    <div
      className={cn(styles.root, visible && styles.rootVisible)}
      aria-hidden={!visible}
      aria-busy={visible}
      role={visible ? "status" : undefined}
    >
      <div className={styles.veil} />
      <div className={styles.card}>
        <div className={styles.mark}>
          <span className={styles.markRing} aria-hidden="true" />
          <BrandMark inverse className="h-9 w-8" />
        </div>
        <p className={styles.brand}>{siteConfig.name}</p>
        <p className={styles.caption}>در حال بارگذاری…</p>
        <div className={styles.bar} aria-hidden="true"><i /></div>
      </div>
    </div>
  );
}
