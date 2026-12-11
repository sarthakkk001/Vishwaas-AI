import React from 'react'
import { useAccessibility } from '../context/AccessibilityContext'

export default function Logo({ size = 44, showText = true, light = false }) {
  const { t } = useAccessibility()

  return (
    <div className="inline-flex items-center gap-3 select-none min-w-0">
      <div
        className="rounded-2xl bg-pine flex items-center justify-center shrink-0 shadow-sm border border-[#244982]"
        style={{ width: size, height: size }}
      >
        <svg
          width={Math.round(size * 0.72)}
          height={Math.round(size * 0.72)}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M32 6L10 15.5V30.5C10 44.8 19.4 56.8 32 60C44.6 56.8 54 44.8 54 30.5V15.5L32 6Z"
            fill="#13294B"
            stroke="#7DD3FC"
            strokeWidth="3.2"
          />
          <circle cx="32" cy="23.5" r="4.6" fill="#FFFFFF" />
          <path
            d="M22.5 35L29 41.5L42.5 28"
            stroke="#7DD3FC"
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {showText && (
        <div className="leading-tight min-w-0">
          <div className={`font-extrabold text-lg sm:text-xl tracking-tight truncate ${light ? 'text-white' : 'text-pine'}`}>
            {t.brandName}
          </div>
          <div className={`hidden sm:block text-xs font-semibold truncate ${light ? 'text-blue-100' : 'text-teal'}`}>
            {t.tagline}
          </div>
        </div>
      )}
    </div>
  )
}
