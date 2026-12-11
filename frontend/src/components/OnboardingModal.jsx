import React, { useState } from 'react'
import { CheckCircle2, Globe, Play, ShieldCheck, Volume2 } from 'lucide-react'
import { LANGUAGES } from '../i18n/translations'
import { useAccessibility } from '../context/AccessibilityContext'
import AccessibleButton from './AccessibleButton'

export default function OnboardingModal({ open, onComplete }) {
  const { prefs, t, updatePreferences, readAloud, stopAloud } = useAccessibility()
  const [step, setStep] = useState('welcome') // 'welcome' | 'tour'

  if (!open) return null

  const handleListen = () => {
    const intro =
      prefs.language === 'hi'
        ? 'नमस्ते! विश्वास एआई में आपका स्वागत है। यहाँ आप संदिग्ध संदेश, लिंक और स्क्रीनशॉट जांच सकते हैं, वॉइस साथी से सवाल पूछ सकते हैं और अपने परिवार से पुष्टि कर सकते हैं।'
        : prefs.language === 'mr'
        ? 'नमस्कार! विश्वास एआयमध्ये आपले स्वागत आहे. येथे तुम्ही संशयास्पद संदेश, लिंक आणि स्क्रीनशॉट तपासू शकता, व्हॉइस साथीशी बोलू शकता आणि कुटुंबाकडून खात्री करू शकता.'
        : 'Namaste! Welcome to Vishwaas AI. Here you can check suspicious messages, links, and payment screenshots, talk to Voice Saathi, and verify requests with your trusted family circle.'
    readAloud(intro)
  }

  const finishOnboarding = () => {
    stopAloud()
    onComplete()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      className="fixed inset-0 z-50 bg-navy/60 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="hc-card bg-surface border border-borderline rounded-card max-w-2xl w-full p-6 sm:p-10 shadow-elevated space-y-6 my-auto">
        {step === 'welcome' ? (
          <>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-softblue flex items-center justify-center text-navy shrink-0">
                <ShieldCheck className="w-9 h-9 text-teal" />
              </div>
              <div>
                <h2 id="onboarding-title" className="text-2xl sm:text-3xl font-bold text-navy">
                  {t.onboarding.welcomeTitle}
                </h2>
                <p className="text-lg text-muted mt-1">{t.onboarding.welcomeSubtitle}</p>
              </div>
            </div>

            <div className="bg-canvas border border-borderline rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 font-bold text-lg text-ink">
                <Globe className="w-5 h-5 text-teal" />
                <span>{t.onboarding.chooseLanguage}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => updatePreferences({ language: lang.code })}
                    className={`min-h-[54px] rounded-xl border-2 font-bold text-lg transition-colors ${
                      prefs.language === lang.code
                        ? 'bg-navy text-white border-navy'
                        : 'bg-white text-ink border-borderline hover:border-navy/50'
                    }`}
                  >
                    {lang.nativeLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <AccessibleButton variant="primary" icon={Play} fullWidth onClick={finishOnboarding}>
                {t.onboarding.startBtn}
              </AccessibleButton>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <AccessibleButton variant="teal" icon={Volume2} fullWidth onClick={handleListen}>
                  {t.onboarding.listenBtn}
                </AccessibleButton>
                <AccessibleButton variant="outline" fullWidth onClick={() => setStep('tour')}>
                  {t.onboarding.tourBtn}
                </AccessibleButton>
              </div>
            </div>
          </>
        ) : (
          <>
            <h2 id="onboarding-title" className="text-2xl sm:text-3xl font-bold text-navy">
              How Vishwaas AI Protects You
            </h2>
            <div className="space-y-4">
              {[
                {
                  num: '1',
                  title: 'Pause & Share',
                  desc: 'Paste a strange message, link, QR code, or screenshot into TrustCheck before replying.',
                },
                {
                  num: '2',
                  title: 'Understand Warning Signs',
                  desc: 'Vishwaas AI explains why something looks risky in simple English, Hindi, or Marathi—and can read it aloud.',
                },
                {
                  num: '3',
                  title: 'Verify with Family',
                  desc: 'Send a safe summary to a trusted daughter, son, or relative so you never have to decide alone under pressure.',
                },
              ].map((item) => (
                <div key={item.num} className="flex items-start gap-4 p-4 rounded-2xl bg-canvas border border-borderline">
                  <div className="w-10 h-10 rounded-full bg-teal text-white font-bold text-lg flex items-center justify-center shrink-0">
                    {item.num}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-ink">{item.title}</h3>
                    <p className="text-base text-muted mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-end">
              <AccessibleButton variant="outline" onClick={() => setStep('welcome')}>
                Back
              </AccessibleButton>
              <AccessibleButton variant="safe" icon={CheckCircle2} onClick={finishOnboarding}>
                {t.onboarding.startBtn}
              </AccessibleButton>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
