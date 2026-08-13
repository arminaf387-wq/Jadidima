"use client";

import { AlertTriangle } from "lucide-react";
import { useEffect } from "react";

/**
 * دیالوگ تأیید عمومی — دقیقاً با همان زبان طراحی باکس‌های شیشه‌ای درفت
 * (glass-strong) تا با بقیه‌ی اپ یکدست باشد. برای مثال برای «آیا می‌خواهید
 * درفت را ریست کنید؟» استفاده می‌شود.
 */
export function ConfirmDialog({
  title,
  description,
  confirmLabel = "بله، ریست کن",
  cancelLabel = "انصراف",
  onConfirm,
  onCancel,
}: {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onCancel();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-4 backdrop-blur-sm"
      style={{ animation: "hero-pop 0.22s cubic-bezier(0.22,1,0.36,1)" }}
      onClick={onCancel}
    >
      <div
        role="alertdialog"
        aria-modal
        onClick={(e) => e.stopPropagation()}
        className="glass-strong w-full max-w-sm rounded-2xl p-5 text-center shadow-2xl sm:p-6"
      >
        <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full border border-destructive/30 bg-destructive/10">
          <AlertTriangle className="h-6 w-6 text-destructive" />
        </div>
        <h3 className="font-700 text-base text-foreground sm:text-lg">{title}</h3>
        {description && (
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">{description}</p>
        )}
        <div className="mt-5 flex items-center gap-2.5">
          <button
            onClick={onCancel}
            className="flex h-11 flex-1 cursor-pointer items-center justify-center rounded-xl border border-border bg-secondary/40 text-sm font-600 text-foreground transition hover:bg-secondary/60"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className="flex h-11 flex-1 cursor-pointer items-center justify-center rounded-xl bg-destructive text-sm font-600 text-destructive-foreground transition hover:brightness-110"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
