"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AlertTriangle, ArrowLeft, CheckCircle2, ClipboardList, FileText, Users, Boxes, UserRoundCog, RefreshCw } from "lucide-react";
import { AdminAccessLoading, AdminHeader } from "./admin-header";

interface DashboardData {
  stats: { newSubmissions: number; allSubmissions: number; activeCustomers: number; openOrders: number; overdueOrders: number; readyOrders: number; activeServices: number; activeStaff: number };
  system: { database: "ok"; adminPassword: boolean; fileStorage: boolean };
  checkedAt: string;
}

const number = (value: number) => value.toLocaleString("fa-IR");
const cards = [
  { key: "newSubmissions", label: "درخواست‌های جدید", icon: FileText, href: "/admin/submissions", tone: "blue" },
  { key: "activeCustomers", label: "مشتریان فعال", icon: Users, href: "/admin/customers", tone: "violet" },
  { key: "openOrders", label: "سفارش‌های باز", icon: ClipboardList, href: "/admin/orders", tone: "amber" },
  { key: "overdueOrders", label: "سفارش‌های عقب‌افتاده", icon: AlertTriangle, href: "/admin/orders", tone: "rose" },
  { key: "readyOrders", label: "آمادهٔ تحویل", icon: CheckCircle2, href: "/admin/orders", tone: "green" },
  { key: "activeServices", label: "خدمات فعال", icon: Boxes, href: "/admin/catalog", tone: "slate" },
  { key: "activeStaff", label: "کارکنان فعال", icon: UserRoundCog, href: "/admin/staff", tone: "slate" },
] as const;

export default function AdminDashboard() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/dashboard", { cache: "no-store" });
      const result = await response.json();
      if (response.status === 401) { setAuthenticated(false); return; }
      if (!response.ok) throw new Error(result.error ?? "دریافت وضعیت داشبورد انجام نشد.");
      setData(result as DashboardData);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "دریافت وضعیت داشبورد انجام نشد.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/login", { cache: "no-store" }).then((response) => response.json()).then((result) => {
      if (active) setAuthenticated(Boolean(result.authenticated));
    }).catch(() => { if (active) { setAuthenticated(false); setError("ارتباط با سرور برقرار نشد."); } });
    return () => { active = false; };
  }, []);

  useEffect(() => { if (authenticated) void loadDashboard(); }, [authenticated, loadDashboard]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoginBusy(true); setError("");
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "ورود انجام نشد.");
      setPassword(""); setAuthenticated(true);
    } catch (loginError) { setError(loginError instanceof Error ? loginError.message : "ورود انجام نشد."); }
    finally { setLoginBusy(false); }
  }

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthenticated(false); setData(null);
  }

  if (authenticated === null) return <AdminAccessLoading />;
  if (!authenticated) return <main className="admin-login-shell" dir="rtl"><form onSubmit={login} className="admin-login-card">
    <a href="/" className="text-sm font-bold text-blue-700">پارس نگار</a><p className="mt-8 text-sm font-semibold text-blue-600">فضای مدیریت</p><h1 className="mt-2 text-2xl font-black">ورود مدیر</h1>
    <p className="mt-2 text-sm leading-7 text-slate-500">برای مشاهدهٔ وضعیت سیستم و بخش‌های مدیریت، رمز عبور مدیریت را وارد کنید.</p>
    <label htmlFor="admin-password" className="mt-7 block text-sm font-semibold">رمز عبور</label><input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none" />
    {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
    <button disabled={loginBusy} className="mt-5 w-full rounded-xl bg-blue-700 px-4 py-3 font-bold text-white disabled:opacity-60">{loginBusy ? "در حال ورود…" : "ورود به پنل"}</button>
  </form></main>;

  return <main className="min-h-screen bg-slate-50 text-slate-900">
    <AdminHeader section="dashboard" hidePageHeading><button type="button" onClick={logout} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-100">خروج</button></AdminHeader>
    <div className="admin-dashboard-body">
      <div className="admin-dashboard-intro"><div><p className="admin-eyebrow">نمای کلی کسب‌وکار</p><h2>وضعیت امروز پارس نگار</h2><p>شاخص‌های اصلی، کارهای نیازمند پیگیری و سلامت سرویس‌ها را یک‌جا ببینید.</p></div><button type="button" onClick={() => void loadDashboard()} disabled={loading} className="admin-refresh-button"><RefreshCw size={16} className={loading ? "animate-spin" : ""} aria-hidden="true" />به‌روزرسانی</button></div>
      {error && <p role="alert" className="mb-5">{error}</p>}
      <section className="admin-shortcuts-card admin-shortcuts-wide"><div className="admin-section-title"><div><p className="admin-eyebrow">دسترسی سریع</p><h2>کارهای روزمره</h2></div></div>
        <div className="admin-shortcuts-list">
          <Link href="/admin/submissions"><span><i className="admin-shortcut-icon"><FileText size={18} aria-hidden="true" /></i><b>درخواست‌های تازه</b><small><strong>{number(data?.stats.newSubmissions ?? 0)}</strong> مورد برای بررسی</small></span><ArrowLeft size={17} aria-hidden="true" /></Link>
          <Link href="/admin/orders"><span><i className="admin-shortcut-icon"><ClipboardList size={18} aria-hidden="true" /></i><b>سفارش‌های نیازمند پیگیری</b><small><strong>{number(data?.stats.overdueOrders ?? 0)}</strong> سفارش از موعد گذشته</small></span><ArrowLeft size={17} aria-hidden="true" /></Link>
          <Link href="/admin/customers"><span><i className="admin-shortcut-icon"><Users size={18} aria-hidden="true" /></i><b>مدیریت مشتریان</b><small><strong>{number(data?.stats.activeCustomers ?? 0)}</strong> مشتری فعال</small></span><ArrowLeft size={17} aria-hidden="true" /></Link>
        </div>
      </section>
      <section className="admin-overview-grid" aria-label="شاخص‌های سیستم">
        {cards.map(({ key, label, icon: Icon, href, tone }) => <Link key={key} href={href} className={`admin-overview-card tone-${tone}`}><span className="admin-overview-icon"><Icon size={19} aria-hidden="true" /></span><span className="admin-overview-label">{label}</span><strong>{loading && !data ? "—" : number(data?.stats[key] ?? 0)}</strong><span className="admin-card-link">مشاهده بخش <ArrowLeft size={14} aria-hidden="true" /></span></Link>)}
      </section>
      <div className="admin-dashboard-columns">
        <section className="admin-system-card"><div className="admin-section-title"><div><p className="admin-eyebrow">سلامت زیرساخت</p><h2>وضعیت سیستم</h2></div><span className="admin-live-indicator"><i />پایش‌شده</span></div>
          <ul className="admin-system-list">
            <li><span><i className="is-good" />پایگاه داده</span><strong>{data?.system.database === "ok" ? "متصل" : "بررسی لازم"}</strong></li>
            <li><span><i className={data?.system.adminPassword ? "is-good" : "is-warning"} />دسترسی مدیر</span><strong>{data?.system.adminPassword ? "پیکربندی شده" : "پیکربندی لازم"}</strong></li>
            <li><span><i className={data?.system.fileStorage ? "is-good" : "is-warning"} />ذخیره‌سازی فایل</span><strong>{data?.system.fileStorage ? "فعال" : "تنظیم نشده"}</strong></li>
          </ul><p className="admin-system-note">آخرین بررسی: {data?.checkedAt ? new Date(data.checkedAt).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" }) : "—"}</p>
        </section>
      </div>
    </div>
  </main>;
}
