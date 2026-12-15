import React from "react";
import { useStore } from "../context/StoreContext";

const toastConfig = {
  success: {
    icon: "check",
    color: "text-emerald-700",
    bg: "bg-emerald-50",
  },
  error: {
    icon: "close",
    color: "text-red-700",
    bg: "bg-red-50",
  },
  info: {
    icon: "info",
    color: "text-secondary",
    bg: "bg-surface-container",
  },
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useStore();

  if (!toasts.length) return null;

  return (
    <div
      className="fixed bottom-6 right-6 z-[100] flex w-[calc(100%-3rem)] max-w-[340px] flex-col gap-2.5 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const config = toastConfig[toast.type] || toastConfig.info;

        return (
          <div
            key={toast.id}
            role={toast.type === "error" ? "alert" : "status"}
            className="flex items-center gap-3 rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-3.5 shadow-md pointer-events-auto animate-[toastIn_0.25s_ease-out]"
          >
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${config.bg} ${config.color}`}
            >
              <span className="material-symbols-outlined text-[19px]">
                {config.icon}
              </span>
            </span>

            <p className="min-w-0 flex-1 font-body-sm text-sm leading-relaxed text-on-surface">
              {toast.message}
            </p>

            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-on-surface-variant/60 transition-colors hover:bg-surface-container hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-[17px]">
                close
              </span>
            </button>
          </div>
        );
      })}

      <style>{`
        @keyframes toastIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
