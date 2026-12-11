import React, { useEffect, useState } from 'react'
import { History, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import AppShell from '../components/AppShell'
import RiskIndicator from '../components/RiskIndicator'
import { useAccessibility } from '../context/AccessibilityContext'
import { api } from '../services/api'

export default function ActivityHistoryPage() {
  const { t } = useAccessibility()
  const [analyses, setAnalyses] = useState([])
  const [activities, setActivities] = useState([])
  const [tab, setTab] = useState('checks')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const [aRes, actRes] = await Promise.all([
          api.get('/trustcheck/history?limit=40'),
          api.get('/users/activity?limit=40'),
        ])
        if (!active) return
        setAnalyses(aRes.data?.data?.analyses || [])
        setActivities(actRes.data?.data?.activities || [])
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  return (
    <AppShell pageTitle={t.activity.title}>
      <div className="space-y-6">
        <section className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-softblue text-forest font-bold text-sm">
            <History className="w-4 h-4 text-safe" />
            {t.activity.badge}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-forest">{t.activity.title}</h1>
          <p className="text-lg text-muted">{t.activity.subtitle}</p>
        </section>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setTab('checks')}
            className={`min-h-[48px] px-5 rounded-full font-bold text-base border ${
              tab === 'checks' ? 'bg-lime text-forest border-lime' : 'bg-surface text-ink border-borderline'
            }`}
          >
            {t.activity.tabChecks} ({analyses.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('timeline')}
            className={`min-h-[48px] px-5 rounded-full font-bold text-base border ${
              tab === 'timeline' ? 'bg-lime text-forest border-lime' : 'bg-surface text-ink border-borderline'
            }`}
          >
            {t.activity.tabTimeline} ({activities.length})
          </button>
        </div>

        {loading ? (
          <p className="text-lg text-muted">{t.common.loading}</p>
        ) : tab === 'checks' ? (
          analyses.length === 0 ? (
            <div className="hc-card bg-surface border border-borderline rounded-card p-8 text-center space-y-3">
              <ShieldCheck className="w-10 h-10 text-safe mx-auto" />
              <p className="text-xl font-bold text-ink">{t.activity.emptyChecks}</p>
              <Link to="/trustcheck" className="text-forest font-bold hover:underline">
                {t.activity.emptyCta} →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {analyses.map((item) => (
                <Link
                  key={item.id}
                  to={`/trustcheck/results/${item.id}`}
                  className="block hc-card bg-surface border border-borderline hover:border-forest rounded-card p-5 shadow-card transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="font-bold text-lg text-forest capitalize">
                      {item.analysis_type} • {item.risk_category}
                    </span>
                    <RiskIndicator level={item.risk_level} compact />
                  </div>
                  <p className="text-base text-ink">{item.input_preview}</p>
                  <p className="text-sm text-muted mt-2">
                    {item.created_at ? new Date(item.created_at).toLocaleString() : ''}
                  </p>
                </Link>
              ))}
            </div>
          )
        ) : (
          <div className="hc-card bg-surface border border-borderline rounded-card p-6 shadow-card space-y-3">
            <ul className="divide-y divide-borderline">
              {activities.map((act) => (
                <li key={act.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-base text-ink">{act.title}</p>
                    {act.details && <p className="text-sm text-muted">{act.details}</p>}
                  </div>
                  <span className="text-sm text-muted">
                    {act.created_at ? new Date(act.created_at).toLocaleString() : ''}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </AppShell>
  )
}
