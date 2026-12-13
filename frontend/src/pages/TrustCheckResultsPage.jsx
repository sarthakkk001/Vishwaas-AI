import React, { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Info,
  LifeBuoy,
  ShieldCheck,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import AccessibleButton from '../components/AccessibleButton'
import AppShell from '../components/AppShell'
import RiskIndicator from '../components/RiskIndicator'
import { useAccessibility } from '../context/AccessibilityContext'
import { useToast } from '../context/ToastContext'
import { localizeName, localizeRelation } from '../i18n/nameLocalization'
import { api, extractErrorMessage } from '../services/api'

export default function TrustCheckResultsPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { t, prefs, isSpeaking, readAloud, stopAloud } = useAccessibility()
  const { showToast } = useToast()

  const [analysis, setAnalysis] = useState(location.state?.analysis || null)
  const [loading, setLoading] = useState(!location.state?.analysis)
  const [errorMsg, setErrorMsg] = useState('')

  const [contacts, setContacts] = useState([])
  const [verifyOpen, setVerifyOpen] = useState(false)
  const [selectedContactId, setSelectedContactId] = useState('')
  const [consentChecked, setConsentChecked] = useState(true)
  const [sendingVerify, setSendingVerify] = useState(false)

  useEffect(() => {
    let active = true
    async function loadData() {
      try {
        const [res, famRes] = await Promise.all([
          analysis ? Promise.resolve(null) : api.get(`/trustcheck/history/${id}`),
          api.get('/family/contacts'),
        ])
        if (!active) return
        if (res) setAnalysis(res.data?.data?.analysis)
        const famList = famRes.data?.data?.contacts || []
        setContacts(famList)
        if (famList[0]) setSelectedContactId(famList[0].id)
      } catch (err) {
        if (active) setErrorMsg(extractErrorMessage(err, 'Could not load analysis results.'))
      } finally {
        if (active) setLoading(false)
      }
    }
    loadData()
    return () => {
      active = false
    }
  }, [id])

  useEffect(() => {
    if (analysis && prefs.auto_read_results) {
      readAloud(`${analysis.headline}. ${analysis.simple_explanation}`, t.a11y.speakingActive)
    }
  }, [analysis?.id])

  const handleReadAdvice = () => {
    if (!analysis) return
    const speechParts = [
      analysis.headline,
      analysis.simple_explanation,
      ...(analysis.indicators || []).map((i) => i.title),
      ...(analysis.recommended_actions || []),
    ]
    readAloud(speechParts.join('. '), t.a11y.speakingActive)
  }

  const handleSendFamilyVerification = async (e) => {
    e.preventDefault()
    if (!selectedContactId) {
      navigate('/family-circle')
      return
    }
    setSendingVerify(true)
    try {
      await api.post('/family/verification-requests', {
        trusted_contact_id: selectedContactId,
        analysis_id: analysis.id,
        request_title: analysis.risk_category,
        shared_summary: `${analysis.input_preview} — ${analysis.simple_explanation}`,
        consent_confirmed: consentChecked,
      })
      showToast('Verification request sent!', 'success')
      setVerifyOpen(false)
      navigate('/family-circle')
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to send verification request.'), 'error')
    } finally {
      setSendingVerify(false)
    }
  }

  return (
    <AppShell pageTitle={t.nav.trustcheck}>
      <div className="space-y-6">
        <Link to="/trustcheck" className="inline-flex items-center gap-2 font-bold text-forest hover:underline">
          <ArrowLeft className="w-4 h-4" /> {t.trustcheck.backToCentre}
        </Link>

        {loading ? (
          <div className="hc-card bg-surface border border-borderline rounded-card p-8 text-center text-lg text-muted">
            {t.common.loading}
          </div>
        ) : errorMsg || !analysis ? (
          <div className="hc-card bg-surface border border-borderline rounded-card p-8 text-center space-y-4">
            <p className="text-xl font-bold text-danger">{errorMsg || 'Not found'}</p>
            <AccessibleButton onClick={() => navigate('/trustcheck')}>{t.trustcheck.checkAnother}</AccessibleButton>
          </div>
        ) : (
          <>
            <section className="hc-card bg-surface border border-borderline rounded-card p-6 sm:p-8 shadow-card space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <RiskIndicator level={analysis.risk_level} />
                <span className="text-sm font-semibold text-muted">
                  {analysis.created_at ? new Date(analysis.created_at).toLocaleString() : t.common.justNow}
                </span>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-bold text-safe uppercase tracking-wider">{analysis.risk_category}</p>
                <h1 className="text-2xl sm:text-4xl font-bold text-forest">{analysis.headline}</h1>
                <p className="text-lg sm:text-xl text-ink leading-relaxed">{analysis.simple_explanation}</p>
              </div>

              <div className="rounded-2xl bg-canvas border border-borderline p-4">
                <p className="text-sm font-bold text-muted mb-1">{t.trustcheck.checkedPreview}</p>
                <p className="text-base text-ink break-words">{analysis.input_preview}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                <AccessibleButton
                  variant="lime"
                  icon={Users}
                  onClick={() => {
                    if (contacts.length === 0) navigate('/family-circle')
                    else setVerifyOpen(true)
                  }}
                >
                  {t.trustcheck.verifyWithFamily}
                </AccessibleButton>

                {isSpeaking ? (
                  <AccessibleButton variant="danger" icon={VolumeX} onClick={stopAloud}>
                    {t.a11y.stopSpeaking}
                  </AccessibleButton>
                ) : (
                  <AccessibleButton variant="amber" icon={Volume2} onClick={handleReadAdvice}>
                    {t.trustcheck.readAdviceAloud}
                  </AccessibleButton>
                )}

                <AccessibleButton variant="outline" icon={ShieldCheck} onClick={() => navigate('/trustcheck')}>
                  {t.trustcheck.checkAnother}
                </AccessibleButton>

                <AccessibleButton variant="soft" icon={LifeBuoy} onClick={() => navigate('/emergency')}>
                  {t.trustcheck.getHelp}
                </AccessibleButton>
              </div>
            </section>

            {analysis.extracted_data && (
              <section className="hc-card bg-surface border border-borderline rounded-card p-6 shadow-card space-y-3">
                <h2 className="text-xl font-bold text-forest">{t.trustcheck.extractedInfo}</h2>
                {analysis.analysis_type === 'image' && analysis.extracted_data.extracted_fields && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-xl bg-canvas border border-borderline">
                      <p className="text-sm text-muted">₹</p>
                      <p className="font-bold text-lg text-ink">
                        {analysis.extracted_data.extracted_fields.amount
                          ? `₹${analysis.extracted_data.extracted_fields.amount}`
                          : '—'}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-canvas border border-borderline">
                      <p className="text-sm text-muted">UTR / Ref</p>
                      <p className="font-bold text-lg text-ink">
                        {analysis.extracted_data.extracted_fields.transaction_reference || '—'}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-canvas border border-borderline">
                      <p className="text-sm text-muted">Date</p>
                      <p className="font-bold text-lg text-ink">
                        {analysis.extracted_data.extracted_fields.date_time || '—'}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-canvas border border-borderline">
                      <p className="text-sm text-muted">Status</p>
                      <p className="font-bold text-lg text-ink">
                        {analysis.extracted_data.extracted_fields.displayed_status || '—'}
                      </p>
                    </div>
                  </div>
                )}

                {analysis.analysis_type === 'qr' && analysis.extracted_data.extracted && (
                  <div className="p-4 rounded-xl bg-canvas border border-borderline space-y-1 text-base">
                    <p><strong>Type:</strong> {analysis.extracted_data.payload_type}</p>
                    {analysis.extracted_data.extracted.upi_id && (
                      <p><strong>UPI ID:</strong> {analysis.extracted_data.extracted.upi_id}</p>
                    )}
                    {analysis.extracted_data.extracted.amount && (
                      <p><strong>₹:</strong> ₹{analysis.extracted_data.extracted.amount}</p>
                    )}
                  </div>
                )}

                {analysis.analysis_type === 'url' && (
                  <div className="p-4 rounded-xl bg-canvas border border-borderline space-y-1 text-base">
                    <p><strong>Host:</strong> {analysis.extracted_data.host}</p>
                    <p><strong>HTTPS:</strong> {analysis.extracted_data.is_https ? 'Yes' : 'No (HTTP)'}</p>
                  </div>
                )}

                {analysis.analysis_type === 'audio' && (
                  <div className="p-4 rounded-xl bg-canvas border border-borderline space-y-2 text-base">
                    <p>{analysis.extracted_data.transcript || '—'}</p>
                    <p className="text-sm text-muted">{analysis.extracted_data.experimental_deepfake_notice}</p>
                  </div>
                )}
              </section>
            )}

            <section className="hc-card bg-surface border border-borderline rounded-card p-6 sm:p-8 shadow-card space-y-4">
              <h2 className="text-2xl font-bold text-forest">{t.trustcheck.whyConcerned}</h2>
              {(!analysis.indicators || analysis.indicators.length === 0) ? (
                <div className="rounded-2xl bg-[#E9F9EE] border border-safe/30 p-4 flex items-center gap-3 text-safe font-semibold">
                  <CheckCircle2 className="w-6 h-6 shrink-0" />
                  <span>{t.trustcheck.noIndicatorsSafe}</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {analysis.indicators.map((ind) => (
                    <div
                      key={ind.id || ind.code}
                      className="rounded-2xl border border-borderline bg-canvas p-4 sm:p-5 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-lg sm:text-xl font-bold text-ink flex items-center gap-2">
                          <AlertTriangle
                            className={`w-5 h-5 shrink-0 ${
                              ind.severity === 'high' ? 'text-danger' : 'text-[#9a6308]'
                            }`}
                          />
                          <span>{ind.title}</span>
                        </h3>
                        <span
                          className={`px-3 py-0.5 rounded-full text-xs font-bold uppercase ${
                            ind.severity === 'high'
                              ? 'bg-[#FDECEF] text-danger'
                              : ind.severity === 'medium'
                              ? 'bg-[#FFF6E5] text-[#8F5906]'
                              : 'bg-softblue text-forest'
                          }`}
                        >
                          {ind.severity}
                        </span>
                      </div>
                      <p className="text-base sm:text-lg text-muted hc-muted">{ind.explanation}</p>
                      {ind.evidence_excerpt && (
                        <p className="text-sm text-forest font-bold">
                          &ldquo;{ind.evidence_excerpt}&rdquo;
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="hc-card bg-surface border border-borderline rounded-card p-6 sm:p-8 shadow-card space-y-4">
              <h2 className="text-2xl font-bold text-forest">{t.trustcheck.whatToDo}</h2>
              <ol className="space-y-3">
                {(analysis.recommended_actions || []).map((step, index) => (
                  <li key={index} className="flex items-start gap-3.5 text-base sm:text-lg text-ink">
                    <span className="w-8 h-8 rounded-full bg-forest text-white font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section className="rounded-card bg-softblue border border-borderline p-5 flex items-start gap-3">
              <Info className="w-6 h-6 text-forest shrink-0 mt-0.5" />
              <div className="space-y-1 text-sm sm:text-base text-muted">
                <p className="font-semibold text-ink">{analysis.ai_limitation_note}</p>
                <p>{analysis.ai_provider}</p>
              </div>
            </section>
          </>
        )}

        {verifyOpen && (
          <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4">
            <form
              onSubmit={handleSendFamilyVerification}
              className="hc-card bg-surface border border-borderline rounded-card max-w-lg w-full p-6 sm:p-8 shadow-elevated space-y-4"
            >
              <h2 className="text-2xl font-bold text-forest">{t.trustcheck.verifyWithFamily}</h2>
              <div>
                <label htmlFor="vf-contact" className="block text-base font-bold text-ink mb-1.5">
                  {t.family.contactLabel}
                </label>
                <select
                  id="vf-contact"
                  value={selectedContactId}
                  onChange={(e) => setSelectedContactId(e.target.value)}
                  className="w-full min-h-[50px] rounded-xl border-2 border-borderline px-4 text-lg"
                >
                  {contacts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {localizeName(c.contact_name, prefs.language)} ({localizeRelation(c.relationship_label, prefs.language)})
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-start gap-3 text-base text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="w-5 h-5 mt-1"
                />
                <span>{t.family.consentLabel}</span>
              </label>

              <div className="flex flex-col sm:flex-row gap-3 justify-end pt-2">
                <AccessibleButton variant="outline" onClick={() => setVerifyOpen(false)}>
                  {t.common.cancel}
                </AccessibleButton>
                <AccessibleButton type="submit" variant="primary" disabled={sendingVerify || !consentChecked}>
                  {t.family.sendBtn}
                </AccessibleButton>
              </div>
            </form>
          </div>
        )}
      </div>
    </AppShell>
  )
}
