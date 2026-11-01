"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, CircleAlert, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";
import styles from "./notify.module.css";

type ToastKind = "success" | "error" | "info";

interface ToastItem {
  id: number;
  kind: ToastKind;
  title: string;
  message?: string;
}

interface NotifyApi {
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
  busy: (message?: string) => void;
  idle: () => void;
}

const NotifyContext = createContext<NotifyApi | null>(null);

let toastId = 0;

export function NotifyProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [busyMessage, setBusyMessage] = useState<string | null>(null);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback((kind: ToastKind, title: string, message?: string) => {
    const id = ++toastId;
    setToasts((current) => [...current.slice(-2), { id, kind, title, message }]);
    window.setTimeout(() => dismiss(id), kind === "error" ? 7000 : 4800);
  }, [dismiss]);

  const api = useMemo<NotifyApi>(
    () => ({
      success: (title, message) => push("success", title, message),
      error: (title, message) => push("error", title, message),
      info: (title, message) => push("info", title, message),
      busy: (message = "لطفاً صبر کنید…") => setBusyMessage(message),
      idle: () => setBusyMessage(null),
    }),
    [push],
  );

  return (
    <NotifyContext value={api}>
      {children}
      {busyMessage ? (
        <div className={styles.busy} role="alert" aria-live="assertive" aria-busy="true">
          <div className={styles.busyCard}>
            <span className={styles.busySpin} aria-hidden="true" />
            <p className={styles.busyText}>{busyMessage}</p>
          </div>
        </div>
      ) : null}
      <div className={styles.stack} aria-live="polite" aria-relevant="additions">
        {toasts.map((toast) => {
          const Icon = toast.kind === "success" ? CheckCircle2 : toast.kind === "error" ? CircleAlert : Info;
          return (
            <div
              key={toast.id}
              className={cn(
                styles.toast,
                toast.kind === "success" && styles.toastSuccess,
                toast.kind === "error" && styles.toastError,
                toast.kind === "info" && styles.toastInfo,
              )}
              role={toast.kind === "error" ? "alert" : "status"}
            >
              <span className={styles.icon} aria-hidden="true">
                <Icon className="size-[1.15rem]" />
              </span>
              <div className={styles.copy}>
                <p className={styles.title}>{toast.title}</p>
                {toast.message ? <p className={styles.message}>{toast.message}</p> : null}
              </div>
              <button type="button" className={styles.close} aria-label="بستن اعلان" onClick={() => dismiss(toast.id)}>
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </NotifyContext>
  );
}

export function useNotify() {
  const value = useContext(NotifyContext);
  if (!value) {
    throw new Error("useNotify must be used within NotifyProvider");
  }
  return value;
}

/** Optional access when a provider may be missing (e.g. isolated tests). */
export function useOptionalNotify() {
  return useContext(NotifyContext);
}

export async function withRequestNotify<T extends { ok: boolean; message: string }>(
  notify: NotifyApi | null | undefined,
  action: () => Promise<T>,
  labels: {
    busy?: string;
    successTitle?: string;
    errorTitle?: string;
  } = {},
): Promise<T> {
  notify?.busy(labels.busy ?? "در حال ارسال درخواست…");
  try {
    const result = await action();
    if (result.ok) {
      notify?.success(labels.successTitle ?? "درخواست ثبت شد", result.message);
    } else {
      notify?.error(labels.errorTitle ?? "ثبت درخواست ممکن نشد", result.message);
    }
    return result;
  } catch (error) {
    notify?.error(labels.errorTitle ?? "ثبت درخواست ممکن نشد", "ارتباط برقرار نشد. دوباره تلاش کنید.");
    throw error;
  } finally {
    notify?.idle();
  }
}
