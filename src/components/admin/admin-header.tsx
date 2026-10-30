import Link from "next/link";
import type { ReactNode } from "react";
import { Inbox, Layers, FileText, ChartNoAxesCombined, Settings, History, ArrowUpLeft, ChevronLeft, ShieldCheck, Users, ClipboardList, UserRoundCog } from "lucide-react";

const sections = [
  { id: "dashboard", href: "/admin", label: "داشبورد و درخواست‌ها", title: "مدیریت درخواست‌ها", description: "درخواست‌های تازه و روند پیگیری مشتریان را مدیریت کنید.", icon: Inbox },
  { id: "catalog", href: "/admin/catalog", label: "خدمات و بسته‌ها", title: "مدیریت کاتالوگ", description: "خدمات، بسته‌ها و اطلاعات قابل نمایش در سایت را سامان دهید.", icon: Layers },
  { id: "content", href: "/admin/content", label: "محتوای سایت", title: "مدیریت محتوا", description: "مقالات، نمونه‌کارها و متن‌های سایت را ویرایش و منتشر کنید.", icon: FileText },
  { id: "reports", href: "/admin/reports", label: "گزارش‌ها", title: "گزارش درخواست‌ها", description: "آمار درخواست‌ها را در بازهٔ زمانی دلخواه بررسی کنید.", icon: ChartNoAxesCombined },
  { id: "settings", href: "/admin/settings", label: "تنظیمات سایت", title: "تنظیمات سایت", description: "اطلاعات تماس، شبکه‌های اجتماعی و تنظیمات ارتباطی را به‌روز کنید.", icon: Settings },
  { id: "audit", href: "/admin/audit", label: "گزارش فعالیت‌ها", title: "گزارش فعالیت‌ها", description: "تاریخچهٔ تغییرات و فعالیت‌های مدیریتی را دنبال کنید.", icon: History },
  { id: "print-customers", href: "/admin/print/customers", label: "مشتریان چاپخانه", title: "مشتریان چاپخانه", description: "مشتریان و اطلاعات تماس را برای سفارش‌های چاپ مدیریت کنید.", icon: Users },
  { id: "print-orders", href: "/admin/print/orders", label: "سفارش‌های چاپ", title: "سفارش‌های چاپ", description: "سفارش‌ها را ثبت کنید و وضعیت اجرا و موعد تحویل را پیگیری کنید.", icon: ClipboardList },
  { id: "print-reports", href: "/admin/print/reports", label: "گزارش چاپخانه", title: "گزارش چاپخانه", description: "وضعیت تولید، سفارش‌های موعدگذشته و عملکرد مالی چاپخانه را بررسی کنید.", icon: ChartNoAxesCombined },
  { id: "print-staff", href: "/admin/print/staff", label: "کارکنان چاپخانه", title: "کارکنان چاپخانه", description: "فهرست کارکنان و مسئول اجرای سفارش‌های چاپ را مدیریت کنید.", icon: UserRoundCog },
] as const;

export function AdminAccessLoading() {
  return <div className="admin-access-loading" role="status"><span className="admin-loading-mark" aria-hidden="true" /><strong>پارس نگار</strong><p>در حال بررسی دسترسی…</p></div>;
}

export function AdminHeader({ section, children }: { section: typeof sections[number]["id"] | "print-orders"; children?: ReactNode }) {
  const current = sections.find((item) => item.id === section)!;
  return (
    <>
      <aside className="admin-sidebar" aria-label="راهبری مدیریت">
        <Link prefetch={false} href="/admin" className="admin-brand"><span className="admin-brand-mark" aria-hidden="true">پ</span><span>پارس نگار<small>پنل مدیریت</small></span></Link>
        <p className="admin-nav-label">فضای کار</p>
        <nav aria-label="بخش‌های مدیریت" className="admin-navigation">
          {sections.map(({ id, href, label, icon: Icon }) => <Link prefetch={false} key={id} href={href} aria-current={id === section ? "page" : undefined}><Icon size={19} aria-hidden="true" /><span>{label}</span>{id === section && <ChevronLeft size={15} aria-hidden="true" />}</Link>)}
        </nav>
        <Link prefetch={false} className="admin-site-link" href="/">مشاهده وب‌سایت<ArrowUpLeft size={17} aria-hidden="true" /></Link>
        <div className="admin-account"><ShieldCheck size={20} aria-hidden="true" /><div>مدیر سایت<small>مدیریت پارس نگار</small></div></div>
      </aside>
      <header className="admin-topbar">
        <nav aria-label="مسیر صفحه" className="admin-breadcrumb"><Link prefetch={false} href="/admin">مدیریت</Link><ChevronLeft size={14} aria-hidden="true" /><span aria-current="page">{current.title}</span></nav>
        <div className="admin-header-actions">{children}</div>
      </header>
      <div className="admin-page-heading"><span>پیشخوان پارس نگار</span><h1>{current.title}</h1><p>{current.description}</p></div>
    </>
  );
}
