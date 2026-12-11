import React from 'react'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { useToast } from '../context/ToastContext'

export default function ToastContainer() {
  const { toasts, removeToast } = useToast()

  if (!toasts.length) return null

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 right-4 z-50 flex flex-col gap-3 max-w-md w-[calc(100%-2rem)]"
    >
      {toasts.map((toast) => {
        const isError = toast.type === 'error'
        const isSuccess = toast.type === 'success'
        const Icon = isError ? AlertCircle : isSuccess ? CheckCircle2 : Info

        return (
          <div
            key={toast.id}
            role="status"
            className={`rounded-2xl border px-4 py-3.5 shadow-elevated flex items-start gap-3 ${
              isError
                ? 'bg-[#FDECEF] border-danger/40 text-danger'
                : isSuccess
                ? 'bg-[#E9F7F1] border-safe/40 text-safe'
                : 'bg-white border-navy/25 text-ink'
            }`}
          >
            <Icon className="w-5 h-5 shrink-0 mt-0.5" />
            <p className="text-base font-semibold flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Close notification"
              className="p-1 rounded-lg hover:bg-black/5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
