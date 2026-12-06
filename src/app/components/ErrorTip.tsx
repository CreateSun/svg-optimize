"use client";
import React, { useEffect } from "react";
import { CircleAlert, CircleCheck, X } from "lucide-react";

export type ToastMessage = { id: number; text: string; tone: "error" | "success" };

type ToastProps = {
  toast: ToastMessage | null;
  onClose: () => void;
};

/** Bottom-centre toast. Success closes after 2.2 s, errors after 6 s or on click. */
export default function Toast({ toast, onClose }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const ms = toast.tone === "success" ? 2200 : 6000;
    const timer = setTimeout(onClose, ms);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
      {toast && (
        <div
          key={toast.id}
          role={toast.tone === "error" ? "alert" : "status"}
          className="animate-toast-in pointer-events-auto flex max-w-md items-start gap-2.5 rounded-xl bg-gray-900 py-2.5 pl-3.5 pr-2 text-sm text-white shadow-[var(--shadow-pop)]"
        >
          {toast.tone === "error" ? (
            <CircleAlert size={16} className="mt-0.5 shrink-0 text-red-300" aria-hidden />
          ) : (
            <CircleCheck size={16} className="mt-0.5 shrink-0 text-emerald-300" aria-hidden />
          )}
          <span className="leading-5">{toast.text}</span>
          <button
            type="button"
            onClick={onClose}
            className="-my-0.5 ml-1 rounded-md p-1 text-white/60 transition hover:bg-white/10 hover:text-white"
            aria-label="Dismiss"
          >
            <X size={14} aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
