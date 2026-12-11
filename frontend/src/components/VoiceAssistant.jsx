import React, { useRef, useState } from 'react'
import { Gauge, Mic, MicOff, Send, Volume2, VolumeX } from 'lucide-react'
import { LANGUAGES } from '../i18n/translations'
import { useAccessibility } from '../context/AccessibilityContext'
import { playMicTone, startListening } from '../services/speech'
import AccessibleButton from './AccessibleButton'

const WAVE_BARS = [16, 28, 38, 24, 44, 32, 40, 22, 34, 26, 36, 18]

export default function VoiceAssistant({ onSubmitQuery, loading = false, placeholder }) {
  const { prefs, t, isSpeaking, sttSupported, updatePreferences, stopAloud } = useAccessibility()
  const [query, setQuery] = useState('')
  const [interimText, setInterimText] = useState('')
  const [listening, setListening] = useState(false)
  const [micNote, setMicNote] = useState('')
  const recRef = useRef(null)

  const handleToggleMic = () => {
    if (listening) {
      recRef.current?.stop()
      playMicTone('stop')
      setListening(false)
      return
    }
    if (isSpeaking) {
      stopAloud()
    }
    setMicNote('')
    setInterimText('')

    if (!sttSupported) {
      setMicNote(t.voice.tapHint)
      return
    }

    setListening(true)
    recRef.current = startListening({
      language: prefs.language,
      onInterim: (live) => setInterimText(live),
      onResult: (transcript) => {
        setInterimText('')
        setQuery(transcript)
        if (transcript.trim()) {
          onSubmitQuery(transcript.trim())
        }
      },
      onError: (err) => {
        setMicNote(err)
        setInterimText('')
        setListening(false)
      },
      onEnd: () => {
        setListening(false)
      },
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!query.trim() || loading) return
    onSubmitQuery(query.trim())
  }

  return (
    <div className="hc-card bg-surface border border-borderline rounded-card shadow-elevated overflow-hidden">
      <div className="bg-softblue/80 border-b border-borderline px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-forest mr-1">{t.a11y.language}:</span>
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => updatePreferences({ language: lang.code })}
              className={`min-h-[38px] px-3.5 rounded-full text-sm font-bold border transition-colors ${
                prefs.language === lang.code
                  ? 'bg-forest text-white border-forest shadow-sm'
                  : 'bg-white text-ink border-borderline hover:border-forest/40'
              }`}
            >
              {lang.nativeLabel}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Gauge className="w-4 h-4 text-forest shrink-0" aria-hidden="true" />
          <span className="text-sm font-bold text-forest">{t.voice.speedLabel}</span>
          {[
            { id: 'slow', label: t.voice.speedSlow },
            { id: 'normal', label: t.voice.speedNormal },
            { id: 'fast', label: t.voice.speedFast },
          ].map((sp) => (
            <button
              key={sp.id}
              type="button"
              onClick={() => updatePreferences({ voice_speed: sp.id })}
              className={`min-h-[38px] px-3 rounded-full text-sm font-bold border transition-colors ${
                prefs.voice_speed === sp.id
                  ? 'bg-lime text-forest border-lime'
                  : 'bg-white text-ink border-borderline hover:border-forest/40'
              }`}
            >
              {sp.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6 sm:p-8 bg-gradient-to-b from-softblue/35 via-white to-white">
        <div className="flex flex-col items-center text-center gap-4">
          <div className="relative inline-flex items-center justify-center">
            {listening && !prefs.reduced_motion && (
              <span aria-hidden="true" className="absolute inset-0 rounded-full bg-danger/20 animate-ping" />
            )}
            <button
              type="button"
              onClick={handleToggleMic}
              aria-label={listening ? t.a11y.stopSpeaking : t.voice.tapToSpeak}
              className={`relative w-28 h-28 sm:w-32 sm:h-32 rounded-full flex items-center justify-center transition-all shadow-elevated cursor-pointer ${
                listening
                  ? 'bg-danger text-white ring-8 ring-danger/25 scale-105'
                  : 'bg-forest text-white hover:bg-[#0c2915] ring-8 ring-lime/50'
              }`}
            >
              {listening ? <MicOff className="w-12 h-12" /> : <Mic className="w-12 h-12 text-lime" />}
            </button>
          </div>

          <div className="flex items-center justify-center gap-1.5 h-11" aria-hidden="true">
            {WAVE_BARS.map((h, idx) => (
              <span
                key={idx}
                style={{
                  height: listening || isSpeaking ? `${h}px` : '10px',
                  transitionDelay: `${idx * 25}ms`,
                }}
                className={`w-1.5 rounded-full transition-all duration-300 ${
                  listening ? 'bg-danger' : isSpeaking ? 'bg-forest' : 'bg-forest/30'
                }`}
              />
            ))}
          </div>

          <div className="space-y-1">
            <p className="text-xl font-bold text-forest">
              {listening ? t.voice.listening : isSpeaking ? t.voice.speaking : t.voice.tapToSpeak}
            </p>
            <p className="text-base text-muted">
              {listening ? t.voice.listeningHint : t.voice.tapHint}
            </p>
          </div>

          {interimText && (
            <div aria-live="polite" className="w-full max-w-xl rounded-2xl bg-softblue border border-forest/30 px-4 py-3 text-left">
              <p className="text-xs font-bold uppercase tracking-wider text-forest">{t.voice.hearingNow}</p>
              <p className="text-lg font-semibold text-ink mt-0.5">&ldquo;{interimText}&rdquo;</p>
            </div>
          )}

          {isSpeaking && (
            <AccessibleButton variant="danger" size="sm" icon={VolumeX} onClick={stopAloud}>
              {t.a11y.stopSpeaking}
            </AccessibleButton>
          )}

          {micNote && (
            <p role="status" className="max-w-xl text-base text-[#8F5906] bg-[#FFF6E5] border border-warning/40 rounded-2xl px-4 py-3">
              {micNote}
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-7 pt-6 border-t border-borderline space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="voice-saathi-input" className="text-base font-bold text-ink">
              {t.voice.typeLabel}
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.auto_read_results}
                onChange={(e) => updatePreferences({ auto_read_results: e.target.checked })}
                className="w-4 h-4"
              />
              <Volume2 className="w-4 h-4 text-forest" />
              <span>{t.voice.autoRead}</span>
            </label>
          </div>

          <textarea
            id="voice-saathi-input"
            rows={3}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder || t.voice.placeholder}
            className="w-full rounded-2xl border-2 border-borderline bg-white px-4 py-3 text-lg text-ink focus:border-forest"
          />

          <div className="flex flex-wrap gap-3 justify-between items-center">
            {query.trim() ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="min-h-[44px] px-4 rounded-full text-base font-semibold text-muted hover:text-ink hover:bg-canvas"
              >
                {t.common.clear}
              </button>
            ) : (
              <span />
            )}
            <AccessibleButton
              type="submit"
              variant="primary"
              icon={Send}
              disabled={loading || !query.trim()}
            >
              {loading ? t.voice.thinking : t.voice.askBtn}
            </AccessibleButton>
          </div>
        </form>
      </div>
    </div>
  )
}
