import React, { createContext, useCallback, useContext, useState } from 'react';
import { X } from 'lucide-react';
import type { PageKey } from '../types/portal';

interface ToastAction {
  label: string;
  onClick: () => void;
}

interface ToastState {
  id: number;
  message: string;
  variant: 'info' | 'success' | 'error';
  action?: ToastAction;
}

interface ToastContextValue {
  showToast: (
    message: string,
    options?: {
      variant?: 'info' | 'success' | 'error';
      actionLabel?: string;
      onAction?: () => void;
      navigateTo?: PageKey;
    }
  ) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const ToastProvider: React.FC<{
  onNavigate: (page: PageKey) => void;
  children: React.ReactNode;
}> = ({ onNavigate, children }) => {
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback(
    (
      message: string,
      options?: {
        variant?: 'info' | 'success' | 'error';
        actionLabel?: string;
        onAction?: () => void;
        navigateTo?: PageKey;
      }
    ) => {
      const id = Date.now();
      const action: ToastAction | undefined =
        options?.actionLabel && (options.onAction || options.navigateTo)
          ? {
              label: options.actionLabel,
              onClick: () => {
                setToast(null);
                if (options.onAction) options.onAction();
                else if (options.navigateTo) onNavigate(options.navigateTo);
              },
            }
          : undefined;

      setToast({
        id,
        message,
        variant: options?.variant || 'info',
        action,
      });

      window.setTimeout(() => {
        setToast((current) => (current?.id === id ? null : current));
      }, 5000);
    },
    [onNavigate]
  );

  const variantClasses =
    toast?.variant === 'success'
      ? 'bg-emerald-900 text-white border-emerald-700'
      : toast?.variant === 'error'
      ? 'bg-red-900 text-white border-red-700'
      : 'bg-slate-900 text-white border-slate-700';

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-[60] max-w-sm w-[calc(100vw-2.5rem)] rounded-xl border shadow-lg px-4 py-3.5 flex items-start justify-between gap-3 ${variantClasses}`}
        >
          <div className="space-y-1.5 text-sm">
            <p className="leading-snug">{toast.message}</p>
            {toast.action && (
              <button
                type="button"
                onClick={toast.action.onClick}
                className="inline-block text-xs font-semibold underline text-sky-200 hover:text-white cursor-pointer"
              >
                {toast.action.label}
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Close notification"
            className="p-1 text-white/75 hover:text-white shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </ToastContext.Provider>
  );
};

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
