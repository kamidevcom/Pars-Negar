"use client";

import { createContext, useContext, useMemo, useState } from "react";
import Link from "next/link";
import { ShoppingBag, X, Plus, Check, Trash2, ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import type { Service } from "@/lib/types";
import { formatPersianNumber } from "@/lib/format";
import styles from "./service-order-cart.module.css";

type CartItem = Pick<Service, "id" | "slug" | "title" | "priceAmount" | "priceType">;
type CartContextValue = { items: CartItem[]; add: (item: CartItem) => void; remove: (slug: string) => void };
const CartContext = createContext<CartContextValue | null>(null);
const freeDesignForPrint: Record<string, string> = {
  "business-card-print": "business-card-design",
  "flyer-brochure-print": "brochure-catalog-design",
  "poster-banner-print": "banner-design",
  "label-print": "flyer-poster-design",
  "packaging-promotional-print": "brochure-catalog-design",
  "custom-print": "flyer-poster-design",
};

export function ServiceOrderCart({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [collapsed, setCollapsed] = useState(false);
  const value = useMemo<CartContextValue>(() => ({
    items,
    add: (item) => setItems((current) => current.some((entry) => entry.slug === item.slug) ? current : [...current, item]),
    remove: (slug) => setItems((current) => current.filter((entry) => entry.slug !== slug)),
  }), [items]);
  const subtotal = items.reduce((sum, item) => sum + (item.priceAmount ?? 0), 0);
  const selectedSlugs = new Set(items.map((item) => item.slug));
  const freeDesignSlugs = new Set(items
    .filter((item) => freeDesignForPrint[item.slug])
    .map((item) => freeDesignForPrint[item.slug])
    .filter((slug) => selectedSlugs.has(slug)));
  const payableTotal = items.reduce((sum, item) => sum + (freeDesignSlugs.has(item.slug) ? 0 : item.priceAmount ?? 0), 0);

  return <CartContext.Provider value={value}>
    {children}
    {items.length > 0 && <aside className={styles.panel} aria-label="سبد خدمات انتخاب‌شده" aria-live="polite">
      <div className={styles.heading}><span className={styles.icon}><ShoppingBag size={18}/></span><div><strong>سبد خدمات</strong><small>{formatPersianNumber(items.length)} خدمت انتخاب‌شده</small></div><button className={styles.toggle} onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "باز کردن سبد خرید" : "بستن سبد خرید"} aria-expanded={!collapsed}>{collapsed ? <ChevronDown size={19}/> : <ChevronUp size={19}/>}</button></div>
      {!collapsed && <div className={styles.body}>
      <ul className={styles.items}>{items.map((item) => { const free = freeDesignSlugs.has(item.slug); return <li key={item.slug} className={`${styles.item} ${free ? styles.freeItem : ""}`}><span className={styles.itemMark}><Check size={14}/></span><span className={styles.itemText}>{item.title}<small>{free ? <span className={styles.freeBadge}><Sparkles size={12}/> طراحی رایگان با سفارش چاپ</span> : item.priceAmount ? `${item.priceType === "from" ? "شروع از " : ""}${formatPersianNumber(item.priceAmount)} تومان` : "استعلام قیمت"}</small></span><button onClick={() => value.remove(item.slug)} aria-label={`حذف ${item.title}`} className={styles.remove}><X size={16}/></button></li>; })}</ul>
      <div className={styles.total}><span>جمع قیمت‌های مشخص</span><strong key={payableTotal}>{formatPersianNumber(payableTotal)} تومان</strong></div>
      {items.some((item) => !item.priceAmount || item.priceType === "quote") && <p className={styles.note}>هزینه خدمات استعلامی پس از بررسی اعلام می‌شود.</p>}
      {items.length > 0 && <Link href={`/request?services=${items.map((i) => i.slug).join(",")}`} className={styles.continue}>ادامه ثبت درخواست</Link>}
      {items.length > 0 && <button className={styles.clear} onClick={() => setItems([])}><Trash2 size={14}/> خالی کردن سبد</button>}
      </div>}
    </aside>}
  </CartContext.Provider>;
}

export function AddServiceButton({ service }: { service: CartItem }) {
  const cart = useContext(CartContext);
  if (!cart) return null;
  const added = cart.items.some((item) => item.slug === service.slug);
  return <button type="button" onClick={() => cart.add(service)} disabled={added} aria-label={added ? `${service.title} به سبد اضافه شده` : `افزودن ${service.title} به سبد`} title={added ? "اضافه شد" : "افزودن به سبد"} className={styles.addButton}>{added ? <Check size={19}/> : <Plus size={20}/>}</button>;
}
