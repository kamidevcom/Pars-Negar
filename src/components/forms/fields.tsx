"use client";

import { useId } from "react";
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface FieldShellProps {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  optional?: boolean;
  htmlFor?: string;
  children: (ids: { fieldId: string; describedBy: string | undefined }) => ReactNode;
}

function FieldShell({ label, error, hint, required, optional, htmlFor, children }: FieldShellProps) {
  const autoId = useId();
  const fieldId = htmlFor ?? autoId;
  const errorId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;
  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") ||
    undefined;

  return (
    <div className="flex flex-col">
      <label htmlFor={fieldId} className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
        <span>
          {label}
          {required ? (
            <span className="ms-1 text-danger" aria-hidden="true">
              *
            </span>
          ) : null}
        </span>
        {optional ? (
          <span className="text-xs font-medium text-secondary-foreground">اختیاری</span>
        ) : null}
      </label>
      <div className="mt-1.5">{children({ fieldId, describedBy })}</div>
      {hint ? (
        <p id={hintId} className="mt-1 text-xs leading-6 text-secondary-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-xs font-medium leading-6 text-danger"
        >
          <AlertCircle className="mt-1 size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function controlClasses(hasError: boolean, className?: string): string {
  return cn(
    "w-full rounded-lg border bg-white text-sm text-foreground transition-colors placeholder:text-secondary-foreground/60",
    "focus:outline-none focus:ring-2",
    "disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-70",
    hasError
      ? "border-danger focus:border-danger focus:ring-danger/25"
      : "border-border-strong focus:border-accent focus:ring-accent/25",
    className,
  );
}

interface TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "className"> {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  optional?: boolean;
  className?: string;
}

export function TextField({
  label,
  error,
  hint,
  required,
  optional,
  className,
  ...inputProps
}: TextFieldProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} required={required} optional={optional} htmlFor={inputProps.id}>
      {({ fieldId, describedBy }) => (
        <input
          {...inputProps}
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={controlClasses(Boolean(error), cn("h-11 px-3.5", className))}
        />
      )}
    </FieldShell>
  );
}

interface TextAreaFieldProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "className"> {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  optional?: boolean;
  className?: string;
}

export function TextAreaField({
  label,
  error,
  hint,
  required,
  optional,
  className,
  ...textareaProps
}: TextAreaFieldProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} required={required} optional={optional} htmlFor={textareaProps.id}>
      {({ fieldId, describedBy }) => (
        <textarea
          {...textareaProps}
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={controlClasses(Boolean(error), cn("min-h-32 px-3.5 py-2.5 leading-7", className))}
        />
      )}
    </FieldShell>
  );
}

interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "className" | "children"> {
  label: string;
  options: SelectOption[];
  placeholderOption?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  optional?: boolean;
  className?: string;
}

export function SelectField({
  label,
  options,
  placeholderOption,
  error,
  hint,
  required,
  optional,
  className,
  ...selectProps
}: SelectFieldProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} required={required} optional={optional} htmlFor={selectProps.id}>
      {({ fieldId, describedBy }) => (
        <select
          {...selectProps}
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={controlClasses(Boolean(error), cn("h-11 px-3", className))}
        >
          {placeholderOption ? <option value="">{placeholderOption}</option> : null}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </FieldShell>
  );
}

interface CheckboxFieldProps {
  label: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
  required?: boolean;
  id?: string;
}

export function CheckboxField({
  label,
  checked,
  onChange,
  error,
  required,
  id,
}: CheckboxFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const errorId = `${fieldId}-error`;

  return (
    <div className="flex flex-col">
      <div className="flex items-start gap-2.5">
        <input
          id={fieldId}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            "mt-1 size-4.5 shrink-0 rounded border-border-strong text-primary accent-primary",
            "focus:outline-none focus:ring-2 focus:ring-accent/30",
            error && "outline outline-1 outline-danger",
          )}
        />
        <label htmlFor={fieldId} className="text-sm leading-7 text-secondary-foreground">
          {label}
          {required ? (
            <span className="ms-1 text-danger" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
      </div>
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-xs font-medium leading-6 text-danger"
        >
          <AlertCircle className="mt-1 size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

interface RadioGroupFieldProps {
  legend: string;
  name: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  className?: string;
}

export function RadioGroupField({
  legend,
  name,
  options,
  value,
  onChange,
  error,
  required,
  className,
}: RadioGroupFieldProps) {
  const groupId = useId();
  const errorId = `${groupId}-error`;

  return (
    <fieldset className={className} aria-describedby={error ? errorId : undefined}>
      <legend className="text-sm font-semibold text-foreground">
        {legend}
        {required ? (
          <span className="ms-1 text-danger" aria-hidden="true">
            *
          </span>
        ) : null}
      </legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => {
          const optionId = `${groupId}-${option.value}`;
          const isChecked = value === option.value;
          return (
            <label
              key={option.value}
              htmlFor={optionId}
              className={cn(
                "inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2.5 text-sm transition-colors",
                isChecked
                  ? "border-primary bg-primary-soft font-semibold text-primary"
                  : "border-border-strong bg-white text-secondary-foreground hover:border-primary/50",
              )}
            >
              <input
                id={optionId}
                type="radio"
                name={name}
                value={option.value}
                checked={isChecked}
                onChange={() => onChange(option.value)}
                className="size-4 accent-primary"
              />
              {option.label}
            </label>
          );
        })}
      </div>
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-xs font-medium leading-6 text-danger"
        >
          <AlertCircle className="mt-1 size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
