"use client";

import Link from "next/link";
import { useEffect, useRef, type ComponentType } from "react";
import {
  ArrowLeft,
  Building2,
  CircleHelp,
  Home,
  Images,
  LayoutGrid,
  MonitorSmartphone,
  Newspaper,
  Package,
  Palette,
  Phone,
  Printer,
  Radar,
  Route,
  Search,
  Users,
  Workflow,
  X,
} from "lucide-react";
import { usePrimaryPhone } from "@/components/layout/site-contact-context";
import { BrandLogo } from "@/components/ui/brand-logo";
import { ButtonLink } from "@/components/ui/button";
import { aboutNav, mainNav, servicesNav, siteConfig } from "@/data/site-config";
import { cn } from "@/lib/utils";
import styles from "./mobile-navigation.module.css";

interface MobileNavigationProps {
  open: boolean;
  onClose: () => void;
  pathname: string;
}

type NavIcon = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

const navIcons: Record<string, NavIcon> = {
  "/": Home,
  "/services": LayoutGrid,
  "/categories/design-brand": Palette,
  "/categories/print": Printer,
  "/categories/web-digital": MonitorSmartphone,
  "/categories/business-systems": Workflow,
  "/packages": Package,
  "/industries": Building2,
  "/portfolio": Images,
  "/businesses": Radar,
  "/about": Users,
  "/blog": Newspaper,
  "/contact": Phone,
  "/process": Route,
  "/faq": CircleHelp,
  "/search": Search,
};

function NavRow({
  href,
  label,
  active,
  onClose,
}: {
  href: string;
  label: string;
  active: boolean;
  onClose: () => void;
}) {
  const Icon = navIcons[href] ?? LayoutGrid;
  return (
    <li>
      <Link
        href={href}
        className={cn(styles.item, active && styles.itemActive)}
        aria-current={active ? "page" : undefined}
        onClick={onClose}
      >
        <span className={styles.icon} aria-hidden="true">
          <Icon className="size-[1.05rem]" />
        </span>
        <span className={styles.label}>{label}</span>
        <ArrowLeft className={cn(styles.chevron, "size-4")} aria-hidden="true" />
      </Link>
    </li>
  );
}

export function MobileNavigation({ open, onClose, pathname }: MobileNavigationProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const primaryPhone = usePrimaryPhone();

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
        "a[href], button:not([disabled])",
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

  const mainItems = mainNav.filter((item) => item.href !== "/" && item.href !== "/services");
  const moreItems = [aboutNav[1], aboutNav[2], { label: "جست‌وجو در سایت", href: "/search" }];

  return (
    <div className={cn(styles.overlay, "lg:hidden")} data-mobile-nav>
      <button
        type="button"
        aria-label="بستن منو"
        className={styles.backdrop}
        onClick={onClose}
        tabIndex={-1}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="منوی اصلی"
        className={styles.panel}
      >
        <div className={styles.top}>
          <Link href="/" className={styles.brand} onClick={onClose} aria-label={`${siteConfig.name}، صفحه اصلی`}>
            <BrandLogo inverse />
          </Link>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="بستن منو"
            className={styles.close}
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="ناوبری موبایل" className={styles.nav}>
          <ul className={styles.group}>
            <NavRow href="/" label="خانه" active={pathname === "/"} onClose={onClose} />
          </ul>

          <p className={styles.groupTitle}>خدمات</p>
          <ul className={styles.group}>
            {servicesNav.map((item) => (
              <NavRow
                key={item.href}
                href={item.href}
                label={item.label}
                active={isActive(item.href)}
                onClose={onClose}
              />
            ))}
          </ul>

          <p className={styles.groupTitle}>بخش‌های اصلی</p>
          <ul className={styles.group}>
            {mainItems.map((item) => (
              <NavRow
                key={item.href}
                href={item.href}
                label={item.label}
                active={isActive(item.href)}
                onClose={onClose}
              />
            ))}
          </ul>

          <p className={styles.groupTitle}>بیشتر بدانید</p>
          <ul className={styles.group}>
            {moreItems.map((item) => (
              <NavRow
                key={item.href}
                href={item.href}
                label={item.label}
                active={isActive(item.href)}
                onClose={onClose}
              />
            ))}
          </ul>
        </nav>

        <div className={styles.footer}>
          <ButtonLink href="/consultation" onClick={onClose} className="w-full rounded-xl">
            درخواست مشاوره
          </ButtonLink>
          <div className={styles.phoneRow}>
            {primaryPhone?.href ? (
              <a
                href={primaryPhone.href}
                data-ga-location="mobile_nav"
                className={styles.phoneLink}
                onClick={onClose}
              >
                <Phone className="size-4" aria-hidden="true" />
                تماس
              </a>
            ) : null}
            <ButtonLink
              href="/consultation"
              variant="secondary"
              onClick={onClose}
              className={cn("w-full rounded-xl text-sm", !primaryPhone?.href && "col-span-2")}
            >
              راهکار می‌خواهم
            </ButtonLink>
          </div>
        </div>
      </div>
    </div>
  );
}
