"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

interface MoneyInputProps {
  value: string;
  onChange: (value: string) => void;
  min?: number;
  max?: number;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  id?: string;
  placeholder?: string;
  onFocus?: () => void;
}

const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
const digitMap: Record<string, string> = {
  "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4", "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9",
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
};

function digits(value: string) {
  return [...value].map((character) => digitMap[character] ?? character).join("").replace(/\D/g, "");
}

function formatted(value: string) {
  const raw = digits(value);
  if (!raw) return "";
  return raw.replace(/\B(?=(\d{3})+(?!\d))/g, "٬").replace(/\d/g, (digit) => persianDigits[Number(digit)]);
}

function validationMessage(value: string, min?: number, max?: number) {
  const raw = digits(value);
  if (!raw) return "";
  const amount = Number(raw);
  if (min !== undefined && amount < min) return `مبلغ باید حداقل ${min.toLocaleString("fa-IR")} باشد.`;
  if (max !== undefined && amount > max) return `مبلغ نباید از ${max.toLocaleString("fa-IR")} بیشتر باشد.`;
  return "";
}

export default function MoneyInput({ value, onChange, min, max, required = false, disabled = false, className = "", id, placeholder, onFocus }: MoneyInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingDigitOffset = useRef<number | null>(null);
  const displayValue = formatted(value);

  useLayoutEffect(() => {
    if (pendingDigitOffset.current === null || !inputRef.current) return;
    const targetDigit = pendingDigitOffset.current;
    let digitCount = 0;
    let position = 0;
    for (const character of inputRef.current.value) {
      position += character.length;
      if (/\d|[۰-۹٠-٩]/.test(character)) digitCount++;
      if (digitCount >= targetDigit) break;
    }
    inputRef.current.setSelectionRange(targetDigit === 0 ? 0 : position, targetDigit === 0 ? 0 : position);
    pendingDigitOffset.current = null;
  });

  useEffect(() => {
    inputRef.current?.setCustomValidity(validationMessage(value, min, max));
  }, [max, min, value]);

  return <input
    ref={inputRef}
    id={id}
    type="text"
    inputMode="numeric"
    dir="ltr"
    autoComplete="off"
    required={required}
    disabled={disabled}
    value={displayValue}
    placeholder={placeholder}
    className={className}
    onFocus={onFocus}
    onChange={(event) => {
      const input = event.currentTarget;
      pendingDigitOffset.current = digits(input.value.slice(0, input.selectionStart ?? input.value.length)).length;
      const raw = digits(input.value);
      input.setCustomValidity(validationMessage(raw, min, max));
      onChange(raw);
    }}
  />;
}
