import React from 'react'
import { ArrowRight, CheckCircle2, Globe, Volume2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import AccessibleButton from '../components/AccessibleButton'
import Logo from '../components/Logo'
import { useAccessibility } from '../context/AccessibilityContext'
import { useAuth } from '../context/AuthContext'

const LANG_CARDS = [
  {
    code: 'en',
    title: 'English',
    subtitle: 'Continue in clear, simple English',
    sample: 'Namaste! Welcome to Vishwaas AI. We help you check suspicious messages safely.',
  },
  {
    code: 'hi',
    title: 'हिंदी (Hindi)',
    subtitle: 'सरल और स्पष्ट हिंदी में आगे बढ़ें',
    sample: 'नमस्ते! विश्वास एआई में आपका स्वागत है। हम आपको संदिग्ध संदेश सुरक्षित रूप से जांचने में मदद करते हैं।',
  },
  {
    code: 'mr',
    title: 'मराठी (Marathi)',
    subtitle: 'सोप्या आणि स्पष्ट मराठीत पुढे जा',
    sample: 'नमस्कार! विश्वास एआयमध्ये आपले स्वागत आहे. संशयास्पद संदेश तपासण्यासाठी आम्ही मदत करतो.',
  },
]

export default function LanguageSelectionPage() {
  const { prefs, updatePreferences, readAloud } = useAccessibility()
  const { user } = useAuth()
  const navigate = useNavigate()

  const handleContinue = () => {
    if (user) navigate('/dashboard')
    else navigate('/login')
  }

  return (
    <div className="min-h-screen bg-canvas p-4 sm:p-8 flex flex-col justify-between">
      <header className="max-w-4xl w-full mx-auto flex items-center justify-between">
        <Link to="/">
          <Logo />
        </Link>
      </header>

      <main className="max-w-4xl w-full mx-auto my-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-softblue text-navy font-bold text-sm">
            <Globe className="w-4 h-4 text-teal" />
            Language Preference
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-navy">Choose Your Preferred Language</h1>
          <p className="text-lg text-muted">You can switch languages anytime from the top header.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {LANG_CARDS.map((card) => {
            const active = prefs.language === card.code
            return (
              <div
                key={card.code}
                className={`hc-card rounded-card p-6 border-2 bg-surface shadow-card flex flex-col justify-between gap-4 ${
                  active ? 'border-teal ring-4 ring-teal/15' : 'border-borderline'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-navy">{card.title}</h2>
                    {active && <CheckCircle2 className="w-6 h-6 text-teal" />}
                  </div>
                  <p className="text-base text-muted">{card.subtitle}</p>
                  <p className="text-base text-ink bg-canvas p-3 rounded-xl border border-borderline">
                    {card.sample}
                  </p>
                </div>

                <div className="space-y-2">
                  <AccessibleButton
                    variant={active ? 'teal' : 'primary'}
                    fullWidth
                    size="sm"
                    onClick={() => updatePreferences({ language: card.code })}
                  >
                    {active ? 'Selected' : `Select ${card.title.split(' ')[0]}`}
                  </AccessibleButton>
                  <AccessibleButton
                    variant="outline"
                    fullWidth
                    size="sm"
                    icon={Volume2}
                    onClick={() => {
                      updatePreferences({ language: card.code })
                      readAloud(card.sample)
                    }}
                  >
                    Listen Sample
                  </AccessibleButton>
                </div>
              </div>
            )
          })}
        </div>

        <div className="flex justify-center pt-2">
          <AccessibleButton variant="primary" icon={ArrowRight} onClick={handleContinue}>
            Continue to Vishwaas AI
          </AccessibleButton>
        </div>
      </main>

      <footer className="max-w-4xl w-full mx-auto text-center text-sm text-muted">
        Vishwaas AI — English • हिंदी • मराठी
      </footer>
    </div>
  )
}
