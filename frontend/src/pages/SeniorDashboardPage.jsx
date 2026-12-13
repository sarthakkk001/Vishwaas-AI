import React, { useEffect, useState } from 'react'
import {
  ArrowRight,
  AudioLines,
  BookOpen,
  CheckCircle2,
  LifeBuoy,
  Link2,
  MessageSquareWarning,
  Mic,
  PhoneCall,
  QrCode,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  Users,
  Volume2,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import AccessibleButton from '../components/AccessibleButton'
import AppShell from '../components/AppShell'
import RiskIndicator from '../components/RiskIndicator'
import { useAccessibility } from '../context/AccessibilityContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { localizeName, localizeRelation } from '../i18n/nameLocalization'
import { api, extractErrorMessage } from '../services/api'

export default function SeniorDashboardPage() {
  const { user } = useAuth()
  const { t, prefs, readAloud } = useAccessibility()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [recentChecks, setRecentChecks] = useState([])
  const [contacts, setContacts] = useState([])
  const [lessons, setLessons] = useState([])
  const [communityAlerts, setCommunityAlerts] = useState([])
  const [completedLessons, setCompletedLessons] = useState(0)
  const [quickInput, setQuickInput] = useState('')
  const [checkingQuick, setCheckingQuick] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function loadDashboard() {
      try {
        const [histRes, famRes, lessRes, comRes] = await Promise.all([
          api.get('/trustcheck/history?limit=10'),
          api.get('/family/contacts'),
          api.get(`/lessons?language=${prefs.language}`),
          api.get('/community/reports'),
        ])
        if (!active) return
        setRecentChecks(histRes.data?.data?.analyses || [])
        setContacts(famRes.data?.data?.contacts || [])
        setLessons(lessRes.data?.data?.lessons || [])
        setCompletedLessons(lessRes.data?.data?.completed_count || 0)
        setCommunityAlerts((comRes.data?.data?.reports || []).slice(0, 3))
      } catch {
        // Keep clean fallback
      } finally {
        if (active) setLoading(false)
      }
    }
    loadDashboard()
    return () => {
      active = false
    }
  }, [prefs.language])

  const totalLessons = lessons.length || 7
  const highRiskCount = recentChecks.filter((c) => c.risk_level === 'high').length

  const displayName = localizeName(user?.full_name || 'Ramesh Kulkarni', prefs.language)

  const handleListenSummary = () => {
    readAloud(
      `${t.dashboard.greetingPrefix} ${displayName}. ${t.dashboard.coreQuestion} ${t.dashboard.statusDesc}`,
      t.a11y.speakingActive
    )
  }

  const handleQuickCheck = async (e) => {
    e.preventDefault()
    const val = quickInput.trim()
    if (!val) {
      navigate('/trustcheck')
      return
    }
    setCheckingQuick(true)
    try {
      const isUrl = /^(https?:\/\/|www\.)/i.test(val)
      const endpoint = isUrl ? '/trustcheck/url' : '/trustcheck/message'
      const body = isUrl ? { url: val, language: prefs.language } : { message: val, language: prefs.language }
      const res = await api.post(endpoint, body)
      const analysis = res.data?.data?.analysis
      if (analysis?.id) {
        navigate(`/trustcheck/results/${analysis.id}`, { state: { analysis } })
      }
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not run check.'), 'error')
    } finally {
      setCheckingQuick(false)
    }
  }

  return (
    <AppShell pageTitle={t.nav.home}>
      <div className="space-y-7">
        {/* Original Vishwaas AI Command Hero: Royal Navy + Cerulean Sky + Live Input + PostgreSQL Stats */}
        <section className="hc-card rounded-card bg-gradient-to-br from-[#13294B] via-[#1B3A6B] to-[#0D1E3A] text-white p-6 sm:p-8 shadow-elevated grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-mint text-pine text-xs sm:text-sm font-extrabold">
                <ShieldCheck className="w-4 h-4" />
                {t.brandName}
              </span>
              <span className="text-xs sm:text-sm font-semibold text-blue-100">
                {t.common.neverAskOtp}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight">
              {t.dashboard.greetingPrefix} {displayName}!
            </h1>
            <p className="text-lg sm:text-xl text-blue-100 font-medium leading-relaxed">
              {t.dashboard.coreQuestion}
            </p>

            {/* Quick Interactive Check + Voice Bar */}
            <form onSubmit={handleQuickCheck} className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <input
                type="text"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder={t.dashboard.quickCheckPlaceholder}
                aria-label={t.dashboard.quickCheckPlaceholder}
                className="flex-1 min-h-[54px] rounded-2xl border-2 border-white/20 bg-white text-ink px-4 text-base sm:text-lg placeholder:text-muted"
              />
              <AccessibleButton type="submit" variant="lime" disabled={checkingQuick}>
                {checkingQuick ? t.trustcheck.analyzing : t.dashboard.quickCheckBtn}
              </AccessibleButton>
            </form>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/voice-saathi">
                <AccessibleButton variant="amber" size="sm" icon={Mic}>
                  {t.dashboard.cardVoiceBtn}
                </AccessibleButton>
              </Link>
              <button
                type="button"
                onClick={handleListenSummary}
                className="min-h-[44px] px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-base inline-flex items-center gap-2 transition-colors"
              >
                <Volume2 className="w-4 h-4 text-mint" />
                <span>{t.common.listen}</span>
              </button>
            </div>
          </div>

          {/* Right: Real Live PostgreSQL Safety Stats */}
          <div className="lg:col-span-5 bg-white/10 border border-white/15 rounded-2xl p-5 space-y-4">
            <p className="text-sm font-extrabold uppercase tracking-wider text-mint">
              {t.dashboard.liveStatsTitle}
            </p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: t.dashboard.checksRunLabel, val: recentChecks.length },
                { label: t.dashboard.warningsCaughtLabel, val: highRiskCount },
                { label: t.dashboard.familyConnectedLabel, val: contacts.length },
                { label: t.dashboard.lessonsDoneLabel, val: `${completedLessons}/${totalLessons}` },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl bg-black/20 p-3.5 border border-white/10">
                  <p className="text-2xl sm:text-3xl font-black text-white">{stat.val}</p>
                  <p className="text-xs sm:text-sm font-semibold text-blue-100 mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3-Step Verification Pipeline Strip */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: t.dashboard.pipeline1Title, desc: t.dashboard.pipeline1Desc, icon: MessageSquareWarning },
            { title: t.dashboard.pipeline2Title, desc: t.dashboard.pipeline2Desc, icon: ShieldCheck },
            { title: t.dashboard.pipeline3Title, desc: t.dashboard.pipeline3Desc, icon: Users },
          ].map((step) => {
            const Icon = step.icon
            return (
              <div
                key={step.title}
                className="hc-card bg-surface border border-borderline rounded-card p-5 shadow-card flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-2xl bg-softblue text-pine flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-pine">{step.title}</h2>
                  <p className="text-sm sm:text-base text-muted mt-0.5">{step.desc}</p>
                </div>
              </div>
            )
          })}
        </section>

        {/* 5-Mode TrustCheck Quick Launcher */}
        <section className="hc-card bg-surface border border-borderline rounded-card p-6 shadow-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-pine">{t.dashboard.quickModesTitle}</h2>
            <Link to="/trustcheck" className="text-base font-bold text-teal hover:underline">
              {t.dashboard.cardMessageBtn} →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { tab: 'message', label: t.trustcheck.tabMessage, icon: MessageSquareWarning },
              { tab: 'url', label: t.trustcheck.tabUrl, icon: Link2 },
              { tab: 'qr', label: t.trustcheck.tabQr, icon: QrCode },
              { tab: 'image', label: t.trustcheck.tabScreenshot, icon: Receipt },
              { tab: 'audio', label: t.trustcheck.tabAudio, icon: AudioLines },
            ].map((mode) => {
              const Icon = mode.icon
              return (
                <Link
                  key={mode.tab}
                  to={`/trustcheck?tab=${mode.tab}`}
                  className="min-h-[72px] rounded-2xl border-2 border-borderline bg-canvas hover:border-pine hover:bg-softblue p-3.5 flex flex-col items-center justify-center gap-2 text-center font-bold text-ink transition-all"
                >
                  <Icon className="w-6 h-6 text-pine" />
                  <span className="text-sm sm:text-base">{mode.label}</span>
                </Link>
              )
            })}
          </div>
        </section>

        {/* Core Modules + Live Intelligence */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Recent TrustCheck History + Family Circle */}
          <div className="lg:col-span-7 space-y-6">
            <section className="hc-card bg-surface border border-borderline rounded-card p-6 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl sm:text-2xl font-bold text-pine">{t.dashboard.recentChecks}</h2>
                <Link to="/activity" className="text-base font-bold text-teal hover:underline">
                  {t.common.viewAll} →
                </Link>
              </div>
              {loading ? (
                <p className="text-base text-muted">{t.common.loading}</p>
              ) : recentChecks.length === 0 ? (
                <p className="text-base text-muted bg-canvas p-4 rounded-2xl border border-borderline">
                  {t.dashboard.noChecksYet}
                </p>
              ) : (
                <ul className="space-y-3">
                  {recentChecks.slice(0, 4).map((item) => (
                    <li key={item.id}>
                      <Link
                        to={`/trustcheck/results/${item.id}`}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-borderline bg-canvas hover:bg-softblue/70 px-4 py-3.5 transition-colors"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-teal uppercase">{item.risk_category}</p>
                          <p className="text-base font-semibold text-ink truncate">{item.input_preview}</p>
                        </div>
                        <RiskIndicator level={item.risk_level} compact />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Family Trust Circle & Academy Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <section className="hc-card bg-surface border border-borderline rounded-card p-6 shadow-card flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="w-11 h-11 rounded-2xl bg-softblue text-safe flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-bold text-pine">{t.dashboard.cardFamilyTitle}</h2>
                  <p className="text-base text-muted">{t.dashboard.cardFamilyDesc}</p>
                  {contacts.map((c) => (
                    <span
                      key={c.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-softblue text-safe text-xs font-bold mr-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {localizeName(c.contact_name, prefs.language)} ({localizeRelation(c.relationship_label, prefs.language)})
                    </span>
                  ))}
                </div>
                <Link to="/family-circle">
                  <AccessibleButton variant="primary" size="sm" fullWidth icon={ArrowRight}>
                    {t.dashboard.cardFamilyBtn}
                  </AccessibleButton>
                </Link>
              </section>

              <section className="hc-card bg-surface border border-borderline rounded-card p-6 shadow-card flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="w-11 h-11 rounded-2xl bg-goldaccent text-pine flex items-center justify-center">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-bold text-pine">{t.dashboard.learningTopicsTitle}</h2>
                  <p className="text-base text-muted">{t.dashboard.dailyTipText}</p>
                </div>
                <Link to="/academy">
                  <AccessibleButton variant="outline" size="sm" fullWidth icon={ArrowRight}>
                    {t.dashboard.viewAllLessons}
                  </AccessibleButton>
                </Link>
              </section>
            </div>
          </div>

          {/* Right: Community Threat Radar + Emergency 1930 Card */}
          <div className="lg:col-span-5 space-y-6">
            <section className="hc-card bg-surface border border-borderline rounded-card p-6 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-pine flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-warning" />
                  <span>{t.dashboard.communityRadarTitle}</span>
                </h2>
                <Link to="/community" className="text-sm font-bold text-teal hover:underline">
                  {t.common.viewAll} →
                </Link>
              </div>
              <div className="space-y-3">
                {communityAlerts.map((rep) => (
                  <div key={rep.id} className="rounded-2xl bg-canvas border border-borderline p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase text-pine">{rep.category}</span>
                      <span className="text-xs font-bold text-safe">{rep.region}</span>
                    </div>
                    <p className="text-sm font-semibold text-ink">{rep.warning_summary}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Distinct Vishwaas AI Emergency Card */}
            <section className="hc-card rounded-card bg-[#FFF5F5] border-2 border-danger/25 p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-danger text-white flex items-center justify-center shrink-0">
                  <LifeBuoy className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-danger">{t.dashboard.helplineTitle}</h2>
                  <p className="text-sm font-semibold text-muted">{t.dashboard.officialSource}</p>
                </div>
              </div>
              <p className="text-base text-ink">{t.dashboard.emergencyCardSub}</p>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <a
                  href="tel:1930"
                  className="flex-1 min-h-[48px] px-4 rounded-xl bg-danger text-white font-bold text-base inline-flex items-center justify-center gap-2"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>1930</span>
                </a>
                <Link
                  to="/emergency"
                  className="flex-1 min-h-[48px] px-4 rounded-xl bg-pine text-white font-bold text-base inline-flex items-center justify-center"
                >
                  {t.dashboard.emergencyGuideBtn}
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
