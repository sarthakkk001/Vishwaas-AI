import React, { useEffect, useState } from 'react'
import { ArrowLeft, Award, CheckCircle2, XCircle } from 'lucide-react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import AccessibleButton from '../components/AccessibleButton'
import AppShell from '../components/AppShell'
import { useAccessibility } from '../context/AccessibilityContext'
import { api } from '../services/api'

export default function QuizResultsPage() {
  const { attemptId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { prefs, t } = useAccessibility()
  const [attempt, setAttempt] = useState(location.state?.attempt || null)
  const [loading, setLoading] = useState(!location.state?.attempt)

  useEffect(() => {
    if (attempt) return
    let active = true
    async function load() {
      try {
        const res = await api.get(`/quizzes/attempts/${attemptId}?language=${prefs.language}`)
        if (active) setAttempt(res.data?.data?.attempt)
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [attemptId, attempt, prefs.language])

  return (
    <AppShell pageTitle={t.academy.quizTitle}>
      <div className="space-y-6">
        <Link to="/academy" className="inline-flex items-center gap-2 font-bold text-forest hover:underline">
          <ArrowLeft className="w-4 h-4" /> {t.academy.backAcademy}
        </Link>

        {loading || !attempt ? (
          <div className="hc-card bg-surface border border-borderline rounded-card p-8 text-lg text-muted">
            {t.common.loading}
          </div>
        ) : (
          <div className="space-y-6">
            <section className="hc-card bg-surface border border-borderline rounded-card p-6 sm:p-8 shadow-card text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#E9F9EE] text-safe flex items-center justify-center mx-auto">
                <Award className="w-9 h-9" />
              </div>
              <h1 className="text-3xl font-bold text-forest">{attempt.lesson_title}</h1>
              <p className="text-2xl font-bold text-safe">
                {attempt.score} / {attempt.total_questions}
              </p>
              {attempt.takeaway && (
                <div className="rounded-2xl bg-softblue border border-borderline p-4 text-base sm:text-lg font-semibold text-forest max-w-2xl mx-auto">
                  {t.academy.takeaway}: {attempt.takeaway}
                </div>
              )}
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-forest">{t.academy.answerReview}</h2>
              {(attempt.review || []).map((item, idx) => (
                <article
                  key={item.question_id || idx}
                  className="hc-card bg-surface border border-borderline rounded-card p-6 shadow-card space-y-2"
                >
                  <div className="flex items-start gap-3">
                    {item.is_correct ? (
                      <CheckCircle2 className="w-6 h-6 text-safe shrink-0 mt-1" />
                    ) : (
                      <XCircle className="w-6 h-6 text-danger shrink-0 mt-1" />
                    )}
                    <div className="space-y-1.5">
                      <h3 className="text-lg font-bold text-ink">{item.question}</h3>
                      <p className="text-base text-muted">
                        <strong>{item.options?.[item.chosen_index] || '—'}</strong>
                      </p>
                      <p className="text-base text-safe font-semibold">
                        ✓ {item.options?.[item.correct_index]}
                      </p>
                      <p className="text-base text-ink">{item.explanation}</p>
                    </div>
                  </div>
                </article>
              ))}
            </section>

            <div className="flex flex-wrap gap-3">
              <AccessibleButton variant="primary" onClick={() => navigate('/academy')}>
                {t.academy.moreLessons}
              </AccessibleButton>
              {attempt.lesson_slug && (
                <AccessibleButton variant="outline" onClick={() => navigate(`/academy/${attempt.lesson_slug}`)}>
                  {t.academy.reviewAgain}
                </AccessibleButton>
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  )
}
