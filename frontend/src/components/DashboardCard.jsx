import React from 'react'

export default function DashboardCard({
  title,
  description,
  icon: Icon,
  accent = 'navy',
  actionLabel,
  onAction,
  badge = null,
  children,
  className = '',
}) {
  const accentStyle =
    accent === 'teal'
      ? 'bg-teal/12 text-teal border-teal/20'
      : accent === 'safe'
      ? 'bg-safe/12 text-safe border-safe/20'
      : accent === 'warning'
      ? 'bg-warning/15 text-[#9a6308] border-warning/30'
      : 'bg-softblue text-navy border-navy/15'

  return (
    <section
      className={`hc-card bg-surface border border-borderline rounded-card p-6 shadow-card hover:shadow-elevated hover:border-navy/25 transition-all flex flex-col justify-between gap-4 ${className}`}
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          {Icon && (
            <div className={`w-14 h-14 rounded-2xl border inline-flex items-center justify-center ${accentStyle}`}>
              <Icon className="w-7 h-7" aria-hidden="true" />
            </div>
          )}
          {badge}
        </div>
        {title && <h2 className="text-xl sm:text-2xl font-bold text-ink mb-2">{title}</h2>}
        {description && <p className="text-muted hc-muted text-base sm:text-lg leading-relaxed">{description}</p>}
        {children}
      </div>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-2 w-full min-h-[52px] px-5 py-3 rounded-btn bg-navy text-white font-semibold text-lg hover:bg-[#102c48] transition-colors flex items-center justify-center gap-2 shadow-sm"
        >
          <span>{actionLabel}</span>
        </button>
      )}
    </section>
  )
}
