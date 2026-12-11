import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api } from '../services/api'
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  speakText,
  stopSpeaking,
} from '../services/speech'
import { getT } from '../i18n/translations'

const AccessibilityContext = createContext(null)

const DEFAULT_PREFS = {
  language: 'en',
  font_scale: 'normal',
  high_contrast: false,
  reduced_motion: false,
  voice_speed: 'normal',
  auto_read_results: false,
  family_share_consent: true,
  available_for_verification: true,
}

export function AccessibilityProvider({ children }) {
  const [prefs, setPrefs] = useState(DEFAULT_PREFS)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [speakingLabel, setSpeakingLabel] = useState('')

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('font-scale-normal', 'font-scale-large', 'font-scale-xlarge')
    root.classList.add(`font-scale-${prefs.font_scale || 'normal'}`)

    if (prefs.high_contrast) {
      root.classList.add('high-contrast')
    } else {
      root.classList.remove('high-contrast')
    }

    if (prefs.reduced_motion) {
      root.classList.add('reduced-motion')
    } else {
      root.classList.remove('reduced-motion')
    }

    root.lang = prefs.language || 'en'
  }, [prefs])

  const syncFromUser = useCallback((userPrefs) => {
    if (!userPrefs) return
    setPrefs((prev) => ({ ...prev, ...userPrefs }))
  }, [])

  const updatePreferences = useCallback(async (patch, persistToServer = true) => {
    setPrefs((prev) => ({ ...prev, ...patch }))
    const token = sessionStorage.getItem('vishwaas_token') || localStorage.getItem('vishwaas_token')
    if (persistToServer && token) {
      try {
        await api.put('/users/preferences', patch)
      } catch {
        // UI remains responsive even if transient network error occurs
      }
    }
  }, [])

  const increaseFontSize = useCallback(() => {
    const order = ['normal', 'large', 'xlarge']
    const idx = order.indexOf(prefs.font_scale)
    const next = order[Math.min(order.length - 1, idx + 1)]
    updatePreferences({ font_scale: next })
  }, [prefs.font_scale, updatePreferences])

  const decreaseFontSize = useCallback(() => {
    const order = ['normal', 'large', 'xlarge']
    const idx = order.indexOf(prefs.font_scale)
    const next = order[Math.max(0, idx - 1)]
    updatePreferences({ font_scale: next })
  }, [prefs.font_scale, updatePreferences])

  const readAloud = useCallback(
    (text, label = 'Reading guidance aloud') => {
      if (!text) return false
      setIsSpeaking(true)
      setSpeakingLabel(label)
      const started = speakText(text, prefs.language, prefs.voice_speed, () => {
        setIsSpeaking(false)
        setSpeakingLabel('')
      })
      if (!started) {
        setIsSpeaking(false)
        setSpeakingLabel('')
      }
      return started
    },
    [prefs.language, prefs.voice_speed]
  )

  const stopAloud = useCallback(() => {
    stopSpeaking()
    setIsSpeaking(false)
    setSpeakingLabel('')
  }, [])

  const t = getT(prefs.language)

  return (
    <AccessibilityContext.Provider
      value={{
        prefs,
        t,
        isSpeaking,
        speakingLabel,
        ttsSupported: isSpeechSynthesisSupported(),
        sttSupported: isSpeechRecognitionSupported(),
        syncFromUser,
        updatePreferences,
        increaseFontSize,
        decreaseFontSize,
        readAloud,
        stopAloud,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  )
}

export function useAccessibility() {
  return useContext(AccessibilityContext)
}
