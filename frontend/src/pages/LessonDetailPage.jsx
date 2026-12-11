import React, { useEffect, useState } from 'react'
import { ArrowLeft, CheckCircle2, FileBadge2, KeyRound, Landmark, Link2, Mic, Package, QrCode, ShieldAlert, ShieldCheck, Smartphone, TrendingUp, Users, Volume2, VolumeX, Zap } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AccessibleButton from '../components/AccessibleButton'
import AppShell from '../components/AppShell'
import { useAccessibility } from '../context/AccessibilityContext'
import { useToast } from '../context/ToastContext'
import { api, extractErrorMessage } from '../services/api'

const ILLUSTRATION_ICONS = {
  'shield-alert': ShieldAlert,
  'key-round': KeyRound,
  landmark: Landmark,
  'qr-code': QrCode,
  users: Users,
  'link-2': Link2,
  'trending-up': TrendingUp,
  'shield-check': ShieldCheck,
  mic: Mic,
  'file-badge': FileBadge2,
  package: Package,
  zap: Zap,
  smartphone: Smartphone,
}

export default function LessonDetailPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { prefs, t, isSpeaking, readAloud, stopAloud } = useAccessibility()
  const { showToast } = useToast()

  const [lesson, setLesson] = useState(null)
  const [answers, setAnswers] = useState({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true
    async function loadLesson() {
      setLoading(true)
      try {
        const res = await api.get(`/lessons/${slug}?language=${prefs.language}`)
        if (active) setLesson(res.data?.data?.lesson)
      } catch (err) {
        showToast(extractErrorMessage(err, 'Could not load lesson.'), 'error')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadLesson()
    return () => {
      active = false
    }
  }, [slug, prefs.language])

  const handleListen = () => {
    if (!lesson) return
    readAloud(`${lesson.title}. ${lesson.content}. ${lesson.example}. ${lesson.takeaway}`, lesson.title)
  }

  const handleSubmitQuiz = async (e) => {
    e.preventDefault()
    if (!lesson) return
    setSubmitting(true)
    try {
      const res = await api.post('/quizzes/attempts', {
        lesson_id: lesson.id,
        answers,
        language: prefs.language,
      })
      const attempt = res.data?.data?.attempt
      navigate(`/academy/quiz-results/${attempt.id}`, { state: { attempt } })
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not submit quiz.'), 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const IllustrationIcon = ILLUSTRATION_ICONS[lesson?.illustration_key] || ShieldCheck

  return (
    <AppShell pageTitle={lesson?.title || t.academy.title}>
      <div className="space-y-6">
        <Link to="/academy" className="inline-flex items-center gap-2 font-bold text-forest hover:underline">
          <ArrowLeft className="w-4 h-4" /> {t.academy.backAcademy}
        </Link>

        {loading || !lesson ? (
          <div className="hc-card bg-surface border border-borderline rounded-card p-8 text-lg text-muted">
            {t.common.loading}
          </div>
        ) : (
          <>
            <article className="hc-card bg-surface border border-borderline rounded-card p-6 sm:p-10 shadow-card space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-softblue text-forest flex items-center justify-center shrink-0">
                    <IllustrationIcon className="w-9 h-9 text-safe" />
                  </div>
                  <div>
                    <span className="text-sm font-bold text-safe uppercase">{lesson.category}</span>
                    <h1 className="text-2xl sm:text-4xl font-bold text-forest">{lesson.title}</h1>
                  </div>
                </div>

                {isSpeaking ? (
                  <AccessibleButton variant="danger" size="sm" icon={VolumeX} onClick={stopAloud}>
                    {t.academy.stopReading}
                  </AccessibleButton>
                ) : (
                  <AccessibleButton variant="amber" size="sm" icon={Volume2} onClick={handleListen}>
                    {t.academy.listenLesson}
                  </AccessibleButton>
                )}
              </div>

              <p className="text-lg sm:text-xl text-ink leading-relaxed whitespace-pre-line">
                {lesson.content}
              </p>

              <div className="rounded-2xl bg-[#FFF6E5] border border-warning/40 p-5 space-y-1.5">
                <h2 className="text-lg font-bold text-[#8F5906]">{t.academy.realExample}</h2>
                <p className="text-lg text-ink italic">{lesson.example}</p>
              </div>

              <div className="rounded-2xl bg-[#E9F9EE] border border-safe/40 p-5 flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-safe shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-lg font-bold text-safe">{t.academy.takeaway}</h2>
                  <p className="text-lg font-semibold text-ink">{lesson.takeaway}</p>
                </div>
              </div>
            </article>

            {lesson.questions?.length > 0 && (
              <section className="hc-card bg-surface border border-borderline rounded-card p-6 sm:p-8 shadow-card space-y-5">
                <h2 className="text-2xl font-bold text-forest">{t.academy.quizTitle}</h2>
                <form onSubmit={handleSubmitQuiz} className="space-y-6">
                  {lesson.questions.map((q, qIdx) => (
                    <fieldset key={q.id} className="space-y-3 border-b border-borderline pb-5 last:border-b-0">
                      <legend className="text-lg sm:text-xl font-bold text-ink">
                        {qIdx + 1}. {q.question}
                      </legend>
                      <div className="space-y-2.5">
                        {q.options.map((opt, optIdx) => {
                          const checked = answers[q.id] === optIdx
                          return (
                            <label
                              key={optIdx}
                              className={`flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer text-base sm:text-lg ${
                                checked
                                  ? 'border-forest bg-softblue font-semibold'
                                  : 'border-borderline bg-white hover:bg-canvas'
                              }`}
                            >
                              <input
                                type="radio"
                                name={`q-${q.id}`}
                                checked={checked}
                                onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                                className="w-5 h-5"
                              />
                              <span>{opt}</span>
                            </label>
                          )
                        })}
                      </div>
                    </fieldset>
                  ))}

                  <AccessibleButton
                    type="submit"
                    variant="primary"
                    disabled={submitting || Object.keys(answers).length < lesson.questions.length}
                  >
                    {submitting ? t.academy.checkingQuiz : t.academy.submitQuiz}
                  </AccessibleButton>
                </form>
              </section>
            )}
          </>
        )}
      </div>
    </AppShell>
  )
}
