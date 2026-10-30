"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { ChevronDown, Menu, Phone, Search } from "lucide-react";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { BrandLogo } from "@/components/ui/brand-logo";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { aboutNav, contactConfig, mainNav, servicesNav, siteConfig } from "@/data/site-config";
import { cn } from "@/lib/utils";

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function isGroupActive(pathname: string, hrefs: string[]): boolean {
  return hrefs.some((href) => isRouteActive(pathname, href));
}

function navLinkClasses(active: boolean) {
  return cn(
    "rounded-xl whitespace-nowrap px-3 py-2 text-sm font-semibold transition-[color,background,box-shadow]",
    active ? "bg-primary-soft text-primary shadow-[inset_0_0_0_1px_#dbeafe]" : "text-slate-700 hover:bg-slate-50 hover:text-primary",
  );
}

interface NavDropdownProps {
  label: string;
  items: { label: string; href: string; description?: string }[];
  active: boolean;
  menuLabel: string;
}

function NavDropdown({ label, items, active, menuLabel }: NavDropdownProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  return (
    <div
      ref={wrapperRef}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpen(false);
          wrapperRef.current?.querySelector("button")?.focus();
        }
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((value) => !value)}
        className={cn(navLinkClasses(active), "inline-flex items-center gap-1")}
      >
        {label}
        <ChevronDown
          className={cn("size-3.5 transition-transform", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>
      {open ? (
        <div className="absolute top-full right-0 z-50 w-72 pt-2">
          <ul
            aria-label={menuLabel}
            className="overflow-hidden rounded-xl border border-border bg-white py-2 shadow-card-hover"
          >
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "block px-4 py-2.5 text-sm transition-colors",
                    isRouteActive(pathname, item.href)
                      ? "bg-primary-soft font-semibold text-primary"
                      : "text-foreground hover:bg-muted",
                  )}
                >
                  {item.label}
                  {item.description ? (
                    <span className="mt-0.5 block text-xs text-secondary-foreground">
                      {item.description}
                    </span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const serviceHrefs = servicesNav.map((item) => item.href);
  const aboutHrefs = aboutNav.map((item) => item.href);

  const topLevelNav = mainNav.filter(
    (item) => !["/", "/services", "/about"].includes(item.href),
  );
  const primaryPhone = contactConfig.channels.find((channel) => channel.href?.startsWith("tel:"));

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-blue-100/80 bg-white/90 shadow-[0_8px_28px_-24px_rgba(15,40,88,.5)] backdrop-blur-xl">
      <Container size="wide" className="flex h-16 items-center justify-between gap-3">
        <Link
          href="/"
          className="flex flex-col leading-tight"
          aria-label={`${siteConfig.name}، صفحه اصلی`}
        >
          <BrandLogo compact />
        </Link>

        <nav aria-label="ناوبری اصلی" className="hidden lg:block">
          <ul className="flex items-center gap-0.5">
            <li>
              <Link href="/" className={navLinkClasses(pathname === "/")}>
                خانه
              </Link>
            </li>
            <li>
              <NavDropdown
                label="خدمات"
                items={servicesNav}
                active={isGroupActive(pathname, serviceHrefs)}
                menuLabel="فهرست خدمات"
              />
            </li>
            {topLevelNav.slice(0, 3).map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={navLinkClasses(isRouteActive(pathname, item.href))}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <NavDropdown
                label="درباره ما"
                items={aboutNav}
                active={isGroupActive(pathname, aboutHrefs)}
                menuLabel="درباره پارس نگار"
              />
            </li>
            {topLevelNav.slice(3).map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={navLinkClasses(isRouteActive(pathname, item.href))}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/search"
            aria-label="جست‌وجو در سایت"
            className="flex size-10 items-center justify-center rounded-lg text-secondary-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Search className="size-5" aria-hidden="true" />
          </Link>
          {primaryPhone?.href ? (
            <a
              href={primaryPhone.href}
              aria-label={`تماس با پارس نگار: ${primaryPhone.value}`}
              className="hidden h-10 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft sm:inline-flex sm:px-3"
            >
              <Phone className="size-4" aria-hidden="true" />
              <bdi>{primaryPhone.value}</bdi>
            </a>
          ) : null}
          <div className="hidden sm:block">
            <ButtonLink href="/request" size="sm">
              ثبت درخواست
            </ButtonLink>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="باز کردن منو"
            aria-expanded={mobileOpen}
            className="flex size-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted lg:hidden"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </Container>
      </header>
      <MobileNavigation
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        pathname={pathname}
      />
    </>
  );
}
