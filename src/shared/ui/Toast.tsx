"use client";

import { useEffect } from "react";

export type ToastTone = "ok" | "error";

type ToastProps = {
  message: string;
  tone: ToastTone;
  onDismiss: () => void;
  durationMs?: number;
};

export function Toast({
  message,
  tone,
  onDismiss,
  durationMs = 3200,
}: ToastProps) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(timer);
  }, [durationMs, message, onDismiss, tone]);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
      role="status"
      aria-live="polite"
    >
      <p
        className={
          tone === "ok"
            ? "pointer-events-auto max-w-md rounded border border-border bg-surface px-4 py-3 text-sm text-foreground shadow-md"
            : "pointer-events-auto max-w-md rounded border border-border bg-surface px-4 py-3 text-sm text-danger shadow-md"
        }
      >
        {message}
      </p>
    </div>
  );
}
