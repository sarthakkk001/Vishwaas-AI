import React from 'react'
import AccessibleButton from './AccessibleButton'

export default function ConfirmationDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  onConfirm,
  onCancel,
}) {
  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
    >
      <div className="hc-card bg-surface border border-borderline rounded-card max-w-lg w-full p-6 sm:p-8 shadow-elevated space-y-5">
        <h2 id="confirm-dialog-title" className="text-2xl font-bold text-ink">
          {title}
        </h2>
        <p className="text-lg text-muted hc-muted leading-relaxed">{message}</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-end">
          <AccessibleButton variant="outline" onClick={onCancel}>
            {cancelLabel}
          </AccessibleButton>
          <AccessibleButton variant={variant} onClick={onConfirm}>
            {confirmLabel}
          </AccessibleButton>
        </div>
      </div>
    </div>
  )
}
