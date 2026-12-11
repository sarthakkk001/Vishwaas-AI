import React, { useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  HeartHandshake,
  Mic,
  PhoneCall,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import AccessibleButton from '../components/AccessibleButton'
import { HeroSeniorIllustration } from '../components/Illustrations'
import LanguageSelector from '../components/LanguageSelector'
import Logo from '../components/Logo'
import { useAccessibility } from '../context/AccessibilityContext'
import { useAuth } from '../context/AuthContext'

export default function LandingPage() {
  const { user } = useAuth()
  const { prefs, isSpeaking, readAloud, stopAloud } = useAccessibility()
  const [previewHeard, setPreviewHeard] = useState(false)

  const dashboardPath =
    user?.role === 'admin' ? '/admin' : user?.role === 'family' ? '/family-dashboard' : '/dashboard'

  const handleVoiceDemo = () => {
    setPreviewHeard(true)
    const msg =
      prefs.language === 'hi'
        ? 'नमस्ते! विश्वास एआई में आपका स्वागत है। किसी भी संदिग्ध कॉल, ओटीपी या पैसे की मांग का जवाब देने से पहले रुकें और सुरक्षित जांच करें।'
        : prefs.language === 'mr'
        ? 'नमस्कार! विश्वास एआयमध्ये आपले स्वागत आहे. कोणत्याही घाईच्या कॉल, ओटीपी किंवा पैशांच्या मागणीला उत्तर देण्यापूर्वी थांबा आणि खात्री करा.'
        : 'Namaste! Welcome to Vishwaas AI. Before responding to any urgent money request, OTP call, or unknown link, pause, verify safely, and check with your trusted family circle.'
    readAloud(msg, 'Playing Vishwaas AI voice preview')
  }

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col overflow-x-hidden">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur border-b border-borderline px-4 sm:px-8 py-3.5">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <Link to="/">
            <Logo />
          </Link>
          <nav aria-label="Landing navigation" className="flex flex-wrap items-center gap-2.5 sm:gap-5">
            <a href="#problem" className="text-base font-semibold text-ink hover:text-navy hidden lg:inline">
              Why It Matters
            </a>
            <a href="#solution" className="text-base font-semibold text-ink hover:text-navy hidden lg:inline">
              Features
            </a>
            <a href="#how-it-works" className="text-base font-semibold text-ink hover:text-navy hidden lg:inline">
              How It Works
            </a>
            <LanguageSelector compact />
            {user ? (
              <Link to={dashboardPath}>
                <AccessibleButton size="sm" variant="primary" icon={ArrowRight}>
                  Open Dashboard
                </AccessibleButton>
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <AccessibleButton size="sm" variant="outline">
                    Sign In
                  </AccessibleButton>
                </Link>
                <Link to="/register" className="hidden sm:inline-block">
                  <AccessibleButton size="sm" variant="primary">
                    Get Started
                  </AccessibleButton>
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="px-4 sm:px-8 py-12 sm:py-16 bg-gradient-to-b from-softblue/80 via-softblue/35 to-canvas">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-borderline text-navy font-bold text-sm shadow-sm">
                <ShieldCheck className="w-5 h-5 text-teal" />
                AI for Everyday India • Senior-First Digital Safety
              </span>
              <h1 className="text-3xl sm:text-5xl font-bold text-navy leading-tight tracking-tight">
                Your Trust Deserves Protection.
              </h1>
              <p className="text-lg sm:text-xl text-muted leading-relaxed">
                An AI-powered, voice-first digital safety companion helping senior citizens identify suspicious requests,
                verify information independently, and stay safe online—in English, हिंदी, and मराठी.
              </p>

              <div className="flex flex-col sm:flex-row gap-3.5 pt-1">
                <Link to={user ? dashboardPath : '/register'} className="w-full sm:w-auto">
                  <AccessibleButton variant="primary" icon={ShieldCheck} fullWidth>
                    Start Staying Safe
                  </AccessibleButton>
                </Link>
                {isSpeaking ? (
                  <AccessibleButton variant="danger" icon={VolumeX} onClick={stopAloud}>
                    Stop Voice Preview
                  </AccessibleButton>
                ) : (
                  <AccessibleButton variant="teal" icon={Volume2} onClick={handleVoiceDemo}>
                    Listen to Vishwaas AI
                  </AccessibleButton>
                )}
              </div>

              {previewHeard && (
                <p className="text-sm font-semibold text-teal bg-white border border-teal/30 rounded-2xl px-4 py-2.5 inline-block">
                  Voice guidance speaks calmly in your selected language (English, हिंदी, or मराठी).
                </p>
              )}

              <div className="pt-1 flex flex-wrap items-center gap-4 text-base text-muted">
                <Link to="/login" className="font-bold text-navy hover:text-teal underline">
                  Sign in with Demo Accounts →
                </Link>
                <a href="#how-it-works" className="font-semibold hover:text-navy">
                  Explore How It Works
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <HeroSeniorIllustration />
              {/* Trust Pillar Strip */}
              <div className="grid grid-cols-3 gap-2.5 max-w-lg mx-auto">
                {[
                  { label: 'Voice-First', sub: 'EN • हिंदी • मराठी' },
                  { label: 'Explainable AI', sub: 'Clear Indicators' },
                  { label: 'Family Circle', sub: 'Consent-Based' },
                ].map((pill) => (
                  <div
                    key={pill.label}
                    className="bg-surface border border-borderline rounded-2xl p-3 text-center shadow-sm"
                  >
                    <p className="font-bold text-sm sm:text-base text-navy">{pill.label}</p>
                    <p className="text-xs text-muted">{pill.sub}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Problem Section */}
        <section id="problem" className="px-4 sm:px-8 py-14 bg-surface border-y border-borderline">
          <div className="max-w-6xl mx-auto space-y-8">
            <div className="max-w-3xl space-y-3">
              <h2 className="text-2xl sm:text-4xl font-bold text-navy">
                Scams Are Becoming Smarter. Staying Safe Should Become Simpler.
              </h2>
              <p className="text-lg text-muted">
                Cybercriminals exploit urgency, fear, and family love. Vishwaas AI helps you pause and ask:
                &ldquo;Should I trust this request, and how can I verify it safely?&rdquo;
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  title: 'Fake Family Emergency',
                  desc: 'Messages pretending to be a grandchild asking for urgent ₹25,000 while saying "Don’t call me."',
                  icon: Users,
                },
                {
                  title: 'Fake Bank & KYC Warnings',
                  desc: 'Urgent SMS links threatening account suspension unless you share OTPs or card PINs.',
                  icon: ShieldAlert,
                },
                {
                  title: 'Digital Arrest Threats',
                  desc: 'Fraudsters posing as police or CBI on video calls demanding money for "verification."',
                  icon: PhoneCall,
                },
                {
                  title: 'Fake Payment Screenshots',
                  desc: 'Edited transfer screenshots tricking recipients before checking their official bank app.',
                  icon: Receipt,
                },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.title}
                    className="rounded-card border border-borderline bg-canvas p-6 space-y-3 hover:border-navy/25 transition-colors"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-softblue text-navy flex items-center justify-center">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-ink">{item.title}</h3>
                    <p className="text-base text-muted leading-relaxed">{item.desc}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Solution Section */}
        <section id="solution" className="px-4 sm:px-8 py-14 bg-canvas">
          <div className="max-w-6xl mx-auto space-y-8">
            <div className="max-w-3xl space-y-3">
              <h2 className="text-2xl sm:text-4xl font-bold text-navy">
                One Platform. Multiple Layers of Protection.
              </h2>
              <p className="text-lg text-muted">
                Designed specifically for Indian senior citizens with large buttons, read-aloud voice guidance,
                and family-assisted verification.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  title: 'TrustCheck Centre',
                  desc: 'Analyze suspicious messages, website links, QR codes, payment screenshots, and audio recordings with clear explanations.',
                  icon: ShieldCheck,
                },
                {
                  title: 'Voice Saathi',
                  desc: 'Speak or type safety questions in English, हिंदी, or मराठी and hear calm step-by-step guidance aloud.',
                  icon: Mic,
                },
                {
                  title: 'Family Trust Circle',
                  desc: 'With your consent, ask a trusted daughter, son, or relative to independently confirm suspicious requests.',
                  icon: Users,
                },
                {
                  title: 'Screenshot Scanner',
                  desc: 'Inspect payment screenshot details with OCR and learn why checking your official bank app is essential.',
                  icon: Receipt,
                },
                {
                  title: 'Digital Safety Academy',
                  desc: 'Short, friendly multilingual lessons and interactive quizzes on UPI, OTPs, and digital arrest myths.',
                  icon: BookOpen,
                },
                {
                  title: 'Emergency & 1930 Guidance',
                  desc: 'Clear recovery checklists and official Indian helpline details (1930 & cybercrime.gov.in) when help is needed fast.',
                  icon: HeartHandshake,
                },
              ].map((feat) => {
                const Icon = feat.icon
                return (
                  <div
                    key={feat.title}
                    className="bg-surface border border-borderline rounded-card p-6 shadow-card hover:shadow-elevated transition-all space-y-3"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-teal/12 text-teal flex items-center justify-center">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-ink">{feat.title}</h3>
                    <p className="text-base text-muted leading-relaxed">{feat.desc}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="px-4 sm:px-8 py-14 bg-surface border-y border-borderline">
          <div className="max-w-6xl mx-auto space-y-8">
            <h2 className="text-2xl sm:text-4xl font-bold text-navy text-center">
              Pause. Verify. Trust Safely.
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  step: '1. Share',
                  desc: 'Paste the suspicious message, link, QR code, or screenshot—or speak directly to Voice Saathi.',
                },
                {
                  step: '2. Understand',
                  desc: 'Vishwaas AI explains possible warning signs in simple everyday language without scary jargon.',
                },
                {
                  step: '3. Verify',
                  desc: 'Follow safe steps and independently confirm with your saved contacts or Family Trust Circle.',
                },
              ].map((s) => (
                <div key={s.step} className="rounded-card bg-softblue/60 border border-borderline p-7 space-y-3">
                  <div className="inline-flex items-center gap-2 text-teal font-bold text-xl">
                    <CheckCircle2 className="w-6 h-6" />
                    <span>{s.step}</span>
                  </div>
                  <p className="text-lg text-ink leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Impact & Final CTA */}
        <section className="px-4 sm:px-8 py-16 bg-gradient-to-br from-navy to-[#102c48] text-white">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <h2 className="text-3xl sm:text-4xl font-bold">
              Let&apos;s Make Digital India Safer for Everyone.
            </h2>
            <p className="text-lg sm:text-xl text-blue-100 leading-relaxed">
              Vishwaas AI — Because protecting your trust is just as important as protecting your money.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <Link to={user ? dashboardPath : '/register'}>
                <AccessibleButton variant="teal" icon={ShieldCheck}>
                  Start with Vishwaas AI
                </AccessibleButton>
              </Link>
              <Link to="/language">
                <AccessibleButton variant="outline">Choose Language (EN / हिंदी / मराठी)</AccessibleButton>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface border-t border-borderline px-4 sm:px-8 py-10">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <Logo />
            <p className="text-base text-muted">
              Your Personal Digital Safety Guardian designed for senior citizens and families across India.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-bold text-lg text-navy">Quick Links</h3>
            <ul className="space-y-1.5 text-base text-muted">
              <li><a href="#solution" className="hover:text-navy hover:underline">Features</a></li>
              <li><Link to="/login" className="hover:text-navy hover:underline">Sign In</Link></li>
              <li><Link to="/privacy" className="hover:text-navy hover:underline">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-navy hover:underline">Terms and Conditions</Link></li>
            </ul>
          </div>
          <div className="space-y-2">
            <h3 className="font-bold text-lg text-navy">Official Cybercrime Reporting (India)</h3>
            <p className="text-base text-muted">
              National Cyber Crime Helpline: <strong className="text-danger">1930</strong>
            </p>
            <p className="text-base text-muted">
              Official Portal:{' '}
              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-teal underline"
              >
                https://cybercrime.gov.in/
              </a>
            </p>
            <p className="text-sm text-muted">
              Note: Vishwaas AI is a safety companion and is not affiliated with law enforcement or banks.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
