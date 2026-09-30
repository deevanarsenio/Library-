'use client';
import { useState, useEffect } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

let toastSubscriber = null;

export function showToast(message, type = 'success', title = '') {
  if (toastSubscriber) {
    toastSubscriber({ message, type, title, id: Date.now() });
  }
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    toastSubscriber = (newToast) => {
      setToasts((prev) => [...prev, newToast]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
      }, 4500);
    };

    return () => {
      toastSubscriber = null;
    };
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none max-w-sm w-full">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isWarning = toast.type === 'warning';
        const isError = toast.type === 'error';

        const bgBorder = isSuccess
          ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-100 shadow-glow-emerald'
          : isWarning
          ? 'bg-amber-950/90 border-amber-500/50 text-amber-100 shadow-glow-amber'
          : isError
          ? 'bg-rose-950/90 border-rose-500/50 text-rose-100 shadow-glow-rose'
          : 'bg-indigo-950/90 border-indigo-500/50 text-indigo-100 shadow-glow';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto p-4 rounded-xl border backdrop-blur-md shadow-lg transition-all duration-300 flex items-start gap-3 transform translate-y-0 opacity-100 ${bgBorder}`}
          >
            <div className="mt-0.5 flex-shrink-0">
              {isSuccess && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
              {isWarning && <AlertTriangle className="w-5 h-5 text-amber-400" />}
              {isError && <XCircle className="w-5 h-5 text-rose-400" />}
              {!isSuccess && !isWarning && !isError && <Info className="w-5 h-5 text-indigo-400" />}
            </div>
            <div className="flex-1 text-sm">
              {toast.title && <h4 className="font-semibold text-white mb-0.5">{toast.title}</h4>}
              <p className="opacity-90 leading-snug">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-white p-1 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
