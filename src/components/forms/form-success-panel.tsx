import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

interface SubmissionDetail {
  label: string;
  value: string;
}

interface FormSuccessPanelProps {
  title: string;
  description: string;
  referenceId: string;
  details?: SubmissionDetail[];
  note: string;
  primaryAction: { label: string; href: string };
  secondaryAction?: { label: string; href: string };
  onReset?: () => void;
  resetLabel?: string;
}

export function FormSuccessPanel({
  title,
  description,
  referenceId,
  details = [],
  note,
  primaryAction,
  secondaryAction,
  onReset,
  resetLabel = "ثبت درخواست جدید",
}: FormSuccessPanelProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-xl border border-success/30 bg-white p-6 shadow-card sm:p-8"
    >
      <span className="flex size-14 items-center justify-center rounded-full bg-success-soft text-success">
        <CircleCheck className="size-7" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-xl font-bold text-foreground">{title}</h2>
      <p className="mt-2 text-sm leading-7 text-secondary-foreground">{description}</p>

      <dl className="mt-6 grid gap-x-6 gap-y-3 rounded-lg bg-muted/70 p-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs text-secondary-foreground">شماره پیگیری</dt>
          <dd className="mt-0.5 text-sm font-bold text-foreground" dir="ltr">
            {referenceId}
          </dd>
        </div>
        {details.map((detail) => (
          <div key={detail.label}>
            <dt className="text-xs text-secondary-foreground">{detail.label}</dt>
            <dd className="mt-0.5 text-sm font-medium text-foreground">
              {detail.value}
            </dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 rounded-lg border border-warning/30 bg-warning-soft/60 p-3 text-xs leading-6 text-warning">
        {note}
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <ButtonLink href={primaryAction.href}>{primaryAction.label}</ButtonLink>
        {secondaryAction ? (
          <ButtonLink href={secondaryAction.href} variant="secondary">
            {secondaryAction.label}
          </ButtonLink>
        ) : null}
        {onReset ? (
          <button
            type="button"
            onClick={onReset}
            className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            {resetLabel}
          </button>
        ) : null}
      </div>
      <p className="mt-4 text-xs text-secondary-foreground">
        برای مطالعه جزئیات همکاری می‌توانید{" "}
        <Link href="/process" className="font-semibold text-primary hover:underline">
          فرایند همکاری
        </Link>{" "}
        را ببینید.
      </p>
    </div>
  );
}
