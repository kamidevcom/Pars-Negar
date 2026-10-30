"use client";

import { Children, isValidElement, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search } from "lucide-react";

interface OptionProps { value?: string; disabled?: boolean; children?: ReactNode }
interface SelectOption { value: string; label: string; disabled: boolean }
interface AdminSelectProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onChange?: (event: { target: { value: string } }) => void;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  required?: boolean;
  searchable?: boolean;
  id?: string;
  ariaLabel?: string;
  "aria-label"?: string;
  placeholder?: string;
  resetAfterSelect?: boolean;
}

function plainText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(plainText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return plainText(node.props.children);
  return "";
}

export default function AdminSelect({ value, defaultValue, onValueChange, onChange, children, className = "", disabled = false, required = false, searchable = false, id, ariaLabel, "aria-label": nativeAriaLabel, placeholder, resetAfterSelect = false }: AdminSelectProps) {
  const generatedId = useId();
  const listboxId = `${generatedId}-options`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue ?? "");
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0 });
  const selectedValue = value ?? uncontrolledValue;
  const options = useMemo(() => Children.toArray(children)
    .filter((child): child is ReactElement<OptionProps> => isValidElement<OptionProps>(child) && child.type === "option")
    .map((child) => ({ value: child.props.value ?? plainText(child.props.children), label: plainText(child.props.children), disabled: Boolean(child.props.disabled) })), [children]);
  const selected = options.find((option) => option.value === selectedValue);
  const filteredOptions = searchable && query.trim()
    ? options.filter((option) => option.label.toLocaleLowerCase("fa").includes(query.trim().toLocaleLowerCase("fa")) || option.value.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
    : options;

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return;
    function updatePosition() {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const width = Math.min(rect.width, window.innerWidth - 16);
      const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
      const estimatedHeight = Math.min(310, Math.max(90, filteredOptions.length * 42 + (searchable ? 54 : 12)));
      const below = window.innerHeight - rect.bottom;
      const top = below >= estimatedHeight || rect.top < estimatedHeight ? rect.bottom + 6 : rect.top - estimatedHeight - 6;
      setPosition({ top, left, width });
    }
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [filteredOptions.length, open, searchable]);

  useEffect(() => {
    if (!open) return;
    if (searchable) searchRef.current?.focus();
    function closeOnOutside(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node) && !popoverRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutside);
    return () => document.removeEventListener("pointerdown", closeOnOutside);
  }, [open, searchable]);

  function choose(option: SelectOption) {
    if (option.disabled) return;
    onValueChange?.(option.value);
    onChange?.({ target: { value: option.value } });
    if (value === undefined) setUncontrolledValue(resetAfterSelect ? defaultValue ?? "" : option.value);
    setQuery("");
    setOpen(false);
  }

  const layoutClasses = className.split(/\s+/).filter((className) => !/^(rounded|border|bg-|p[trblxy]?-|font-|text-(xs|sm|base|lg|xl)|disabled:)/.test(className)).join(" ");
  const portalTarget = typeof document === "undefined" ? null : rootRef.current?.closest(".admin-workspace") ?? document.body;

  return (
    <div ref={rootRef} className={`admin-select ${layoutClasses}`}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-label={ariaLabel ?? nativeAriaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-required={required}
        aria-disabled={disabled}
        disabled={disabled}
        className="admin-select-trigger"
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); setOpen(true); }
          if (event.key === "Escape") setOpen(false);
        }}
      >
        <span className={!selected || !selected.value ? "admin-select-placeholder" : ""}>{selected?.label ?? placeholder ?? "انتخاب کنید"}</span>
        <ChevronDown size={17} aria-hidden="true" />
      </button>
      {required && <input
        className="admin-select-validation"
        type="text"
        tabIndex={-1}
        aria-hidden="true"
        required
        disabled={disabled}
        value={selectedValue}
        onChange={() => undefined}
        onInvalid={(event) => { event.preventDefault(); triggerRef.current?.focus(); setOpen(true); }}
      />}
      {open && portalTarget && createPortal(<div ref={popoverRef} className="admin-select-popover" style={{ top: position.top, left: position.left, width: position.width }}>
        {searchable && <div className="admin-select-search"><Search size={16} aria-hidden="true" /><input ref={searchRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="جست‌وجو در گزینه‌ها" aria-label="جست‌وجو در گزینه‌ها" /></div>}
        <div id={listboxId} role="listbox" aria-label={ariaLabel ?? nativeAriaLabel ?? "گزینه‌ها"} className="admin-select-options">
          {filteredOptions.map((option) => <button
            type="button"
            role="option"
            aria-selected={selectedValue === option.value}
            key={option.value}
            disabled={option.disabled}
            className="admin-select-option"
            onClick={() => choose(option)}
          ><span>{option.label}</span>{selectedValue === option.value && <Check size={16} aria-hidden="true" />}</button>)}
          {filteredOptions.length === 0 && <p className="admin-select-empty">موردی پیدا نشد.</p>}
        </div>
      </div>, portalTarget)}
    </div>
  );
}
