import React, { useState } from 'react'
import {
  AudioLines,
  Link2,
  MessageSquareWarning,
  QrCode,
  Receipt,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import AccessibleButton from '../components/AccessibleButton'
import AppShell from '../components/AppShell'
import UploadComponent from '../components/UploadComponent'
import { useAccessibility } from '../context/AccessibilityContext'
import { useToast } from '../context/ToastContext'
import { api, extractErrorMessage } from '../services/api'

const SAMPLE_SCENARIOS = {
  en: [
    {
      label: 'Grandpa ₹25,000 Request',
      tab: 'message',
      value: "Grandpa, I urgently need ₹25,000. Please transfer it immediately. Don't call me.",
    },
    {
      label: 'Digital Arrest Threat',
      tab: 'message',
      value:
        'This is Mumbai Cyber Crime Branch. Your Aadhaar is linked to an illegal parcel. You are under digital arrest. Stay on video call, do not tell family, and transfer ₹50,000 for verification.',
    },
    {
      label: 'Fake Bank KYC Link',
      tab: 'url',
      value: 'http://bit.ly/sbi-kyc-update-urgent',
    },
  ],
  hi: [
    {
      label: 'दादाजी ₹25,000 अनुरोध',
      tab: 'message',
      value: 'दादाजी, मुझे तुरंत ₹25,000 की ज़रूरत है। कृपया अभी ट्रांसफर कर दें। मुझे कॉल मत करना।',
    },
    {
      label: 'डिजिटल अरेस्ट धमकी',
      tab: 'message',
      value:
        'यह मुंबई साइबर क्राइम ब्रांच है। आपके आधार से अवैध पार्सल मिला है। आप डिजिटल अरेस्ट में हैं। परिवार को न बताएं और ₹50,000 भेजें।',
    },
    {
      label: 'नकली बैंक KYC लिंक',
      tab: 'url',
      value: 'http://bit.ly/sbi-kyc-update-urgent',
    },
  ],
  mr: [
    {
      label: 'आजोबा ₹25,000 विनंती',
      tab: 'message',
      value: 'आजोबा, मला तात्काळ ₹25,000 ची गरज आहे. कृपया लगेच पाठवा. मला कॉल करू नका.',
    },
    {
      label: 'डिजिटल अरेस्ट धमकी',
      tab: 'message',
      value:
        'मी मुंबई सायबर क्राइम शाखेतून बोलत आहे. तुमच्या आधारशी बेकायदेशीर पार्सल जोडले आहे. तुम्हाला डिजिटल अरेस्ट केले आहे. कोणाला सांगू नका आणि ₹50,000 पाठवा.',
    },
    {
      label: 'बनावट बँक KYC लिंक',
      tab: 'url',
      value: 'http://bit.ly/sbi-kyc-update-urgent',
    },
  ],
}

export default function TrustCheckPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialTab = searchParams.get('tab') || 'message'
  const [activeTab, setActiveTab] = useState(
    ['message', 'url', 'qr', 'image', 'audio'].includes(initialTab) ? initialTab : 'message'
  )

  const { t, prefs, readAloud } = useAccessibility()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [messageText, setMessageText] = useState('')
  const [urlText, setUrlText] = useState('')
  const [qrFile, setQrFile] = useState(null)
  const [qrText, setQrText] = useState('')
  const [screenshotFile, setScreenshotFile] = useState(null)
  const [screenshotVisibleText, setScreenshotVisibleText] = useState('')
  const [audioFile, setAudioFile] = useState(null)
  const [audioTranscript, setAudioTranscript] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const switchTab = (tabId) => {
    setActiveTab(tabId)
    setSearchParams({ tab: tabId })
    setErrorMsg('')
  }

  const tabs = [
    { id: 'message', label: t.trustcheck.tabMessage, icon: MessageSquareWarning },
    { id: 'url', label: t.trustcheck.tabUrl, icon: Link2 },
    { id: 'qr', label: t.trustcheck.tabQr, icon: QrCode },
    { id: 'image', label: t.trustcheck.tabScreenshot, icon: Receipt },
    { id: 'audio', label: t.trustcheck.tabAudio, icon: AudioLines },
  ]

  const runAnalysis = async (fn) => {
    setErrorMsg('')
    setSubmitting(true)
    try {
      const res = await fn()
      const analysis = res.data?.data?.analysis
      if (analysis?.id) {
        navigate(`/trustcheck/results/${analysis.id}`, { state: { analysis } })
      }
    } catch (err) {
      const msg = extractErrorMessage(err, 'Could not complete analysis.')
      setErrorMsg(msg)
      showToast(msg, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleAnalyzeMessage = (e) => {
    e.preventDefault()
    runAnalysis(() => api.post('/trustcheck/message', { message: messageText, language: prefs.language }))
  }

  const handleAnalyzeUrl = (e) => {
    e.preventDefault()
    runAnalysis(() => api.post('/trustcheck/url', { url: urlText, language: prefs.language }))
  }

  const handleAnalyzeQr = (e) => {
    e.preventDefault()
    const fd = new FormData()
    fd.append('language', prefs.language)
    if (qrFile) fd.append('file', qrFile)
    if (qrText.trim()) fd.append('qr_text', qrText.trim())
    runAnalysis(() => api.post('/trustcheck/qr', fd))
  }

  const handleAnalyzeScreenshot = (e) => {
    e.preventDefault()
    if (!screenshotFile) {
      setErrorMsg(t.trustcheck.imgUploadLabel)
      return
    }
    const fd = new FormData()
    fd.append('language', prefs.language)
    fd.append('file', screenshotFile)
    if (screenshotVisibleText.trim()) fd.append('visible_text', screenshotVisibleText.trim())
    runAnalysis(() => api.post('/trustcheck/image', fd))
  }

  const handleAnalyzeAudio = (e) => {
    e.preventDefault()
    if (!audioFile) {
      setErrorMsg(t.trustcheck.audioUploadLabel)
      return
    }
    const fd = new FormData()
    fd.append('language', prefs.language)
    fd.append('file', audioFile)
    if (audioTranscript.trim()) fd.append('transcript', audioTranscript.trim())
    runAnalysis(() => api.post('/trustcheck/audio', fd))
  }

  const readTabInstructions = () => {
    readAloud(`${t.trustcheck.heading} ${t.trustcheck.description}`)
  }

  const scenarios = SAMPLE_SCENARIOS[prefs.language] || SAMPLE_SCENARIOS.en

  return (
    <AppShell pageTitle={t.nav.trustcheck}>
      <div className="space-y-6">
        <section className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-softblue text-forest font-bold text-sm">
            <ShieldCheck className="w-4 h-4 text-safe" />
            {t.trustcheck.badge}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-forest">{t.trustcheck.heading}</h1>
          <p className="text-lg sm:text-xl text-muted hc-muted">{t.trustcheck.description}</p>
        </section>

        <section className="bg-softblue/80 border border-borderline rounded-card p-4 sm:p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-forest">
            <Sparkles className="w-4 h-4 text-safe" />
            <span>{t.trustcheck.sampleHeading}</span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {scenarios.map((sc) => (
              <button
                key={sc.label}
                type="button"
                onClick={() => {
                  switchTab(sc.tab)
                  if (sc.tab === 'message') setMessageText(sc.value)
                  if (sc.tab === 'url') setUrlText(sc.value)
                }}
                className="min-h-[44px] px-4 py-2 rounded-full bg-white border border-borderline text-forest font-bold text-sm hover:border-forest transition-colors"
              >
                {sc.label}
              </button>
            ))}
          </div>
        </section>

        <div role="tablist" aria-label="TrustCheck input type" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const selected = activeTab === tab.id
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => switchTab(tab.id)}
                className={`min-h-[54px] px-4 py-3 rounded-full border-2 font-bold text-base flex items-center justify-center gap-2 transition-colors ${
                  selected
                    ? 'bg-lime text-forest border-lime shadow-sm'
                    : 'bg-surface text-ink border-borderline hover:bg-softblue'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            )
          })}
        </div>

        {errorMsg && (
          <div role="alert" className="rounded-2xl bg-[#FDECEF] border border-danger/40 text-danger p-4 font-semibold text-base">
            {errorMsg}
          </div>
        )}

        <section className="hc-card bg-surface border border-borderline rounded-card p-6 sm:p-8 shadow-card">
          {activeTab === 'message' && (
            <form onSubmit={handleAnalyzeMessage} className="space-y-4">
              <label htmlFor="tc-message-input" className="block text-xl font-bold text-ink">
                {t.trustcheck.messageLabel}
              </label>
              <textarea
                id="tc-message-input"
                rows={5}
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder={t.trustcheck.messagePlaceholder}
                className="w-full rounded-2xl border-2 border-borderline p-4 text-lg text-ink focus:border-forest"
              />
              <div className="flex flex-wrap gap-3">
                <AccessibleButton type="submit" variant="primary" icon={ShieldCheck} disabled={submitting || !messageText.trim()}>
                  {submitting ? t.trustcheck.analyzing : t.trustcheck.analyzeMessage}
                </AccessibleButton>
                <AccessibleButton type="button" variant="outline" onClick={() => setMessageText('')}>
                  {t.trustcheck.clear}
                </AccessibleButton>
                <AccessibleButton type="button" variant="amber" icon={Volume2} onClick={readTabInstructions}>
                  {t.trustcheck.readInstructions}
                </AccessibleButton>
              </div>
            </form>
          )}

          {activeTab === 'url' && (
            <form onSubmit={handleAnalyzeUrl} className="space-y-4">
              <label htmlFor="tc-url-input" className="block text-xl font-bold text-ink">
                {t.trustcheck.urlLabel}
              </label>
              <p className="text-base text-muted">{t.trustcheck.urlHint}</p>
              <input
                id="tc-url-input"
                type="text"
                value={urlText}
                onChange={(e) => setUrlText(e.target.value)}
                placeholder="http://bit.ly/bank-kyc-check"
                className="w-full min-h-[54px] rounded-2xl border-2 border-borderline px-4 text-lg text-ink focus:border-forest"
              />
              <div className="flex flex-wrap gap-3">
                <AccessibleButton type="submit" variant="primary" icon={Link2} disabled={submitting || !urlText.trim()}>
                  {submitting ? t.trustcheck.analyzing : t.trustcheck.urlBtn}
                </AccessibleButton>
                <AccessibleButton type="button" variant="outline" onClick={() => setUrlText('')}>
                  {t.trustcheck.clear}
                </AccessibleButton>
              </div>
            </form>
          )}

          {activeTab === 'qr' && (
            <form onSubmit={handleAnalyzeQr} className="space-y-5">
              <div className="rounded-2xl bg-[#FFF6E5] border border-warning/40 p-4 text-base text-[#8F5906] font-semibold">
                {t.trustcheck.qrWarning}
              </div>
              <UploadComponent
                id="tc-qr-upload"
                accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                selectedFile={qrFile}
                onFileSelect={setQrFile}
                label={t.trustcheck.qrUploadLabel}
                hint="PNG / JPG / JPEG"
              />
              <div>
                <label htmlFor="tc-qr-text" className="block text-base font-bold text-ink mb-1.5">
                  {t.trustcheck.qrTextLabel}
                </label>
                <input
                  id="tc-qr-text"
                  type="text"
                  value={qrText}
                  onChange={(e) => setQrText(e.target.value)}
                  placeholder="upi://pay?pa=example@upi&pn=Verify&am=5000"
                  className="w-full min-h-[52px] rounded-xl border-2 border-borderline px-4 text-lg"
                />
              </div>
              <AccessibleButton type="submit" variant="primary" icon={QrCode} disabled={submitting || (!qrFile && !qrText.trim())}>
                {submitting ? t.trustcheck.analyzing : t.trustcheck.qrBtn}
              </AccessibleButton>
            </form>
          )}

          {activeTab === 'image' && (
            <form onSubmit={handleAnalyzeScreenshot} className="space-y-5">
              <div className="rounded-2xl bg-[#FFF6E5] border border-warning/40 p-4 text-base text-[#8F5906] font-semibold">
                {t.trustcheck.imgWarning}
              </div>
              <UploadComponent
                id="tc-image-upload"
                accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                selectedFile={screenshotFile}
                onFileSelect={setScreenshotFile}
                label={t.trustcheck.imgUploadLabel}
                hint="PNG / JPG / JPEG (Max 5 MB)"
              />
              <div>
                <label htmlFor="tc-ocr-fallback" className="block text-base font-bold text-ink mb-1.5">
                  {t.trustcheck.imgFallbackLabel}
                </label>
                <textarea
                  id="tc-ocr-fallback"
                  rows={2}
                  value={screenshotVisibleText}
                  onChange={(e) => setScreenshotVisibleText(e.target.value)}
                  placeholder="₹15,000 UTR 412345678901"
                  className="w-full rounded-xl border-2 border-borderline p-3 text-base"
                />
              </div>
              <AccessibleButton type="submit" variant="primary" icon={Receipt} disabled={submitting || !screenshotFile}>
                {submitting ? t.trustcheck.analyzing : t.trustcheck.imgBtn}
              </AccessibleButton>
            </form>
          )}

          {activeTab === 'audio' && (
            <form onSubmit={handleAnalyzeAudio} className="space-y-5">
              <p className="text-base text-muted">{t.trustcheck.audioNote}</p>
              <UploadComponent
                id="tc-audio-upload"
                accept=".wav,.mp3,.ogg,.webm,.m4a,audio/*"
                selectedFile={audioFile}
                onFileSelect={setAudioFile}
                label={t.trustcheck.audioUploadLabel}
                hint="WAV / MP3 / OGG / WEBM / M4A (Max 10 MB)"
              />
              <div>
                <label htmlFor="tc-audio-transcript" className="block text-base font-bold text-ink mb-1.5">
                  {t.trustcheck.audioTranscriptLabel}
                </label>
                <textarea
                  id="tc-audio-transcript"
                  rows={3}
                  value={audioTranscript}
                  onChange={(e) => setAudioTranscript(e.target.value)}
                  className="w-full rounded-xl border-2 border-borderline p-3 text-base"
                />
              </div>
              <AccessibleButton type="submit" variant="primary" icon={AudioLines} disabled={submitting || !audioFile}>
                {submitting ? t.trustcheck.analyzing : t.trustcheck.audioBtn}
              </AccessibleButton>
            </form>
          )}
        </section>
      </div>
    </AppShell>
  )
}
