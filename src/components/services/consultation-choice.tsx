"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { ChevronDown, Phone } from "lucide-react";
import { usePrimaryPhone } from "@/components/layout/site-contact-context";
import { buttonClasses, type ButtonSize } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ConsultationChoiceProps {
  label?: string;
  requestHref?: string;
  size?: ButtonSize;
  className?: string;
}

export function ConsultationChoice({
  label = "مشاوره پیش از انتخاب",
  requestHref = "/consultation",
  size = "md",
  className,
}: ConsultationChoiceProps) {
  const phone = usePrimaryPhone();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const optionsId = useId();

  return (
    <div
      ref={wrapperRef}
      data-consultation-choice
      className={cn("relative", open ? "z-30" : "z-10")}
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
        aria-controls={optionsId}
        onClick={() => setOpen((value) => !value)}
        className={buttonClasses(
          "secondary",
          size,
          cn("catalog-action-secondary w-full justify-between gap-2", className),
        )}
      >
        <span>{label}</span>
        <ChevronDown
          className={cn("size-4 shrink-0 transition-transform", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>
      <div className="absolute start-0 bottom-full z-50 w-64 max-w-[calc(100vw-2rem)] pb-2" hidden={!open}>
        <div
          id={optionsId}
          role="group"
          aria-label="روش دریافت مشاوره"
          className="overflow-hidden rounded-xl border border-border bg-white p-1.5 shadow-card-hover"
        >
          {phone?.href ? (
            <a
              href={phone.href}
              data-ga-location="consultation_choice"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-primary-soft hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
            >
              <Phone className="size-4 text-primary" aria-hidden="true" />
              <bdi className="text-lg font-bold tracking-wide text-primary">
                {phone.value}
              </bdi>
            </a>
          ) : null}
          <Link
            href={requestHref}
            onClick={() => setOpen(false)}
            className="flex min-h-11 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-primary-soft hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
          >
            ثبت درخواست مشاوره
          </Link>
        </div>
      </div>
    </div>
  );
}
