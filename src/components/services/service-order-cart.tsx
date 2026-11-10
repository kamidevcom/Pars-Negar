"use client";

import { Suspense, createContext, useContext, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, X, Plus, Check, Trash2, ChevronDown, ChevronUp, Sparkles, Package as PackageIcon } from "lucide-react";
import { buildCartQuote } from "@/lib/cart-pricing";
import { isOnlineCheckoutEnabled } from "@/lib/checkout-flags";
import type { Service, Package } from "@/lib/types";
import { formatPersianNumber } from "@/lib/format";
import styles from "./service-order-cart.module.css";

type ServiceItem = Pick<Service, "id" | "slug" | "title" | "categorySlug" | "priceAmount" | "priceType">;
type PackageItem = Pick<Package, "id" | "slug" | "title" | "includes">;
type CartItem = (ServiceItem & { kind: "service" }) | (PackageItem & { kind: "package" });
type CartContextValue = {
  items: CartItem[];
  add: (item: ServiceItem) => void;
  addPackage: (item: PackageItem) => void;
  remove: (kind: CartItem["kind"], slug: string) => void;
  clear: () => void;
};
const CartContext = createContext<CartContextValue | null>(null);
export function useServiceCart() {
  return useContext(CartContext);
}

export function ServiceOrderCart({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [collapsed, setCollapsed] = useState(false);
  const [closing, setClosing] = useState(false);
  const clearCart = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setItems([]);
      return;
    }
    setClosing(true);
  };
  const value = useMemo<CartContextValue>(() => ({
    items,
    add: (item) => { setClosing(false); setItems((current) => current.some((entry) => entry.kind === "service" && entry.slug === item.slug) ? current : [...current, { ...item, kind: "service" }]); },
    addPackage: (item) => { setClosing(false); setItems((current) => current.some((entry) => entry.kind === "package" && entry.slug === item.slug) ? current : [...current, { ...item, kind: "package" }]); },
    remove: (kind, slug) => setItems((current) => current.filter((entry) => !(entry.kind === kind && entry.slug === slug))),
    clear: clearCart,
  }), [items]);

  return (
    <CartContext.Provider value={value}>
      {children}
      <Suspense fallback={null}>
        <FloatingCartPanel
          items={items}
          collapsed={collapsed}
          closing={closing}
          setCollapsed={setCollapsed}
          setClosing={setClosing}
          setItems={setItems}
          clearCart={clearCart}
          remove={(kind, slug) => value.remove(kind, slug)}
        />
      </Suspense>
    </CartContext.Provider>
  );
}

function FloatingCartPanel({
  items,
  collapsed,
  closing,
  setCollapsed,
  setClosing,
  setItems,
  clearCart,
  remove,
}: {
  items: CartItem[];
  collapsed: boolean;
  closing: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  setClosing: React.Dispatch<React.SetStateAction<boolean>>;
  setItems: React.Dispatch<React.SetStateAction<CartItem[]>>;
  clearCart: () => void;
  remove: (kind: CartItem["kind"], slug: string) => void;
}) {
  const pathname = usePathname();
  const removeItem = (kind: CartItem["kind"], slug: string) => {
    if (items.length === 1) clearCart();
    else remove(kind, slug);
  };
  const services = items.filter((item) => item.kind === "service");
  const packages = items.filter((item) => item.kind === "package");
  const quote = buildCartQuote(services);
  const discountedDesignSlugs = new Set(quote.discountedDesignSlugs);
  const payableTotal = quote.payableTotal;
  const payableServiceSlugs = quote.lines.map((line) => line.slug);
  const allServiceSlugs = [...new Set(items.flatMap((item) => item.kind === "service" ? [item.slug] : item.includes.flatMap((entry) => entry.serviceSlug ? [entry.serviceSlug] : [])))];
  const requestParams = new URLSearchParams();
  const checkoutParams = new URLSearchParams();
  const industry = pathname.match(/^\/industries\/([^/]+)/)?.[1];
  if (industry) requestParams.set("industry", industry);
  if (allServiceSlugs.length) requestParams.set("services", allServiceSlugs.join(","));
  if (packages.length) requestParams.set("packages", packages.map((item) => item.slug).join(","));
  if (payableServiceSlugs.length) checkoutParams.set("services", payableServiceSlugs.join(","));
  if (packages.length) checkoutParams.set("packages", packages.map((item) => item.slug).join(","));

  const hideFloatingCart = pathname.startsWith("/checkout") || pathname.startsWith("/test/pay") || pathname.startsWith("/test/checkout");
  if (items.length === 0 || hideFloatingCart) return null;

  return (
    <aside
      className={`${styles.panel} ${closing ? styles.panelClosing : ""}`}
      aria-label="سبد خدمات انتخاب‌شده"
      aria-live="polite"
      onAnimationEnd={(event) => {
        if (closing && event.target === event.currentTarget) {
          setItems([]);
          setClosing(false);
          setCollapsed(false);
        }
      }}
    >
      <div className={styles.heading}><span className={styles.icon}><ShoppingBag size={18}/></span><div><strong>سبد خدمات</strong><small>{formatPersianNumber(services.length)} خدمت و {formatPersianNumber(packages.length)} بسته انتخاب‌شده</small></div><button type="button" className={styles.toggle} onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "باز کردن سبد خرید" : "بستن سبد خرید"} aria-expanded={!collapsed}>{collapsed ? <ChevronDown size={19}/> : <ChevronUp size={19}/>}</button></div>
      {!collapsed && <div className={styles.body}>
        {items.length > 0 ? <>
        <ul className={styles.items}>{items.map((item) => {
          const discounted = item.kind === "service" && discountedDesignSlugs.has(item.slug);
          return <li key={`${item.kind}:${item.slug}`} className={`${styles.item} ${discounted ? styles.discountedItem : ""}`}>
            <span className={styles.itemMark}>{item.kind === "package" ? <PackageIcon size={16}/> : <Check size={14}/>}</span>
            <div className={styles.itemText}>
              {item.kind === "package" ? `بستهٔ ${item.title}` : item.title}
              {item.kind === "package" ? <>
                <small>قیمت بسته پس از بررسی اعلام می‌شود</small>
                <ul className={styles.packageIncludes}>{item.includes.map((entry, index) => <li key={`${entry.serviceSlug ?? "item"}:${index}`}>{entry.title}</li>)}</ul>
              </> : <small>{item.priceAmount ? <>
                {item.priceType === "from" ? "شروع از " : ""}
                {discounted ? <>
                  <del className={styles.originalPrice}>{formatPersianNumber(item.priceAmount)} تومان</del>
                  <strong className={styles.discountPrice}>{formatPersianNumber(Math.ceil(item.priceAmount / 2))} تومان</strong>
                  <span className={styles.discountBadge}><Sparkles size={12}/> ۵۰٪ تخفیف با سفارش چاپ</span>
                </> : `${formatPersianNumber(item.priceAmount)} تومان`}
              </> : "استعلام قیمت"}</small>}
            </div>
            <button type="button" onClick={() => removeItem(item.kind, item.slug)} aria-label={`حذف ${item.kind === "package" ? "بستهٔ " : ""}${item.title}`} className={styles.remove}><X size={16}/></button>
          </li>;
        })}</ul>
        <div className={styles.total}><span>جمع قیمت‌ها پس از تخفیف</span><strong key={payableTotal}>{formatPersianNumber(payableTotal)} تومان</strong></div>
        {(packages.length > 0 || services.some((item) => !item.priceAmount || item.priceType === "quote")) && <p className={styles.note}>هزینه بسته‌ها و خدمات استعلامی در جمع بالا نیست و پس از بررسی اعلام می‌شود.</p>}
        {isOnlineCheckoutEnabled() && payableTotal > 0 ? (
          <Link href={`/checkout?${checkoutParams}`} className={styles.continue}>ادامه خرید و پرداخت</Link>
        ) : null}
        <Link
          href={`/request?${requestParams}`}
          className={isOnlineCheckoutEnabled() && payableTotal > 0 ? styles.requestLink : styles.continue}
        >
          {isOnlineCheckoutEnabled() && payableTotal > 0 ? "ثبت درخواست بدون پرداخت" : "ادامه ثبت درخواست"}
        </Link>
        <button type="button" className={styles.clear} onClick={clearCart} disabled={closing}><Trash2 size={14}/> خالی کردن سبد</button>
        </> : <p className={styles.empty}>سبد شما خالی است. خدمت یا بستهٔ موردنظر را به سبد اضافه کنید.</p>}
      </div>}
    </aside>
  );
}

export function AddServiceButton({
  service,
  showLabel = false,
  fullWidth = false,
  className = "",
}: {
  service: ServiceItem;
  showLabel?: boolean;
  fullWidth?: boolean;
  className?: string;
}) {
  const cart = useContext(CartContext);
  if (!cart) return null;
  const added = cart.items.some((item) => item.kind === "service" && item.slug === service.slug);
  return (
    <button
      type="button"
      onClick={() => cart.add(service)}
      disabled={added}
      aria-label={added ? `${service.title} به سبد اضافه شده` : `افزودن ${service.title} به سبد`}
      title={added ? "اضافه شد" : "افزودن به سبد"}
      className={`${styles.addButton} ${showLabel ? styles.addButtonLabeled : ""} ${fullWidth ? styles.addButtonBlock : ""} ${className}`.trim()}
    >
      {added ? <Check size={19} /> : <Plus size={20} />}
      {showLabel ? <span>{added ? "به سبد اضافه شد" : "افزودن به سبد خرید"}</span> : null}
    </button>
  );
}

export function AddPackageButton({ pkg, showLabel = false }: { pkg: PackageItem; showLabel?: boolean }) {
  const cart = useContext(CartContext);
  if (!cart) return null;
  const added = cart.items.some((item) => item.kind === "package" && item.slug === pkg.slug);
  return <button type="button" onClick={() => cart.addPackage(pkg)} disabled={added} aria-label={added ? `بستهٔ ${pkg.title} به سبد اضافه شده` : `افزودن بستهٔ ${pkg.title} به سبد`} title={added ? "اضافه شد" : "افزودن بسته به سبد"} className={`${styles.addButton} ${showLabel ? styles.addButtonLabeled : ""}`}>{added ? <Check size={19}/> : <Plus size={20}/>} {showLabel ? <span>{added ? "به سبد اضافه شد" : "افزودن به سبد خرید"}</span> : null}</button>;
}
