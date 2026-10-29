"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import type { Package, PackageInclude, Service, ServiceCategory, ServiceCategorySlug } from "@/lib/types";

type PriceType = "fixed" | "from" | "quote";
type CatalogService = Omit<Service, "priceAmount"> & { isActive: boolean; sortOrder: number; priceAmount: number | null; timeline: string };
type CatalogPackage = Package & { isActive: boolean; sortOrder: number };

interface CatalogData {
  services: CatalogService[];
  packages: CatalogPackage[];
  categories: ServiceCategory[];
}

interface ServiceDraft {
  slug: string;
  categorySlug: ServiceCategorySlug | "";
  title: string;
  summary: string;
  intro: string;
  problems: string;
  useCases: string;
  deliverables: string;
  timeline: string;
  priceType: PriceType;
  priceAmount: string;
  pricingNote: string;
  relatedServiceSlugs: string[];
  featured: boolean;
  active: boolean;
  sortOrder: string;
}

interface PackageDraft {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  idealFor: string;
  problems: string;
  includes: PackageInclude[];
  optionalAddOns: string;
  scopeNotes: string;
  pricingNote: string;
  relatedPackageSlugs: string[];
  featured: boolean;
  active: boolean;
  sortOrder: string;
}

const emptyService = (categorySlug: ServiceCategorySlug | "" = ""): ServiceDraft => ({
  slug: "", categorySlug, title: "", summary: "", intro: "", problems: "", useCases: "", deliverables: "",
  timeline: "", priceType: "quote", priceAmount: "", pricingNote: "", relatedServiceSlugs: [],
  featured: false, active: true, sortOrder: "0",
});

const emptyPackage = (): PackageDraft => ({
  slug: "", title: "", tagline: "", summary: "", idealFor: "", problems: "", includes: [],
  optionalAddOns: "", scopeNotes: "", pricingNote: "", relatedPackageSlugs: [], featured: false,
  active: true, sortOrder: "0",
});

function lines(value: string) {
  return value.split("\n").map((item) => item.trim()).filter(Boolean);
}

function slugify(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function formatAmount(value: string, type: PriceType) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "استعلام قیمت";
  const formatted = `${amount.toLocaleString("fa-IR")} تومان`;
  return type === "from" ? `شروع از ${formatted}` : formatted;
}

function serviceDraftFrom(service: CatalogService): ServiceDraft {
  return {
    slug: service.slug,
    categorySlug: service.categorySlug,
    title: service.title,
    summary: service.summary,
    intro: service.intro.join("\n"),
    problems: service.problems.join("\n"),
    useCases: service.useCases.join("\n"),
    deliverables: service.deliverables.join("\n"),
    timeline: service.timeline,
    priceType: service.priceType ?? "quote",
    priceAmount: service.priceAmount === null || service.priceAmount === undefined ? "" : String(service.priceAmount),
    pricingNote: service.pricingNote,
    relatedServiceSlugs: service.relatedServiceSlugs,
    featured: Boolean(service.featured),
    active: service.isActive,
    sortOrder: String(service.sortOrder),
  };
}

function packageDraftFrom(pkg: CatalogPackage): PackageDraft {
  return {
    slug: pkg.slug,
    title: pkg.title,
    tagline: pkg.tagline,
    summary: pkg.summary,
    idealFor: pkg.idealFor.join("\n"),
    problems: pkg.problems.join("\n"),
    includes: pkg.includes.map((item) => ({ ...item })),
    optionalAddOns: pkg.optionalAddOns.join("\n"),
    scopeNotes: pkg.scopeNotes.join("\n"),
    pricingNote: pkg.pricingNote,
    relatedPackageSlugs: pkg.relatedPackageSlugs,
    featured: Boolean(pkg.featured),
    active: pkg.isActive,
    sortOrder: String(pkg.sortOrder),
  };
}

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return <label className="block text-sm font-semibold text-slate-800">{label}{hint && <span className="mr-2 text-xs font-normal text-slate-500">{hint}</span>}{children}</label>;
}

function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-normal outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-slate-100 ${props.className ?? ""}`} />;
}

function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`mt-1.5 block w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-normal leading-7 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 ${props.className ?? ""}`} />;
}

function RelationPicker({
  label,
  options,
  selected,
  onChange,
}: {
  label: string;
  options: { slug: string; title: string }[];
  selected: string[];
  onChange: (values: string[]) => void;
}) {
  const [query, setQuery] = useState("");
  const visibleOptions = options.filter((item) => item.title.includes(query) || item.slug.includes(query));
  return (
    <fieldset className="rounded-xl border border-slate-200 p-3">
      <legend className="px-1 text-sm font-semibold">{label}</legend>
      <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="جست‌وجو در گزینه‌ها" aria-label={`جست‌وجو در ${label}`} className="mb-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" />
      <div className="max-h-52 space-y-1 overflow-auto">
        {visibleOptions.map((option) => (
          <label key={option.slug} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50">
            <input type="checkbox" checked={selected.includes(option.slug)} onChange={(event) => onChange(event.target.checked ? [...selected, option.slug] : selected.filter((slug) => slug !== option.slug))} />
            <span>{option.title}</span><span dir="ltr" className="mr-auto text-xs text-slate-400">{option.slug}</span>
          </label>
        ))}
        {visibleOptions.length === 0 && <p className="px-2 py-3 text-xs text-slate-500">موردی پیدا نشد.</p>}
      </div>
    </fieldset>
  );
}

export default function AdminCatalog() {
  const [data, setData] = useState<CatalogData>({ services: [], packages: [], categories: [] });
  const [section, setSection] = useState<"services" | "packages">("services");
  const [listQuery, setListQuery] = useState("");
  const [selectedServiceSlug, setSelectedServiceSlug] = useState<string | null>(null);
  const [selectedPackageSlug, setSelectedPackageSlug] = useState<string | null>(null);
  const [serviceDraft, setServiceDraft] = useState<ServiceDraft | null>(null);
  const [packageDraft, setPackageDraft] = useState<PackageDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/catalog", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "دریافت کاتالوگ انجام نشد.");
      setData(result as CatalogData);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "ارتباط با سرور برقرار نشد.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const serviceOptions = useMemo(() => data.services.map(({ slug, title }) => ({ slug, title })), [data.services]);
  const packageOptions = useMemo(() => data.packages.map(({ slug, title }) => ({ slug, title })), [data.packages]);
  const services = useMemo(() => [...data.services].sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title, "fa")), [data.services]);
  const packages = useMemo(() => [...data.packages].sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title, "fa")), [data.packages]);
  const visibleServices = services.filter((service) => service.title.includes(listQuery) || service.slug.includes(listQuery.toLowerCase()));
  const visiblePackages = packages.filter((pkg) => pkg.title.includes(listQuery) || pkg.slug.includes(listQuery.toLowerCase()));

  function createService() {
    setSelectedServiceSlug(null);
    setServiceDraft({ ...emptyService(data.categories[0]?.slug ?? ""), sortOrder: String(services.reduce((max, service) => Math.max(max, service.sortOrder), -1) + 1) });
    setNotice("");
  }

  function createPackage() {
    setSelectedPackageSlug(null);
    setPackageDraft({ ...emptyPackage(), sortOrder: String(packages.reduce((max, pkg) => Math.max(max, pkg.sortOrder), -1) + 1) });
    setNotice("");
  }

  async function submitService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!serviceDraft) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const payload = {
        ...serviceDraft,
        priceAmount: serviceDraft.priceAmount || null,
        intro: lines(serviceDraft.intro),
        problems: lines(serviceDraft.problems),
        useCases: lines(serviceDraft.useCases),
        deliverables: lines(serviceDraft.deliverables),
        pricingNote: serviceDraft.pricingNote,
        sortOrder: Number(serviceDraft.sortOrder),
      };
      const method = selectedServiceSlug ? "PATCH" : "POST";
      const response = await fetch("/api/admin/catalog?kind=service", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "ذخیره خدمت انجام نشد.");
      await refresh();
      setSelectedServiceSlug(serviceDraft.slug);
      setNotice("خدمت ذخیره شد و کاتالوگ سایت به‌روزرسانی شد.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "ذخیره خدمت انجام نشد.");
    } finally { setSaving(false); }
  }

  async function submitPackage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!packageDraft) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const payload = {
        ...packageDraft,
        idealFor: lines(packageDraft.idealFor),
        problems: lines(packageDraft.problems),
        optionalAddOns: lines(packageDraft.optionalAddOns),
        scopeNotes: lines(packageDraft.scopeNotes),
        includes: packageDraft.includes.filter((item) => item.title.trim() && item.description.trim()),
        sortOrder: Number(packageDraft.sortOrder),
      };
      const method = selectedPackageSlug ? "PATCH" : "POST";
      const response = await fetch("/api/admin/catalog?kind=package", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "ذخیره بسته انجام نشد.");
      await refresh();
      setSelectedPackageSlug(packageDraft.slug);
      setNotice("بسته ذخیره شد و کاتالوگ سایت به‌روزرسانی شد.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "ذخیره بسته انجام نشد.");
    } finally { setSaving(false); }
  }

  const inputClass = "mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-normal outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

  return (
    <main dir="rtl" className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <div><a href="/" className="text-sm font-bold text-blue-700">پارس نگار</a><h1 className="mt-1 text-xl font-black sm:text-2xl">مدیریت کاتالوگ</h1></div>
          <nav aria-label="بخش‌های مدیریت" className="flex items-center gap-2">
            <a href="/admin" className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-50">درخواست‌ها</a>
            <a href="/admin/catalog" aria-current="page" className="rounded-xl bg-blue-700 px-3 py-2 text-sm font-semibold text-white">خدمات و بسته‌ها</a>
            <a href="/admin/content" className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-50">محتوای سایت</a>
            <a href="/admin/reports" className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-50">گزارش‌ها</a>
            <a href="/admin/settings" className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-50">تنظیمات</a>
            <a href="/admin/audit" className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-50">رخدادها</a>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div><p className="font-bold">کاتالوگ سایت</p><p className="mt-1 text-sm text-slate-500">خدمات و بسته‌های نمایش‌داده‌شده در سایت را ویرایش و منتشر کنید.</p></div>
          <button onClick={() => void refresh()} disabled={loading} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50">تازه‌سازی</button>
        </div>

        {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
        {loading ? <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center text-sm text-slate-500">در حال دریافت کاتالوگ…</div> : (
          <>
            <div className="mb-4 flex w-fit rounded-xl border border-slate-200 bg-white p-1">
              <button onClick={() => setSection("services")} aria-pressed={section === "services"} className={`rounded-lg px-4 py-2 text-sm font-semibold ${section === "services" ? "bg-blue-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>خدمات ({services.length.toLocaleString("fa-IR")})</button>
              <button onClick={() => setSection("packages")} aria-pressed={section === "packages"} className={`rounded-lg px-4 py-2 text-sm font-semibold ${section === "packages" ? "bg-blue-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>بسته‌ها ({packages.length.toLocaleString("fa-IR")})</button>
            </div>

            {section === "services" ? (
              <div className="grid items-start gap-5 lg:grid-cols-[minmax(250px,0.75fr)_minmax(0,1.8fr)]">
                <section className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">فهرست خدمات</h2><button onClick={createService} className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white">خدمت جدید</button></div>
                  <ul className="space-y-1">
                    <li><input value={listQuery} onChange={(event) => setListQuery(event.target.value)} placeholder="جست‌وجوی خدمت" aria-label="جست‌وجوی خدمت" className="mb-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" /></li>
                    {visibleServices.map((service) => <li key={service.slug}><button onClick={() => { setSelectedServiceSlug(service.slug); setServiceDraft(serviceDraftFrom(service)); setNotice(""); }} className={`w-full rounded-xl px-3 py-3 text-right transition hover:bg-slate-50 ${selectedServiceSlug === service.slug ? "bg-blue-50 ring-1 ring-blue-200" : ""}`}><span className="flex items-center justify-between gap-2"><span className="font-semibold">{service.title}</span><span className={`rounded-full px-2 py-0.5 text-[11px] ${service.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{service.isActive ? "منتشر" : "پیش‌نویس"}</span></span><span className="mt-1 block text-xs text-slate-500">{data.categories.find((item) => item.slug === service.categorySlug)?.shortTitle ?? service.categorySlug}</span></button></li>)}
                    {visibleServices.length === 0 && <li className="py-8 text-center text-sm text-slate-500">خدمتی پیدا نشد.</li>}
                  </ul>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                  {!serviceDraft ? <div className="py-16 text-center text-sm text-slate-500">برای ویرایش، خدمتی از فهرست انتخاب کنید یا خدمت جدید بسازید.</div> : (
                    <form onSubmit={submitService} className="space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-black">{selectedServiceSlug ? "ویرایش خدمت" : "ثبت خدمت"}</h2><p className="mt-1 text-xs text-slate-500">شناسهٔ صفحه پس از ساخت قابل تغییر نیست.</p></div>{selectedServiceSlug && <a href={`/services/${selectedServiceSlug}`} target="_blank" rel="noreferrer" className="text-sm font-semibold text-blue-700 hover:underline">پیش‌نمایش صفحه ↗</a>}</div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="عنوان خدمت"><TextInput required maxLength={160} value={serviceDraft.title} onChange={(event) => setServiceDraft({ ...serviceDraft, title: event.target.value, ...(!selectedServiceSlug ? { slug: slugify(event.target.value) } : {}) })} /></Field>
                        <Field label="شناسهٔ صفحه" hint="انگلیسی"><TextInput required dir="ltr" placeholder="logo-design" value={serviceDraft.slug} disabled={Boolean(selectedServiceSlug)} onChange={(event) => setServiceDraft({ ...serviceDraft, slug: slugify(event.target.value) })} /></Field>
                        <Field label="دسته‌بندی"><select required value={serviceDraft.categorySlug} onChange={(event) => setServiceDraft({ ...serviceDraft, categorySlug: event.target.value as ServiceCategorySlug })} className={inputClass}><option value="">انتخاب دسته‌بندی</option>{data.categories.map((category) => <option key={category.slug} value={category.slug}>{category.title}</option>)}</select></Field>
                        <Field label="ترتیب نمایش"><TextInput required type="number" min="0" step="1" value={serviceDraft.sortOrder} onChange={(event) => setServiceDraft({ ...serviceDraft, sortOrder: event.target.value })} /></Field>
                      </div>
                      <Field label="خلاصه"><TextArea required rows={3} maxLength={1000} value={serviceDraft.summary} onChange={(event) => setServiceDraft({ ...serviceDraft, summary: event.target.value })} /></Field>
                      <Field label="معرفی" hint="هر بند در یک خط"><TextArea required rows={4} value={serviceDraft.intro} onChange={(event) => setServiceDraft({ ...serviceDraft, intro: event.target.value })} /></Field>
                      <div className="grid gap-4 md:grid-cols-2">
                        <Field label="مسئله‌های مشتری" hint="هر مورد در یک خط"><TextArea rows={4} value={serviceDraft.problems} onChange={(event) => setServiceDraft({ ...serviceDraft, problems: event.target.value })} /></Field>
                        <Field label="موارد استفاده" hint="هر مورد در یک خط"><TextArea rows={4} value={serviceDraft.useCases} onChange={(event) => setServiceDraft({ ...serviceDraft, useCases: event.target.value })} /></Field>
                        <Field label="خروجی‌های خدمت" hint="هر مورد در یک خط"><TextArea rows={4} value={serviceDraft.deliverables} onChange={(event) => setServiceDraft({ ...serviceDraft, deliverables: event.target.value })} /></Field>
                        <Field label="زمان اجرا"><TextInput maxLength={240} value={serviceDraft.timeline} onChange={(event) => setServiceDraft({ ...serviceDraft, timeline: event.target.value })} /></Field>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="مدل قیمت"><select value={serviceDraft.priceType} onChange={(event) => setServiceDraft({ ...serviceDraft, priceType: event.target.value as PriceType })} className={inputClass}><option value="quote">استعلامی</option><option value="from">شروع از</option><option value="fixed">ثابت</option></select></Field>
                        <Field label="مبلغ به تومان" hint={serviceDraft.priceType === "quote" ? "برای استعلامی خالی بگذارید" : "عدد صحیح"}><TextInput type="number" min="0" step="1" required={serviceDraft.priceType !== "quote"} disabled={serviceDraft.priceType === "quote"} value={serviceDraft.priceAmount} onChange={(event) => setServiceDraft({ ...serviceDraft, priceAmount: event.target.value })} /></Field>
                      </div>
                      <Field label="توضیح قیمت"><TextArea required rows={3} maxLength={1000} value={serviceDraft.pricingNote} onChange={(event) => setServiceDraft({ ...serviceDraft, pricingNote: event.target.value })} /></Field>
                      <RelationPicker label="خدمات مرتبط" options={serviceOptions.filter((item) => item.slug !== serviceDraft.slug)} selected={serviceDraft.relatedServiceSlugs} onChange={(relatedServiceSlugs) => setServiceDraft({ ...serviceDraft, relatedServiceSlugs })} />
                      <div className="flex flex-wrap gap-x-6 gap-y-3 rounded-xl bg-slate-50 p-3">
                        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={serviceDraft.featured} onChange={(event) => setServiceDraft({ ...serviceDraft, featured: event.target.checked })} />نمایش در خدمات منتخب</label>
                        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={serviceDraft.active} onChange={(event) => setServiceDraft({ ...serviceDraft, active: event.target.checked })} />انتشار در سایت</label>
                      </div>
                      <details className="rounded-xl border border-blue-200 bg-blue-50/50 p-4">
                        <summary className="cursor-pointer text-sm font-bold text-blue-800">پیش‌نمایش محتوای صفحه</summary>
                        <div className="mt-4 rounded-xl bg-white p-5">
                          <p className="text-xs font-semibold text-blue-700">{data.categories.find((item) => item.slug === serviceDraft.categorySlug)?.title}</p>
                          <h3 className="mt-2 text-xl font-black">{serviceDraft.title || "عنوان خدمت"}</h3>
                          <p className="mt-2 text-sm leading-7 text-slate-600">{serviceDraft.summary || "خلاصهٔ خدمت در اینجا نمایش داده می‌شود."}</p>
                          <p className="mt-3 font-bold">{serviceDraft.priceType === "quote" ? "استعلام قیمت" : formatAmount(serviceDraft.priceAmount, serviceDraft.priceType)}</p>
                          {serviceDraft.timeline && <p className="mt-1 text-sm text-slate-500">زمان اجرا: {serviceDraft.timeline}</p>}
                          <div className="mt-4 space-y-2 text-sm leading-7">{lines(serviceDraft.intro).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
                          {lines(serviceDraft.deliverables).length > 0 && <><h4 className="mt-4 font-bold">خروجی‌ها</h4><ul className="mt-2 list-inside list-disc space-y-1 text-sm">{lines(serviceDraft.deliverables).map((item, index) => <li key={index}>{item}</li>)}</ul></>}
                        </div>
                      </details>
                      <div className="flex justify-end"><button disabled={saving} className="rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-50">{saving ? "در حال ذخیره…" : "ذخیره خدمت"}</button></div>
                    </form>
                  )}
                </section>
              </div>
            ) : (
              <div className="grid items-start gap-5 lg:grid-cols-[minmax(250px,0.75fr)_minmax(0,1.8fr)]">
                <section className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">فهرست بسته‌ها</h2><button onClick={createPackage} className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white">بستهٔ جدید</button></div>
                  <ul className="space-y-1">
                    <li><input value={listQuery} onChange={(event) => setListQuery(event.target.value)} placeholder="جست‌وجوی بسته" aria-label="جست‌وجوی بسته" className="mb-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" /></li>
                    {visiblePackages.map((pkg) => <li key={pkg.slug}><button onClick={() => { setSelectedPackageSlug(pkg.slug); setPackageDraft(packageDraftFrom(pkg)); setNotice(""); }} className={`w-full rounded-xl px-3 py-3 text-right transition hover:bg-slate-50 ${selectedPackageSlug === pkg.slug ? "bg-blue-50 ring-1 ring-blue-200" : ""}`}><span className="flex items-center justify-between gap-2"><span className="font-semibold">{pkg.title}</span><span className={`rounded-full px-2 py-0.5 text-[11px] ${pkg.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{pkg.isActive ? "منتشر" : "پیش‌نویس"}</span></span><span className="mt-1 block text-xs text-slate-500">{pkg.includes.length.toLocaleString("fa-IR")} قلم</span></button></li>)}
                    {visiblePackages.length === 0 && <li className="py-8 text-center text-sm text-slate-500">بسته‌ای پیدا نشد.</li>}
                  </ul>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                  {!packageDraft ? <div className="py-16 text-center text-sm text-slate-500">برای ویرایش، بسته‌ای از فهرست انتخاب کنید یا بستهٔ جدید بسازید.</div> : (
                    <form onSubmit={submitPackage} className="space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-black">{selectedPackageSlug ? "ویرایش بسته" : "ثبت بسته"}</h2><p className="mt-1 text-xs text-slate-500">شناسهٔ صفحه پس از ساخت قابل تغییر نیست.</p></div>{selectedPackageSlug && <a href={`/packages/${selectedPackageSlug}`} target="_blank" rel="noreferrer" className="text-sm font-semibold text-blue-700 hover:underline">پیش‌نمایش صفحه ↗</a>}</div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="عنوان بسته"><TextInput required maxLength={160} value={packageDraft.title} onChange={(event) => setPackageDraft({ ...packageDraft, title: event.target.value, ...(!selectedPackageSlug ? { slug: slugify(event.target.value) } : {}) })} /></Field>
                        <Field label="شناسهٔ صفحه" hint="انگلیسی"><TextInput required dir="ltr" placeholder="business-start" value={packageDraft.slug} disabled={Boolean(selectedPackageSlug)} onChange={(event) => setPackageDraft({ ...packageDraft, slug: slugify(event.target.value) })} /></Field>
                        <Field label="شعار کوتاه"><TextInput required maxLength={240} value={packageDraft.tagline} onChange={(event) => setPackageDraft({ ...packageDraft, tagline: event.target.value })} /></Field>
                        <Field label="ترتیب نمایش"><TextInput required type="number" min="0" step="1" value={packageDraft.sortOrder} onChange={(event) => setPackageDraft({ ...packageDraft, sortOrder: event.target.value })} /></Field>
                      </div>
                      <Field label="خلاصه"><TextArea required rows={3} maxLength={1000} value={packageDraft.summary} onChange={(event) => setPackageDraft({ ...packageDraft, summary: event.target.value })} /></Field>
                      <div className="grid gap-4 md:grid-cols-2">
                        <Field label="مناسب برای" hint="هر مورد در یک خط"><TextArea required rows={4} value={packageDraft.idealFor} onChange={(event) => setPackageDraft({ ...packageDraft, idealFor: event.target.value })} /></Field>
                        <Field label="نیازهایی که بسته پوشش می‌دهد" hint="هر مورد در یک خط"><TextArea rows={4} value={packageDraft.problems} onChange={(event) => setPackageDraft({ ...packageDraft, problems: event.target.value })} /></Field>
                        <Field label="افزودنی‌های اختیاری" hint="هر مورد در یک خط"><TextArea rows={4} value={packageDraft.optionalAddOns} onChange={(event) => setPackageDraft({ ...packageDraft, optionalAddOns: event.target.value })} /></Field>
                        <Field label="نکات محدودهٔ بسته" hint="هر مورد در یک خط"><TextArea rows={4} value={packageDraft.scopeNotes} onChange={(event) => setPackageDraft({ ...packageDraft, scopeNotes: event.target.value })} /></Field>
                      </div>
                      <fieldset className="space-y-3 rounded-xl border border-slate-200 p-4">
                        <legend className="px-1 text-sm font-semibold">اقلام داخل بسته</legend>
                        {packageDraft.includes.map((item, index) => <div key={index} className="grid gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-[1fr_1.5fr_1fr_auto] sm:items-end">
                          <Field label="عنوان قلم"><TextInput required value={item.title} onChange={(event) => setPackageDraft({ ...packageDraft, includes: packageDraft.includes.map((current, itemIndex) => itemIndex === index ? { ...current, title: event.target.value } : current) })} /></Field>
                          <Field label="توضیح"><TextInput required value={item.description} onChange={(event) => setPackageDraft({ ...packageDraft, includes: packageDraft.includes.map((current, itemIndex) => itemIndex === index ? { ...current, description: event.target.value } : current) })} /></Field>
                          <Field label="خدمت مرتبط"><select value={item.serviceSlug ?? ""} onChange={(event) => setPackageDraft({ ...packageDraft, includes: packageDraft.includes.map((current, itemIndex) => itemIndex === index ? { ...current, serviceSlug: event.target.value || undefined } : current) })} className={inputClass}><option value="">بدون اتصال به خدمت</option>{services.map((service) => <option key={service.slug} value={service.slug}>{service.title}{service.isActive ? "" : " (پیش‌نویس)"}</option>)}</select></Field>
                          <button type="button" onClick={() => setPackageDraft({ ...packageDraft, includes: packageDraft.includes.filter((_, itemIndex) => itemIndex !== index) })} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50">حذف قلم</button>
                        </div>)}
                        <button type="button" onClick={() => setPackageDraft({ ...packageDraft, includes: [...packageDraft.includes, { title: "", description: "" }] })} className="rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50">افزودن قلم</button>
                      </fieldset>
                      <Field label="توضیح قیمت"><TextArea required rows={3} maxLength={1000} value={packageDraft.pricingNote} onChange={(event) => setPackageDraft({ ...packageDraft, pricingNote: event.target.value })} /></Field>
                      <RelationPicker label="بسته‌های مرتبط" options={packageOptions.filter((item) => item.slug !== packageDraft.slug)} selected={packageDraft.relatedPackageSlugs} onChange={(relatedPackageSlugs) => setPackageDraft({ ...packageDraft, relatedPackageSlugs })} />
                      <div className="grid gap-4 sm:grid-cols-2">
                        <label className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-sm"><input type="checkbox" checked={packageDraft.featured} onChange={(event) => setPackageDraft({ ...packageDraft, featured: event.target.checked })} />نمایش در بسته‌های منتخب</label>
                        <label className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-sm"><input type="checkbox" checked={packageDraft.active} onChange={(event) => setPackageDraft({ ...packageDraft, active: event.target.checked })} />انتشار در سایت</label>
                      </div>
                      <details className="rounded-xl border border-blue-200 bg-blue-50/50 p-4">
                        <summary className="cursor-pointer text-sm font-bold text-blue-800">پیش‌نمایش محتوای صفحه</summary>
                        <div className="mt-4 rounded-xl bg-white p-5">
                          <p className="text-xs font-semibold text-blue-700">بستهٔ خدمات پارس نگار</p>
                          <h3 className="mt-2 text-xl font-black">{packageDraft.title || "عنوان بسته"}</h3>
                          <p className="mt-1 font-semibold text-blue-800">{packageDraft.tagline || "شعار بسته"}</p>
                          <p className="mt-2 text-sm leading-7 text-slate-600">{packageDraft.summary || "خلاصهٔ بسته در اینجا نمایش داده می‌شود."}</p>
                          {lines(packageDraft.idealFor).length > 0 && <><h4 className="mt-4 font-bold">این بسته مناسب شماست اگر</h4><ul className="mt-2 list-inside list-disc space-y-1 text-sm">{lines(packageDraft.idealFor).map((item, index) => <li key={index}>{item}</li>)}</ul></>}
                          {packageDraft.includes.length > 0 && <><h4 className="mt-4 font-bold">اقلام بسته</h4><ul className="mt-2 space-y-2">{packageDraft.includes.filter((item) => item.title || item.description).map((item, index) => <li key={index} className="rounded-lg bg-slate-50 p-3"><p className="font-semibold">{item.title || "عنوان قلم"}</p><p className="mt-1 text-sm text-slate-600">{item.description}</p></li>)}</ul></>}
                          <p className="mt-4 text-sm leading-7 text-slate-600">{packageDraft.pricingNote || "توضیح قیمت بسته"}</p>
                        </div>
                      </details>
                      <div className="flex justify-end"><button disabled={saving} className="rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-50">{saving ? "در حال ذخیره…" : "ذخیره بسته"}</button></div>
                    </form>
                  )}
                </section>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
