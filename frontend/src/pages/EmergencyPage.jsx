import React, { useState } from 'react'
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  ExternalLink,
  Info,
  LifeBuoy,
  PhoneCall,
  Search,
  ShieldAlert,
  Volume2,
} from 'lucide-react'
import AccessibleButton from '../components/AccessibleButton'
import AppShell from '../components/AppShell'
import { useAccessibility } from '../context/AccessibilityContext'

const BANK_HELPLINES = [
  { name: 'State Bank of India (SBI)', phone: '1800 1234', sms: 'BLOCK <Last 4 digits> to 567676' },
  { name: 'HDFC Bank', phone: '1800 202 6161', sms: 'BLOCKCC <Last 4 digits> to 5676712' },
  { name: 'ICICI Bank', phone: '1800 1080', sms: 'BLOCK <Last 4 digits> to 9215676766' },
  { name: 'Punjab National Bank (PNB)', phone: '1800 180 2222', sms: 'HOT <Card Number> to 5607040' },
  { name: 'Bank of Baroda (BoB)', phone: '1800 5700', sms: 'BLOCK <Last 4 digits> to 8422009988' },
  { name: 'Axis Bank', phone: '1860 419 5555', sms: 'BLOCKCARD <Last 4 digits> to 56161600' },
]

export default function EmergencyPage() {
  const { t, readAloud } = useAccessibility()
  const [selectedId, setSelectedId] = useState('otp')
  const [bankQuery, setBankQuery] = useState('')
  const [copiedPhone, setCopiedPhone] = useState('')

  // 1930 Call-Prep Helper state
  const [prep, setPrep] = useState({ amount: '', bank: '', utr: '' })
  const [prepCopied, setPrepCopied] = useState(false)

  const scenarios = t.emergency.scenarios || []
  const active = scenarios.find((s) => s.id === selectedId) || scenarios[0]

  const filteredBanks = BANK_HELPLINES.filter((b) =>
    b.name.toLowerCase().includes(bankQuery.trim().toLowerCase())
  )

  const handleCopy = (phone) => {
    navigator.clipboard?.writeText(phone).catch(() => {})
    setCopiedPhone(phone)
    setTimeout(() => setCopiedPhone(''), 2000)
  }

  const handleCopyPrep = () => {
    const summary = `Incident Summary: Scenario="${active?.title || ''}", Amount=₹${prep.amount || 'N/A'}, Bank/App=${prep.bank || 'N/A'}, Date/UTR=${prep.utr || 'N/A'}`
    navigator.clipboard?.writeText(summary).catch(() => {})
    setPrepCopied(true)
    setTimeout(() => setPrepCopied(false), 2500)
  }

  return (
    <AppShell pageTitle={t.nav.emergency}>
      <div className="space-y-7">
        {/* Unique Royal Navy + Coral Alert Emergency Command Banner */}
        <section className="hc-card rounded-card bg-gradient-to-br from-[#13294B] via-[#1B3A6B] to-[#0D1E3A] text-white p-6 sm:p-9 shadow-elevated grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-danger text-white text-xs sm:text-sm font-extrabold">
                <LifeBuoy className="w-4 h-4" />
                {t.emergency.badge}
              </span>
              <span className="px-3.5 py-1 rounded-full bg-white/15 text-mint text-xs sm:text-sm font-bold">
                {t.emergency.sourceTag}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">
              {t.emergency.title}
            </h1>
            <p className="text-base sm:text-lg text-blue-100 leading-relaxed max-w-2xl">
              {t.emergency.heroDesc}
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-3">
            <a
              href="tel:1930"
              className="min-h-[60px] px-6 py-3.5 rounded-btn bg-danger text-white font-extrabold text-xl hover:bg-[#a62929] inline-flex items-center justify-center gap-2.5 shadow-elevated"
            >
              <PhoneCall className="w-6 h-6 shrink-0" />
              <span>{t.emergency.dialBtn}</span>
            </a>
            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[54px] px-6 py-3 rounded-btn bg-mint text-pine font-extrabold text-lg hover:bg-limehover inline-flex items-center justify-center gap-2"
            >
              <span>cybercrime.gov.in</span>
              <ExternalLink className="w-5 h-5 shrink-0" />
            </a>
          </div>
        </section>

        {/* Interactive Recovery Playbook + 1930 Call-Prep Helper */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Playbook Selector & Steps */}
          <section className="lg:col-span-8 hc-card bg-surface border border-borderline rounded-card p-6 sm:p-8 shadow-card space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-bold text-pine">{t.emergency.scenariosTitle}</h2>
              {active && (
                <AccessibleButton
                  variant="amber"
                  size="sm"
                  icon={Volume2}
                  onClick={() => readAloud(`${active.title}. ${active.steps.join('. ')}`, active.title)}
                >
                  {t.emergency.readStepsBtn}
                </AccessibleButton>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {scenarios.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setSelectedId(sc.id)}
                  className={`min-h-[52px] px-4 py-2.5 rounded-xl border-2 text-left font-bold text-sm sm:text-base transition-colors ${
                    selectedId === sc.id
                      ? 'bg-pine text-white border-pine'
                      : 'bg-canvas text-ink border-borderline hover:border-pine/40'
                  }`}
                >
                  {sc.title}
                </button>
              ))}
            </div>

            {active && (
              <div className="rounded-2xl bg-canvas border border-borderline p-5 space-y-4">
                <h3 className="text-xl font-bold text-pine flex items-center gap-2">
                  <ShieldAlert className="w-6 h-6 text-danger shrink-0" />
                  <span>{active.title}</span>
                </h3>
                <ol className="space-y-3">
                  {active.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-base sm:text-lg text-ink">
                      <span className="w-8 h-8 rounded-lg bg-pine text-mint font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </section>

          {/* Unique Feature: 1930 Call-Prep Helper */}
          <section className="lg:col-span-4 hc-card bg-surface border border-borderline rounded-card p-6 shadow-card space-y-4">
            <div className="flex items-center gap-2.5 text-pine">
              <ClipboardCheck className="w-6 h-6 text-teal shrink-0" />
              <h2 className="text-xl font-bold">{t.emergency.prepTitle}</h2>
            </div>
            <p className="text-sm sm:text-base text-muted">{t.emergency.prepDesc}</p>

            <div className="space-y-3">
              <div>
                <label htmlFor="prep-amount" className="block text-sm font-bold text-ink mb-1">
                  {t.emergency.prepAmount}
                </label>
                <input
                  id="prep-amount"
                  type="text"
                  value={prep.amount}
                  onChange={(e) => setPrep((p) => ({ ...p, amount: e.target.value }))}
                  placeholder={t.emergency.prepAmountPh}
                  className="w-full min-h-[46px] rounded-xl border border-borderline px-3.5 text-base"
                />
              </div>
              <div>
                <label htmlFor="prep-bank" className="block text-sm font-bold text-ink mb-1">
                  {t.emergency.prepBank}
                </label>
                <input
                  id="prep-bank"
                  type="text"
                  value={prep.bank}
                  onChange={(e) => setPrep((p) => ({ ...p, bank: e.target.value }))}
                  placeholder={t.emergency.prepBankPh}
                  className="w-full min-h-[46px] rounded-xl border border-borderline px-3.5 text-base"
                />
              </div>
              <div>
                <label htmlFor="prep-utr" className="block text-sm font-bold text-ink mb-1">
                  {t.emergency.prepUtr}
                </label>
                <input
                  id="prep-utr"
                  type="text"
                  value={prep.utr}
                  onChange={(e) => setPrep((p) => ({ ...p, utr: e.target.value }))}
                  placeholder={t.emergency.prepUtrPh}
                  className="w-full min-h-[46px] rounded-xl border border-borderline px-3.5 text-base"
                />
              </div>
              <AccessibleButton variant="lime" size="sm" fullWidth icon={prepCopied ? Check : Copy} onClick={handleCopyPrep}>
                {prepCopied ? t.emergency.prepCopied : t.emergency.prepCopyBtn}
              </AccessibleButton>
            </div>
          </section>
        </div>

        {/* Golden Hour Timeline */}
        <section className="hc-card bg-surface border border-borderline rounded-card p-6 sm:p-8 shadow-card space-y-5">
          <div className="flex items-start gap-3">
            <Clock className="w-6 h-6 text-pine shrink-0 mt-1" />
            <div>
              <h2 className="text-2xl font-bold text-pine">{t.emergency.goldenHourTitle}</h2>
              <p className="text-base sm:text-lg text-muted mt-1">{t.emergency.goldenHourDesc}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(t.emergency.steps || []).map((st) => (
              <div key={st.num} className="rounded-2xl border border-borderline bg-softblue/60 p-5 space-y-2.5">
                <div className="w-9 h-9 rounded-xl bg-pine text-mint font-extrabold flex items-center justify-center">
                  {st.num}
                </div>
                <h3 className="text-lg font-bold text-ink">{st.title}</h3>
                <p className="text-base text-muted leading-relaxed">{st.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Searchable Official Bank Grievance & Card Blocking Helplines */}
        <section className="hc-card bg-surface border border-borderline rounded-card p-6 sm:p-8 shadow-card space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-pine">{t.emergency.banksTitle}</h2>
              <p className="text-base text-muted mt-1">{t.emergency.banksSubtitle}</p>
            </div>
            <div className="relative w-full md:w-80">
              <Search className="w-5 h-5 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={bankQuery}
                onChange={(e) => setBankQuery(e.target.value)}
                placeholder={t.emergency.bankSearchPlaceholder}
                aria-label={t.emergency.bankSearchPlaceholder}
                className="w-full min-h-[48px] pl-11 pr-4 rounded-xl border-2 border-borderline text-base focus:border-pine"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBanks.map((bank) => (
              <article
                key={bank.name}
                className="rounded-2xl border border-borderline bg-canvas p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold text-ink">{bank.name}</h3>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xl font-extrabold text-pine">{bank.phone}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(bank.phone)}
                      className="min-h-[36px] px-3 rounded-lg border border-borderline bg-white text-xs font-bold text-ink inline-flex items-center gap-1 hover:bg-softblue"
                    >
                      {copiedPhone === bank.phone ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-safe" />
                          <span>{t.common.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{t.common.copy}</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm text-muted pt-1">
                    <strong>{t.emergency.smsBlockLabel}</strong> {bank.sms}
                  </p>
                </div>

                <a
                  href={`tel:${bank.phone.replace(/\s+/g, '')}`}
                  className="min-h-[46px] px-4 rounded-xl bg-pine text-white font-bold text-base hover:bg-[#0c1c36] inline-flex items-center justify-center gap-2"
                >
                  <PhoneCall className="w-4 h-4 text-mint" />
                  <span>{t.common.callNow}</span>
                </a>
              </article>
            ))}
          </div>
        </section>

        {/* Evidence Checklist */}
        <section className="hc-card bg-surface border border-borderline rounded-card p-6 sm:p-8 shadow-card space-y-4">
          <h2 className="text-2xl font-bold text-pine">{t.emergency.checklistTitle}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(t.emergency.checklist || []).map((item) => (
              <div key={item} className="flex items-start gap-3 p-3.5 rounded-2xl bg-canvas border border-borderline">
                <CheckCircle2 className="w-5 h-5 text-safe shrink-0 mt-0.5" />
                <span className="text-base text-ink font-medium">{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Disclaimer */}
        <div className="rounded-card bg-softblue border border-borderline p-5 flex items-start gap-3 text-base text-ink">
          <Info className="w-6 h-6 text-pine shrink-0 mt-0.5" />
          <p>{t.emergency.disclaimer}</p>
        </div>
      </div>
    </AppShell>
  )
}
