import React, { useEffect, useState } from 'react'
import { CheckCircle2, Eye, Info, Send, ShieldAlert } from 'lucide-react'
import AccessibleButton from '../components/AccessibleButton'
import AppShell from '../components/AppShell'
import { useAccessibility } from '../context/AccessibilityContext'
import { useToast } from '../context/ToastContext'
import { api, extractErrorMessage } from '../services/api'

const CATEGORIES = [
  'Digital Arrest',
  'Family Impersonation',
  'Fake Bank KYC',
  'OTP / PIN Fraud',
  'Payment Screenshot Scam',
  'Suspicious Link / QR',
  'Investment / Lottery',
]

export default function CommunityPage() {
  const { t } = useAccessibility()
  const { showToast } = useToast()
  const [reports, setReports] = useState([])
  const [trends, setTrends] = useState({ by_category: [], by_status: {} })
  const [statusFilter, setStatusFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  const [form, setForm] = useState({
    category: 'Family Impersonation',
    channel: 'WhatsApp',
    region: 'India',
    warning_summary: '',
    pattern_description: '',
  })
  const [submitting, setSubmitting] = useState(false)

  const STATUS_STYLE = {
    confirmed: {
      label: t.community.statusConfirmed,
      cls: 'bg-[#E9F9EE] text-safe border-safe/40',
      Icon: CheckCircle2,
    },
    reviewed: {
      label: t.community.statusReviewed,
      cls: 'bg-softblue text-forest border-forest/25',
      Icon: Eye,
    },
    unverified: {
      label: t.community.statusUnverified,
      cls: 'bg-[#FFF6E5] text-[#8F5906] border-warning/40',
      Icon: ShieldAlert,
    },
  }

  const loadCommunity = async () => {
    try {
      const qs = statusFilter !== 'all' ? `?status=${statusFilter}` : ''
      const [repRes, trRes] = await Promise.all([
        api.get(`/community/reports${qs}`),
        api.get('/community/trends'),
      ])
      setReports(repRes.data?.data?.reports || [])
      setTrends(trRes.data?.data || { by_category: [], by_status: {} })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCommunity()
  }, [statusFilter])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await api.post('/community/reports', form)
      showToast('✓', 'success')
      setForm({
        category: 'Family Impersonation',
        channel: 'WhatsApp',
        region: 'India',
        warning_summary: '',
        pattern_description: '',
      })
      loadCommunity()
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not submit report.'), 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AppShell pageTitle={t.community.title}>
      <div className="space-y-8">
        <section className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-softblue text-forest font-bold text-sm">
            <ShieldAlert className="w-4 h-4 text-safe" />
            {t.community.badge}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-forest">{t.community.title}</h1>
          <p className="text-lg sm:text-xl text-muted">{t.community.subtitle}</p>
        </section>

        <div className="rounded-2xl bg-softblue border border-borderline p-4 flex items-start gap-3 text-base text-ink">
          <Info className="w-5 h-5 text-forest shrink-0 mt-0.5" />
          <span>{t.community.privacyNote}</span>
        </div>

        {trends.by_category?.length > 0 && (
          <section className="hc-card bg-surface border border-borderline rounded-card p-6 shadow-card space-y-3">
            <h2 className="text-xl font-bold text-forest">{t.community.trendsTitle}</h2>
            <div className="flex flex-wrap gap-3">
              {trends.by_category.map((item) => (
                <div key={item.category} className="px-4 py-2.5 rounded-full bg-canvas border border-borderline">
                  <span className="font-bold text-ink">{item.category}</span>
                  <span className="ml-2 px-2.5 py-0.5 rounded-full bg-forest text-white text-sm font-bold">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <section className="hc-card bg-surface border border-borderline rounded-card p-6 shadow-card space-y-4">
            <h2 className="text-2xl font-bold text-forest">{t.community.formTitle}</h2>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label htmlFor="com-cat" className="block text-sm font-bold text-ink mb-1">
                  {t.community.categoryLabel}
                </label>
                <select
                  id="com-cat"
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="w-full min-h-[48px] rounded-xl border-2 border-borderline px-3 text-base"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="com-chan" className="block text-sm font-bold text-ink mb-1">
                    {t.community.channelLabel}
                  </label>
                  <select
                    id="com-chan"
                    value={form.channel}
                    onChange={(e) => setForm((f) => ({ ...f, channel: e.target.value }))}
                    className="w-full min-h-[48px] rounded-xl border-2 border-borderline px-3 text-base"
                  >
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="SMS">SMS</option>
                    <option value="Phone Call">Phone Call</option>
                    <option value="Email">Email</option>
                    <option value="QR / UPI">QR / UPI</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="com-reg" className="block text-sm font-bold text-ink mb-1">
                    {t.community.regionLabel}
                  </label>
                  <input
                    id="com-reg"
                    type="text"
                    value={form.region}
                    onChange={(e) => setForm((f) => ({ ...f, region: e.target.value }))}
                    className="w-full min-h-[48px] rounded-xl border-2 border-borderline px-3 text-base"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="com-sum" className="block text-sm font-bold text-ink mb-1">
                  {t.community.summaryLabel}
                </label>
                <input
                  id="com-sum"
                  type="text"
                  required
                  value={form.warning_summary}
                  onChange={(e) => setForm((f) => ({ ...f, warning_summary: e.target.value }))}
                  className="w-full min-h-[48px] rounded-xl border-2 border-borderline px-3 text-base"
                />
              </div>
              <div>
                <label htmlFor="com-desc" className="block text-sm font-bold text-ink mb-1">
                  {t.community.descLabel}
                </label>
                <textarea
                  id="com-desc"
                  rows={4}
                  required
                  value={form.pattern_description}
                  onChange={(e) => setForm((f) => ({ ...f, pattern_description: e.target.value }))}
                  className="w-full rounded-xl border-2 border-borderline p-3 text-base"
                />
              </div>
              <AccessibleButton type="submit" variant="primary" icon={Send} fullWidth disabled={submitting}>
                {t.community.submitBtn}
              </AccessibleButton>
            </form>
          </section>

          <section className="lg:col-span-2 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-bold text-forest">{t.community.feedTitle}</h2>
              <div className="flex flex-wrap gap-2">
                {['all', 'confirmed', 'reviewed', 'unverified'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`min-h-[40px] px-3.5 rounded-full border text-sm font-bold ${
                      statusFilter === st ? 'bg-lime text-forest border-lime' : 'bg-surface text-ink border-borderline'
                    }`}
                  >
                    {t.community.filters[st]}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <p className="text-muted text-lg">{t.common.loading}</p>
            ) : (
              <div className="space-y-4">
                {reports.map((rep) => {
                  const st = STATUS_STYLE[rep.verification_status] || STATUS_STYLE.unverified
                  return (
                    <article
                      key={rep.id}
                      className="hc-card bg-surface border border-borderline rounded-card p-5 shadow-card space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-lg text-forest">
                          {rep.category} • {rep.channel} ({rep.region})
                        </span>
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${st.cls}`}>
                          <st.Icon className="w-4 h-4" />
                          {st.label}
                        </span>
                      </div>
                      <p className="font-semibold text-base text-ink">{rep.warning_summary}</p>
                      <p className="text-base text-muted bg-canvas p-3.5 rounded-xl border border-borderline">
                        {rep.masked_pattern}
                      </p>
                      <p className="text-xs font-semibold text-muted">{rep.source_label}</p>
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  )
}
