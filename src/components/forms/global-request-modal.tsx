"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { X, LoaderCircle, ClipboardList, MessagesSquare } from "lucide-react";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { ConsultationForm } from "@/components/forms/consultation-form";
import type { Package, Service, ServiceCategory } from "@/lib/types";
import styles from "./global-request-modal.module.css";

type ModalState = { kind: "request" | "consultation"; search: string } | null;
type Options = { categories: ServiceCategory[]; services: Service[]; packages: Pick<Package, "slug" | "title" | "includes">[]; businessTypes: string[]; industries?: { slug: string; title: string }[] };

export function GlobalRequestModal() {
  const pathname = usePathname();
  const [modal, setModal] = useState<ModalState>(null);
  const [options, setOptions] = useState<Options | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.target === "_blank") return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      const kind = url.pathname === "/request" ? "request" : url.pathname === "/consultation" ? "consultation" : null;
      if (!kind) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      setModal({ kind, search: url.search });
      setLoadError("");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => { setModal(null); }, [pathname]);
  useEffect(() => {
    if (!modal) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setModal(null); };
    document.addEventListener("keydown", onKey);
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = oldOverflow; };
  }, [modal]);
  useEffect(() => {
    if (!modal || options || loading || loadError) return;
    setLoading(true);
    fetch("/api/public/request-options").then(async (response) => {
      if (!response.ok) throw new Error("بارگذاری فرم ممکن نشد. دوباره تلاش کنید.");
      setOptions(await response.json() as Options);
    }).catch((error: unknown) => setLoadError(error instanceof Error ? error.message : "بارگذاری فرم ممکن نشد.")).finally(() => setLoading(false));
  }, [modal, options, loading, loadError]);

  if (!modal) return null;
  const params = new URLSearchParams(modal.search);
  const selectedServiceSlugs = (params.get("services") ?? "").split(",").filter((slug) => options?.services.some((service) => service.slug === slug)).slice(0, 30);
  const selectedPackageSlugs = (params.get("packages") ?? "").split(",").filter(Boolean).slice(0, 10);
  const cartPackages = options?.packages.filter((item) => selectedPackageSlugs.includes(item.slug)) ?? [];
  const serviceSlug = params.get("service") ?? undefined;
  const packageSlug = params.get("package");
  const pkg = options?.packages.find((item) => item.slug === packageSlug);
  const industry = options?.industries?.find((item) => item.slug === params.get("industry"));
  const diagnosisParams = Object.fromEntries(["stage", "goals", "assets", "picked"].map((key) => [key, params.get(key) ?? undefined]));

  return <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/60 p-2 backdrop-blur-sm sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="global-request-title" className={`${styles.dialog} relative max-h-[96vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-blue-100 bg-white shadow-2xl sm:max-h-[92vh]`}>
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-blue-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-8">
        <span className="grid size-10 place-items-center rounded-xl bg-blue-50 text-blue-700">{modal.kind === "request" ? <ClipboardList size={20}/> : <MessagesSquare size={20}/>}</span>
        <div className="flex-1"><h2 id="global-request-title" className="font-extrabold text-blue-950">{modal.kind === "request" ? "ثبت درخواست پروژه" : "درخواست مشاوره"}</h2><p className="mt-1 text-xs text-slate-500">نیازتان را بگویید تا مسیر مناسب را بررسی کنیم.</p></div>
        <button onClick={() => setModal(null)} aria-label="بستن فرم" className="grid size-10 place-items-center rounded-full border border-slate-200 text-slate-600 transition hover:rotate-90 hover:bg-blue-50"><X size={19}/></button>
      </header>
      <div className="p-5 sm:p-8">
        {loading && <div className="flex items-center justify-center gap-2 py-16 text-sm text-blue-800"><LoaderCircle className="animate-spin" size={20}/>در حال آماده‌سازی فرم…</div>}
        {loadError && <div role="alert" className="rounded-xl bg-red-50 p-5 text-sm text-red-700">{loadError}<button className="ms-2 font-bold underline" onClick={() => { setOptions(null); setLoading(false); setLoadError(""); }}>تلاش دوباره</button></div>}
        {options && modal.kind === "request" && <InquiryForm key={`${modal.search}-${modal.kind}`} categories={options.categories} services={options.services} businessTypes={options.businessTypes} industryOptions={options.industries} initialBusinessType={industry?.title} initialDiagnosisParams={diagnosisParams} initialServiceSlug={serviceSlug} initialSelectedServiceSlugs={selectedServiceSlugs} initialCartPackages={cartPackages} initialPackage={pkg}/>}
        {options && modal.kind === "consultation" && <ConsultationForm key={modal.kind} businessTypes={options.businessTypes}/>}
      </div>
    </section>
  </div>;
}
