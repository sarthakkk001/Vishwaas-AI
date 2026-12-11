import React, { useState } from 'react'
import { CheckCircle2, Info, Mic, ShieldCheck, Users, Volume2, VolumeX } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import AccessibleButton from '../components/AccessibleButton'
import AppShell from '../components/AppShell'
import RiskIndicator from '../components/RiskIndicator'
import VoiceAssistant from '../components/VoiceAssistant'
import { useAccessibility } from '../context/AccessibilityContext'
import { useToast } from '../context/ToastContext'
import { api, extractErrorMessage } from '../services/api'

const EXAMPLE_PROMPTS = [
  { lang: 'en', badge: 'EN', text: 'Someone is asking for my OTP. What should I do?' },
  { lang: 'mr', badge: 'मराठी', text: 'मला बँकेच्या नावाने फोन आला आहे. मी काय करू?' },
  { lang: 'mr', badge: 'मराठी', text: 'माझ्या नातवाने पैसे मागितले आहेत. हे खरे आहे का?' },
  { lang: 'hi', badge: 'हिंदी', text: 'पुलिस के नाम पर वीडियो कॉल आ रहा है और पैसे मांग रहे हैं, क्या यह सच है?' },
]

export default function VoiceSaathiPage() {
  const { prefs, t, isSpeaking, readAloud, stopAloud, updatePreferences } = useAccessibility()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [conversations, setConversations] = useState([])

  const handleAsk = async (queryText, overrideLang = null) => {
    setLoading(true)
    const activeLang = overrideLang || prefs.language
    if (overrideLang && overrideLang !== prefs.language) {
      updatePreferences({ language: overrideLang })
    }
    try {
      const res = await api.post('/voice-saathi/ask', {
        query: queryText,
        language: activeLang,
      })
      const reply = res.data?.data?.response
      setConversations((prev) => [{ id: Date.now(), query: queryText, response: reply }, ...prev])
      if (reply?.reply_text) {
        readAloud(reply.reply_text, t.voice.speaking)
      }
    } catch (err) {
      showToast(extractErrorMessage(err, 'Voice Saathi could not process your question.'), 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleWelcomeSpeech = () => {
    const welcome =
      prefs.language === 'hi'
        ? 'नमस्ते! मैं आपका वॉइस साथी हूँ। आप मुझसे किसी भी संदिग्ध कॉल, ओटीपी या पैसे की मांग के बारे में पूछ सकते हैं।'
        : prefs.language === 'mr'
        ? 'नमस्कार! मी तुमचा व्हॉइस साथी आहे. तुम्ही मला कोणत्याही संशयास्पद कॉल, ओटीपी किंवा पैशांच्या मागणीबद्दल विचारू शकता.'
        : 'Namaste! I am Voice Saathi. Tap the microphone and ask me about any suspicious phone call, OTP request, or urgent message.'
    readAloud(welcome, t.voice.speaking)
  }

  return (
    <AppShell pageTitle={t.voice.title}>
      <div className="space-y-7">
        {/* Hero Header */}
        <section className="hc-card rounded-card bg-forest text-white p-6 sm:p-8 shadow-elevated flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 text-lime font-bold text-sm">
              <Mic className="w-4 h-4" />
              {t.voice.badge}
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold">{t.voice.title}</h1>
            <p className="text-base sm:text-lg text-blue-100 max-w-2xl">{t.voice.subtitle}</p>
          </div>
          <div className="shrink-0">
            {isSpeaking ? (
              <AccessibleButton variant="danger" icon={VolumeX} onClick={stopAloud}>
                {t.common.stopAudio}
              </AccessibleButton>
            ) : (
              <AccessibleButton variant="lime" icon={Volume2} onClick={handleWelcomeSpeech}>
                {t.voice.hearWelcome}
              </AccessibleButton>
            )}
          </div>
        </section>

        <VoiceAssistant onSubmitQuery={(q) => handleAsk(q)} loading={loading} />

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-forest">{t.voice.sampleTitle}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {EXAMPLE_PROMPTS.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleAsk(item.text, item.lang)}
                className="min-h-[64px] text-left rounded-2xl bg-surface border-2 border-borderline hover:border-forest hover:bg-softblue/40 px-4 py-3.5 shadow-sm transition-all flex items-start justify-between gap-3"
              >
                <span className="text-base sm:text-lg font-semibold text-ink">
                  &ldquo;{item.text}&rdquo;
                </span>
                <span className="px-2.5 py-1 rounded-full bg-softblue text-forest text-xs font-bold shrink-0">
                  {item.badge}
                </span>
              </button>
            ))}
          </div>
        </section>

        {conversations.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-forest">{t.voice.guidanceTitle}</h2>
            {conversations.map((item) => (
              <article
                key={item.id}
                className="hc-card bg-surface border border-borderline rounded-card p-6 sm:p-7 shadow-card space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-borderline">
                  <div className="bg-softblue/70 rounded-2xl px-4 py-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-muted block">
                      {t.voice.youAsked}
                    </span>
                    <p className="text-base sm:text-lg font-bold text-forest">&ldquo;{item.query}&rdquo;</p>
                  </div>
                  <RiskIndicator level={item.response.risk_level} compact />
                </div>

                <p className="text-xl sm:text-2xl font-semibold text-forest leading-relaxed">
                  {item.response.reply_text}
                </p>

                <div className="bg-canvas rounded-2xl p-4 border border-borderline space-y-2.5">
                  <p className="text-sm font-bold uppercase tracking-wide text-muted">
                    {t.voice.safeStepsTitle}
                  </p>
                  <ul className="space-y-2">
                    {(item.response.safety_steps || []).map((step, sIdx) => (
                      <li key={sIdx} className="flex items-start gap-2.5 text-base sm:text-lg text-ink">
                        <CheckCircle2 className="w-5 h-5 text-safe shrink-0 mt-1" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <AccessibleButton
                    variant="amber"
                    size="sm"
                    icon={Volume2}
                    onClick={() => readAloud(item.response.reply_text, t.voice.speaking)}
                  >
                    {t.voice.listenAgain}
                  </AccessibleButton>
                  <AccessibleButton
                    variant="primary"
                    size="sm"
                    icon={Users}
                    onClick={() => navigate('/family-circle')}
                  >
                    {t.trustcheck.verifyWithFamily}
                  </AccessibleButton>
                  <AccessibleButton
                    variant="outline"
                    size="sm"
                    icon={ShieldCheck}
                    onClick={() => navigate('/trustcheck')}
                  >
                    {t.voice.openTrustCheck}
                  </AccessibleButton>
                </div>

                <p className="text-sm text-muted flex items-center gap-2 pt-2 border-t border-borderline">
                  <Info className="w-4 h-4 shrink-0" />
                  <span>{item.response.ai_limitation_note}</span>
                </p>
              </article>
            ))}
          </section>
        )}
      </div>
    </AppShell>
  )
}
