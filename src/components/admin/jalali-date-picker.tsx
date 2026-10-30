"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

interface JalaliDatePickerProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  required?: boolean;
  className?: string;
}

const jalaliParts = new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-latn", { year: "numeric", month: "numeric", day: "numeric" });
const jalaliDate = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { dateStyle: "medium" });
const jalaliMonth = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { month: "long", year: "numeric" });
const weekDays = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
const fullWeekDays = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];

function dateParts(date: Date) {
  const parts = jalaliParts.formatToParts(date);
  return {
    year: Number(parts.find((part) => part.type === "year")?.value),
    month: Number(parts.find((part) => part.type === "month")?.value),
    day: Number(parts.find((part) => part.type === "day")?.value),
  };
}

function fromIso(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : new Date();
}

function toIso(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function addDays(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

export default function JalaliDatePicker({ value, onChange, label, required = false, className = "" }: JalaliDatePickerProps) {
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => value ? fromIso(value) : new Date(2000, 0, 1));
  const rootRef = useRef<HTMLDivElement>(null);
  const selectedDate = value ? fromIso(value) : null;
  const currentParts = dateParts(viewDate);
  const monthStart = addDays(viewDate, 1 - currentParts.day);
  const startOffset = (monthStart.getDay() + 1) % 7;
  const days = Array.from({ length: 42 }, (_, index) => addDays(monthStart, index - startOffset));

  useEffect(() => {
    if (!open) return;
    function closeOnOutside(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutside);
    return () => document.removeEventListener("pointerdown", closeOnOutside);
  }, [open]);

  function moveMonth(amount: number) {
    setViewDate(addDays(viewDate, amount * 35));
  }

  function selectDate(date: Date) {
    onChange(toIso(date));
    setViewDate(date);
    setOpen(false);
  }

  return (
    <div ref={rootRef} className={`admin-jalali-picker ${className}`} onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}>
      <button
        type="button"
        className="admin-date-picker-trigger"
        aria-label={value ? `${label}: ${jalaliDate.format(selectedDate!)}` : `انتخاب ${label}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-required={required}
        onClick={() => {
          if (!open) setViewDate(value ? fromIso(value) : new Date());
          setOpen(!open);
        }}
      >
        <CalendarDays size={17} aria-hidden="true" />
        <span>{value ? jalaliDate.format(selectedDate!) : "انتخاب تاریخ"}</span>
      </button>
      {open && (
        <div className="admin-jalali-calendar" role="dialog" aria-label={`تقویم ${label}`}>
          <div className="admin-jalali-calendar-heading">
            <button type="button" aria-label="ماه بعد" onClick={() => moveMonth(1)}><ChevronLeft size={18} aria-hidden="true" /></button>
            <strong>{jalaliMonth.format(viewDate)}</strong>
            <button type="button" aria-label="ماه قبل" onClick={() => moveMonth(-1)}><ChevronRight size={18} aria-hidden="true" /></button>
          </div>
          <div className="admin-jalali-calendar-grid" role="group" aria-label={jalaliMonth.format(viewDate)}>
            {weekDays.map((day, index) => <span key={`${day}-${index}`} className="admin-jalali-weekday" aria-label={fullWeekDays[index]}>{day}</span>)}
            {days.map((date) => {
              const parts = dateParts(date);
              const isCurrentMonth = parts.year === currentParts.year && parts.month === currentParts.month;
              const isSelected = Boolean(selectedDate && toIso(selectedDate) === toIso(date));
              const isToday = toIso(date) === toIso(new Date());
              return <button
                type="button"
                key={toIso(date)}
                aria-label={jalaliDate.format(date)}
                aria-pressed={isSelected}
                className={`admin-jalali-day${isCurrentMonth ? "" : " is-outside"}${isToday ? " is-today" : ""}${isSelected ? " is-selected" : ""}`}
                onClick={() => selectDate(date)}
              >{parts.day.toLocaleString("fa-IR")}</button>;
            })}
          </div>
          <button type="button" className="admin-jalali-today" onClick={() => selectDate(new Date())}>امروز</button>
        </div>
      )}
    </div>
  );
}
