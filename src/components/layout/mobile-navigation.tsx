"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { aboutNav, mainNav, servicesNav, siteConfig } from "@/data/site-config";
import { cn } from "@/lib/utils";

interface MobileNavigationProps {
  open: boolean;
  onClose: () => void;
  pathname: string;
}

const groupTitleClasses =
  "px-3 pt-5 pb-1 text-xs font-semibold uppercase tracking-wide text-secondary-foreground";

function linkClasses(active: boolean) {
  return cn(
    "block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
    active ? "bg-primary-soft text-primary" : "text-foreground hover:bg-muted",
  );
}

export function MobileNavigation({ open, onClose, pathname }: MobileNavigationProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button
        type="button"
        aria-label="بستن منو"
        className="absolute inset-0 h-full w-full bg-foreground/40 backdrop-blur-sm"
        onClick={onClose}
        tabIndex={-1}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="منوی اصلی"
        className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <Link href="/" className="flex flex-col leading-tight" onClick={onClose}>
            <span className="text-base font-extrabold text-primary">{siteConfig.name}</span>
            <span className="text-[11px] text-secondary-foreground">{siteConfig.tagline}</span>
          </Link>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="بستن منو"
            className="flex size-10 items-center justify-center rounded-lg text-secondary-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="ناوبری موبایل" className="flex-1 overflow-y-auto px-2 pb-6">
          <ul>
            <li>
              <Link href="/" className={cn("mt-3", linkClasses(pathname === "/"))} onClick={onClose}>
                خانه
              </Link>
            </li>
          </ul>

          <p className={groupTitleClasses}>خدمات</p>
          <ul>
            {servicesNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClasses(isActive(item.href))} onClick={onClose}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <p className={groupTitleClasses}>بخش‌های اصلی</p>
          <ul>
            {mainNav
              .filter((item) => item.href !== "/" && item.href !== "/services")
              .map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkClasses(isActive(item.href))} onClick={onClose}>
                    {item.label}
                  </Link>
                </li>
              ))}
          </ul>

          <p className={groupTitleClasses}>بیشتر بدانید</p>
          <ul>
            {[aboutNav[1], aboutNav[2]].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClasses(isActive(item.href))} onClick={onClose}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/search" className={linkClasses(isActive("/search"))} onClick={onClose}>
                جست‌وجو در سایت
              </Link>
            </li>
          </ul>

          <div className="mt-6 flex flex-col gap-3 px-3">
            <ButtonLink href="/request" onClick={onClose}>
              ثبت درخواست
            </ButtonLink>
            <ButtonLink href="/consultation" variant="secondary" onClick={onClose}>
              برای نیازم راهکار می‌خواهم
            </ButtonLink>
          </div>
        </nav>
      </div>
    </div>
  );
}
