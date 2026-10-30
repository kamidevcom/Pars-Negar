import Link from "next/link";
import type { ReactNode } from "react";
import { Inbox, Layers, FileText, ChartNoAxesCombined, Settings, History, ArrowUpLeft, ChevronLeft, ShieldCheck, Users, ClipboardList, UserRoundCog, LayoutDashboard } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import AdminThemeToggle from "./admin-theme-toggle";

const sections = [
  { id: "dashboard", href: "/admin", label: "داشبورد", title: "داشبورد مدیریت", description: "نمای کلی وضعیت کسب‌وکار و عملکرد بخش‌های پارس نگار.", icon: LayoutDashboard },
  { id: "submissions", href: "/admin/submissions", label: "درخواست‌های سایت", title: "درخواست‌های سایت", description: "درخواست‌های تازه و روند پیگیری مشتریان را مدیریت کنید.", icon: Inbox },
  { id: "catalog", href: "/admin/catalog", label: "خدمات و بسته‌ها", title: "مدیریت کاتالوگ", description: "خدمات، بسته‌ها و اطلاعات قابل نمایش در سایت را سامان دهید.", icon: Layers },
  { id: "content", href: "/admin/content", label: "محتوای سایت", title: "مدیریت محتوا", description: "مقالات، نمونه‌کارها و متن‌های سایت را ویرایش و منتشر کنید.", icon: FileText },
  { id: "reports", href: "/admin/reports", label: "گزارش درخواست‌های سایت", title: "گزارش درخواست‌های سایت", description: "آمار درخواست‌هایی را که از طریق سایت ثبت شده‌اند در بازهٔ زمانی دلخواه بررسی کنید.", icon: ChartNoAxesCombined },
  { id: "settings", href: "/admin/settings", label: "تنظیمات سایت", title: "تنظیمات سایت", description: "اطلاعات تماس، شبکه‌های اجتماعی و تنظیمات ارتباطی را به‌روز کنید.", icon: Settings },
  { id: "audit", href: "/admin/audit", label: "گزارش فعالیت‌ها", title: "گزارش فعالیت‌ها", description: "تاریخچهٔ تغییرات و فعالیت‌های مدیریتی را دنبال کنید.", icon: History },
  { id: "customers", href: "/admin/customers", label: "مشتریان", title: "مشتریان", description: "اطلاعات تماس و سوابق مشتریان پارس نگار را مدیریت کنید.", icon: Users },
  { id: "orders", href: "/admin/orders", label: "سفارش‌ها", title: "سفارش‌ها", description: "سفارش‌های خدمات پارس نگار را ثبت و وضعیت اجرا و موعد تحویل را پیگیری کنید.", icon: ClipboardList },
  { id: "order-reports", href: "/admin/orders/reports", label: "گزارش سفارش‌ها", title: "گزارش سفارش‌ها", description: "وضعیت سفارش‌ها، موعدها و عملکرد مالی خدمات پارس نگار را بررسی کنید.", icon: ChartNoAxesCombined },
  { id: "staff", href: "/admin/staff", label: "کارکنان", title: "کارکنان", description: "فهرست کارکنان پارس نگار و مسئول اجرای سفارش‌ها را مدیریت کنید.", icon: UserRoundCog },
] as const;

export function AdminAccessLoading() {
  return <div className="admin-access-loading" role="status"><span className="admin-loading-mark" aria-hidden="true" /><strong>پارس نگار</strong><p>در حال بررسی دسترسی…</p></div>;
}

export function AdminHeader({ section, children }: { section: typeof sections[number]["id"]; children?: ReactNode }) {
  const current = sections.find((item) => item.id === section)!;
  return (
    <>
      <aside className="admin-sidebar" aria-label="راهبری مدیریت">
        <Link prefetch={false} href="/admin" className="admin-brand"><BrandLogo inverse compact /></Link>
        <p className="admin-nav-label">فضای کار</p>
        <nav aria-label="بخش‌های مدیریت" className="admin-navigation">
          {sections.map(({ id, href, label, icon: Icon }) => <Link prefetch={false} key={id} href={href} aria-current={id === section ? "page" : undefined}><Icon size={19} aria-hidden="true" /><span>{label}</span>{id === section && <ChevronLeft size={15} aria-hidden="true" />}</Link>)}
        </nav>
        <Link prefetch={false} className="admin-site-link" href="/">مشاهده وب‌سایت<ArrowUpLeft size={17} aria-hidden="true" /></Link>
        <div className="admin-account"><ShieldCheck size={20} aria-hidden="true" /><div>مدیر سایت<small>مدیریت پارس نگار</small></div></div>
      </aside>
      <header className="admin-topbar">
        <nav aria-label="مسیر صفحه" className="admin-breadcrumb"><Link prefetch={false} href="/admin">مدیریت</Link><ChevronLeft size={14} aria-hidden="true" /><span aria-current="page">{current.title}</span></nav>
        <div className="admin-header-actions"><AdminThemeToggle />{children}</div>
      </header>
      <div className="admin-page-heading"><span>پیشخوان پارس نگار</span><h1>{current.title}</h1><p>{current.description}</p></div>
    </>
  );
}
