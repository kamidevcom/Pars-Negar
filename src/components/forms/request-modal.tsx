"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";

export function RequestModal({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") router.back(); };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKeyDown); document.body.style.overflow = ""; };
  }, [router]);

  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-2 backdrop-blur-sm sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) router.back(); }}>
    <section role="dialog" aria-modal="true" aria-label="ثبت درخواست پروژه" className="relative h-full w-full max-w-6xl overflow-y-auto rounded-2xl bg-white shadow-2xl sm:h-[92vh]">
      <button type="button" onClick={() => router.back()} aria-label="بستن فرم درخواست" className="sticky top-3 z-[110] float-left mr-3 mt-3 grid size-10 place-items-center rounded-full border border-slate-200 bg-white/95 text-slate-700 shadow-lg transition hover:rotate-90 hover:bg-blue-50"><X size={20}/></button>
      {children}
    </section>
  </div>;
}
