import React from 'react'
import { Contrast, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { LANGUAGES } from '../i18n/translations'
import { useAccessibility } from '../context/AccessibilityContext'

export default function AccessibilityToolbar({ readText = '' }) {
  const {
    prefs,
    t,
    isSpeaking,
    updatePreferences,
    readAloud,
    stopAloud,
  } = useAccessibility()

  const cycleTextSize = () => {
    const order = ['normal', 'large', 'xlarge']
    const idx = order.indexOf(prefs.font_scale)
    const next = order[(idx + 1) % order.length]
    updatePreferences({ font_scale: next })
  }

  const textBadge =
    prefs.font_scale === 'xlarge' ? 'A++' : prefs.font_scale === 'large' ? 'A+' : 'A'

  const handleReadPage = () => {
    const content =
      readText ||
      document.querySelector('main')?.innerText?.slice(0, 1400) ||
      `${t.brandName}. ${t.tagline}`
    readAloud(content, t.a11y.speakingActive)
  }

  return (
    <div
      role="region"
      aria-label="Accessibility controls"
      className="flex flex-wrap items-center gap-2"
    >
      {/* Pill Language Switcher: हिंदी | मराठी | EN */}
      <div className="inline-flex items-center rounded-full border border-borderline bg-[#F6F8F7] p-1">
        {LANGUAGES.map((lang) => {
          const active = prefs.language === lang.code
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => updatePreferences({ language: lang.code })}
              aria-pressed={active}
              className={`min-h-[36px] px-3 rounded-full text-sm font-bold transition-colors ${
                active
                  ? 'bg-forest text-white shadow-sm'
                  : 'text-ink hover:bg-white'
              }`}
            >
              {lang.nativeLabel}
            </button>
          )
        })}
      </div>

      {/* Text Size Cycler (A -> A+ -> A++) */}
      <button
        type="button"
        onClick={cycleTextSize}
        aria-label={t.a11y.cycleTextSize}
        title={t.a11y.cycleTextSize}
        className="min-h-[42px] min-w-[42px] px-3 rounded-full border border-borderline bg-white text-forest font-extrabold text-sm hover:bg-softblue inline-flex items-center justify-center"
      >
        {textBadge}
      </button>

      {/* High Contrast */}
      <button
        type="button"
        onClick={() => updatePreferences({ high_contrast: !prefs.high_contrast })}
        aria-pressed={prefs.high_contrast}
        aria-label={t.a11y.highContrast}
        title={t.a11y.highContrast}
        className={`hidden sm:inline-flex min-h-[42px] min-w-[42px] px-3 rounded-full border font-bold text-sm items-center justify-center gap-1.5 ${
          prefs.high_contrast
            ? 'bg-ink text-white border-ink'
            : 'bg-white text-forest border-borderline hover:bg-softblue'
        }`}
      >
        <Contrast className="w-4 h-4" aria-hidden="true" />
      </button>

      {/* Reduce Motion */}
      <button
        type="button"
        onClick={() => updatePreferences({ reduced_motion: !prefs.reduced_motion })}
        aria-pressed={prefs.reduced_motion}
        aria-label={t.a11y.reduceMotion}
        title={t.a11y.reduceMotion}
        className={`hidden xl:inline-flex min-h-[42px] min-w-[42px] px-3 rounded-full border font-bold text-sm items-center justify-center ${
          prefs.reduced_motion
            ? 'bg-forest text-white border-forest'
            : 'bg-white text-forest border-borderline hover:bg-softblue'
        }`}
      >
        <Sparkles className="w-4 h-4" aria-hidden="true" />
      </button>

      {/* Circular Forest-Green Speaker / Stop Button */}
      {isSpeaking ? (
        <button
          type="button"
          onClick={stopAloud}
          aria-label={t.a11y.stopSpeaking}
          title={t.a11y.stopSpeaking}
          className="min-h-[42px] min-w-[42px] px-3.5 rounded-full bg-danger text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 shadow-sm"
        >
          <VolumeX className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">{t.a11y.stopSpeaking}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleReadPage}
          aria-label={t.a11y.readAloud}
          title={t.a11y.readAloud}
          className="min-h-[42px] min-w-[42px] rounded-full bg-forest text-white font-bold text-sm inline-flex items-center justify-center hover:bg-[#0c1c36] shadow-sm"
        >
          <Volume2 className="w-5 h-5" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
