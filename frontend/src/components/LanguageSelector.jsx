import React from 'react'
import { Globe } from 'lucide-react'
import { LANGUAGES } from '../i18n/translations'
import { useAccessibility } from '../context/AccessibilityContext'

export default function LanguageSelector({ compact = false }) {
  const { prefs, updatePreferences } = useAccessibility()

  return (
    <div className="inline-flex items-center gap-2">
      {!compact && <Globe className="w-5 h-5 text-navy shrink-0" aria-hidden="true" />}
      <label htmlFor="vishwaas-lang-select" className="sr-only">
        Select Language
      </label>
      <select
        id="vishwaas-lang-select"
        aria-label="Select Language"
        value={prefs.language}
        onChange={(e) => updatePreferences({ language: e.target.value })}
        className="min-h-[44px] rounded-xl border border-borderline bg-white px-3 py-1.5 text-base font-semibold text-ink cursor-pointer"
      >
        {LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.nativeLabel}
          </option>
        ))}
      </select>
    </div>
  )
}
