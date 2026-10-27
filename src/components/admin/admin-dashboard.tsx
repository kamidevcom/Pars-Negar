"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

type Status = "new" | "in_progress" | "completed" | "cancelled";
type Submission = {
  id: number | string;
  kind: "inquiry" | "consultation";
  reference_id: string;
  requester_name: string;
  contact_value: string;
  preferred_contact: string;
  payload: unknown;
  status: Status;
  internal_note: string | null;
  created_at: string;
  updated_at: string;
};

const statusLabels: Record<Status, string> = {
  new: "جدید",
  in_progress: "در حال پیگیری",
  completed: "انجام‌شده",
  cancelled: "لغوشده",
};

const fieldLabels: Record<string, string> = {
  name: "نام",
  fullName: "نام و نام خانوادگی",
  phone: "شماره تماس",
  email: "ایمیل",
  businessName: "نام کسب‌وکار",
  businessType: "نوع کسب‌وکار",
  service: "خدمت موردنظر",
  package: "پکیج انتخابی",
  budget: "بودجه تقریبی",
  timeline: "زمان‌بندی",
  description: "توضیحات",
  message: "پیام",
  preferredContact: "روش ارتباط ترجیحی",
  contactMethod: "روش ارتباط",
};

function formatDate(value: string) {
  try {
    return new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
  } catch {
    return value;
  }
}

function displayValue(value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "بله" : "خیر";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function getPayloadEntries(payload: unknown) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return [];
  return Object.entries(payload as Record<string, unknown>).filter(([key]) => key !== "consent");
}

export default function AdminDashboard() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [statusFilter, setStatusFilter] = useState("");
  const [offset, setOffset] = useState(0);
  const [error, setError] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, { status: Status; note: string }>>({});

  const loadSubmissions = useCallback(async () => {
    setLoading(true);
    setError("");
    const query = new URLSearchParams({ offset: String(offset) });
    if (statusFilter) query.set("status", statusFilter);
    try {
      const response = await fetch(`/api/admin/submissions?${query}`, { cache: "no-store" });
      const result = await response.json();
      if (response.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!response.ok) throw new Error(result.error ?? "دریافت درخواست‌ها انجام نشد.");
      const rows = result.submissions as Submission[];
      setSubmissions(rows);
      setCounts(Object.fromEntries((result.counts as { status: string; count: number }[]).map((item) => [item.status, Number(item.count)])));
      setDrafts(Object.fromEntries(rows.map((item) => [String(item.id), { status: item.status, note: item.internal_note ?? "" }])));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "خطا در دریافت درخواست‌ها.");
    } finally {
      setLoading(false);
    }
  }, [offset, statusFilter]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/login", { cache: "no-store" })
      .then((response) => response.json())
      .then((result) => {
        if (!active) return;
        setAuthenticated(Boolean(result.authenticated));
      })
      .catch(() => {
        if (active) {
          setAuthenticated(false);
          setError("ارتباط با سرور برقرار نشد.");
        }
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (authenticated) void loadSubmissions();
  }, [authenticated, loadSubmissions]);

  const totalCount = useMemo(() => Object.values(counts).reduce((sum, count) => sum + count, 0), [counts]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "ورود انجام نشد.");
      setPassword("");
      setAuthenticated(true);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "ورود انجام نشد.");
    } finally {
      setLoginBusy(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthenticated(false);
    setSubmissions([]);
  }

  async function saveSubmission(submission: Submission) {
    const draft = drafts[String(submission.id)];
    if (!draft) return;
    setSavingId(String(submission.id));
    setError("");
    try {
      const response = await fetch("/api/admin/submissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: String(submission.id), status: draft.status, internalNote: draft.note }),
      });
      const result = await response.json();
      if (response.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!response.ok) throw new Error(result.error ?? "ذخیره تغییرات انجام نشد.");
      await loadSubmissions();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "ذخیره تغییرات انجام نشد.");
    } finally {
      setSavingId(null);
    }
  }

  if (authenticated === null) {
    return <main dir="rtl" className="grid min-h-screen place-items-center bg-slate-50 text-slate-600">در حال بررسی دسترسی…</main>;
  }

  if (!authenticated) {
    return (
      <main dir="rtl" className="grid min-h-screen place-items-center bg-gradient-to-br from-slate-50 via-white to-blue-50 px-4 py-10 text-slate-900">
        <form onSubmit={login} className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-blue-950/5 sm:p-9">
          <a href="/" className="text-sm font-bold text-blue-700">پارس نگار</a>
          <p className="mt-8 text-sm font-semibold text-blue-600">فضای مدیریت</p>
          <h1 className="mt-2 text-2xl font-black">ورود مدیر</h1>
          <p className="mt-2 text-sm leading-7 text-slate-500">برای مشاهده و پیگیری درخواست‌های ثبت‌شده، رمز عبور مدیریت را وارد کنید.</p>
          <label htmlFor="admin-password" className="mt-7 block text-sm font-semibold">رمز عبور</label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />
          {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          <button disabled={loginBusy} className="mt-5 w-full rounded-xl bg-blue-700 px-4 py-3 font-bold text-white transition hover:bg-blue-800 disabled:cursor-wait disabled:opacity-60">
            {loginBusy ? "در حال ورود…" : "ورود به پنل"}
          </button>
          <a href="/" className="mt-5 block text-center text-sm text-slate-500 hover:text-blue-700">بازگشت به سایت</a>
        </form>
      </main>
    );
  }

  return (
    <main dir="rtl" className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <div>
            <a href="/" className="text-sm font-bold text-blue-700">پارس نگار</a>
            <h1 className="mt-1 text-xl font-black sm:text-2xl">مدیریت درخواست‌ها</h1>
          </div>
          <button onClick={logout} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold transition hover:bg-slate-100">خروج</button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5" aria-label="آمار درخواست‌ها">
          {([ ["همه درخواست‌ها", totalCount], ["جدید", counts.new ?? 0], ["در حال پیگیری", counts.in_progress ?? 0], ["انجام‌شده", counts.completed ?? 0], ["لغوشده", counts.cancelled ?? 0] ] as const).map(([label, count]) => (
            <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-2 text-2xl font-black tabular-nums">{count.toLocaleString("fa-IR")}</p>
            </div>
          ))}
        </section>

        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-bold">فهرست درخواست‌ها</h2>
              <p className="mt-1 text-sm text-slate-500">جزئیات تماس، وضعیت پیگیری و یادداشت داخلی هر درخواست را مدیریت کنید.</p>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="status-filter" className="text-sm text-slate-600">وضعیت</label>
              <select id="status-filter" value={statusFilter} onChange={(event) => { setOffset(0); setStatusFilter(event.target.value); }} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm">
                <option value="">همه</option>
                {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <button onClick={() => void loadSubmissions()} className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-50">تازه‌سازی</button>
            </div>
          </div>

          {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          {loading ? <p className="py-12 text-center text-sm text-slate-500">در حال دریافت درخواست‌ها…</p> : submissions.length === 0 ? (
            <div className="my-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-12 text-center">
              <p className="font-bold">درخواستی در این فهرست نیست</p>
              <p className="mt-2 text-sm text-slate-500">درخواست‌های جدید مشتریان پس از ثبت، در این بخش نمایش داده می‌شوند.</p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {submissions.map((submission) => {
                const key = String(submission.id);
                const draft = drafts[key] ?? { status: submission.status, note: submission.internal_note ?? "" };
                const entries = getPayloadEntries(submission.payload);
                return (
                  <article key={key} className="rounded-2xl border border-slate-200 p-4 sm:p-5">
                    <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold">{submission.requester_name}</h3>
                          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">{submission.kind === "inquiry" ? "درخواست پروژه" : "مشاوره"}</span>
                          <span className="text-xs text-slate-400">{submission.reference_id}</span>
                        </div>
                        <p className="mt-2 text-sm text-slate-600">{submission.contact_value} <span className="mx-1 text-slate-300">•</span> روش ترجیحی: {displayValue(submission.preferred_contact)}</p>
                      </div>
                      <time className="text-xs text-slate-500">{formatDate(submission.created_at)}</time>
                    </div>

                    {entries.length > 0 && (
                      <dl className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                        {entries.map(([name, value]) => (
                          <div key={name} className="min-w-0">
                            <dt className="text-xs font-semibold text-slate-500">{fieldLabels[name] ?? name}</dt>
                            <dd className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-slate-800">{displayValue(value)}</dd>
                          </div>
                        ))}
                      </dl>
                    )}

                    <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 md:grid-cols-[220px_1fr_auto] md:items-end">
                      <label className="text-sm font-semibold">وضعیت پیگیری
                        <select value={draft.status} onChange={(event) => setDrafts((current) => ({ ...current, [key]: { ...draft, status: event.target.value as Status } }))} className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-normal">
                          {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                        </select>
                      </label>
                      <label className="text-sm font-semibold">یادداشت داخلی
                        <textarea rows={2} maxLength={2000} value={draft.note} onChange={(event) => setDrafts((current) => ({ ...current, [key]: { ...draft, note: event.target.value } }))} placeholder="این یادداشت فقط در پنل مدیریت نمایش داده می‌شود." className="mt-2 block w-full resize-y rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
                      </label>
                      <button onClick={() => void saveSubmission(submission)} disabled={savingId === key} className="rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-800 disabled:cursor-wait disabled:opacity-60">
                        {savingId === key ? "در حال ذخیره…" : "ذخیره تغییرات"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
            <button disabled={offset === 0 || loading} onClick={() => setOffset(Math.max(0, offset - 50))} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-40">قبلی</button>
            <span className="text-xs text-slate-500">نمایش {submissions.length.toLocaleString("fa-IR")} مورد در این صفحه</span>
            <button disabled={submissions.length < 50 || loading} onClick={() => setOffset(offset + 50)} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-40">بعدی</button>
          </div>
        </section>
      </div>
    </main>
  );
}
