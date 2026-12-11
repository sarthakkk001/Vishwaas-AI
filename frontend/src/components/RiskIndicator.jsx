import React from 'react'
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react'
import { useAccessibility } from '../context/AccessibilityContext'

export default function RiskIndicator({ level = 'medium', compact = false }) {
  const { t } = useAccessibility()

  const LEVEL_CONFIG = {
    low: {
      label: compact ? t.risk.lowShort : t.risk.low,
      bg: 'bg-[#E9F9EE]',
      border: 'border-safe/40',
      text: 'text-safe',
      Icon: CheckCircle2,
    },
    medium: {
      label: compact ? t.risk.mediumShort : t.risk.medium,
      bg: 'bg-[#FFF6E5]',
      border: 'border-warning/50',
      text: 'text-[#8F5906]',
      Icon: AlertTriangle,
    },
    high: {
      label: compact ? t.risk.highShort : t.risk.high,
      bg: 'bg-[#FDECEF]',
      border: 'border-danger/45',
      text: 'text-danger',
      Icon: ShieldAlert,
    },
  }

  const cfg = LEVEL_CONFIG[level] || LEVEL_CONFIG.medium
  const { Icon } = cfg

  return (
    <div
      role="status"
      className={`inline-flex items-center gap-2 rounded-full border ${cfg.bg} ${cfg.border} ${cfg.text} ${
        compact ? 'px-3 py-1 text-xs font-extrabold uppercase' : 'px-5 py-2.5 text-base sm:text-lg font-bold'
      }`}
    >
      <Icon className={compact ? 'w-4 h-4 shrink-0' : 'w-6 h-6 shrink-0'} aria-hidden="true" />
      <span>{cfg.label}</span>
    </div>
  )
}
