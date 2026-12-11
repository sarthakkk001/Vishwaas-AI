import React, { useEffect, useState } from 'react'
import { Award, BookOpen } from 'lucide-react'
import AppShell from '../components/AppShell'
import SafetyLessonCard from '../components/SafetyLessonCard'
import { useAccessibility } from '../context/AccessibilityContext'
import { api } from '../services/api'

export default function AcademyPage() {
  const { prefs, t } = useAccessibility()
  const [lessons, setLessons] = useState([])
  const [completedCount, setCompletedCount] = useState(0)
  const [totalCount, setTotalCount] = useState(0)
  const [selectedCategory, setSelectedCategory] = useState('__ALL__')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function loadLessons() {
      setLoading(true)
      try {
        const res = await api.get(`/lessons?language=${prefs.language}`)
        if (!active) return
        setLessons(res.data?.data?.lessons || [])
        setCompletedCount(res.data?.data?.completed_count || 0)
        setTotalCount(res.data?.data?.total_count || 0)
      } finally {
        if (active) setLoading(false)
      }
    }
    loadLessons()
    return () => {
      active = false
    }
  }, [prefs.language])

  const categories = ['__ALL__', ...Array.from(new Set(lessons.map((l) => l.category)))]
  const visibleLessons =
    selectedCategory === '__ALL__' ? lessons : lessons.filter((l) => l.category === selectedCategory)
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  return (
    <AppShell pageTitle={t.academy.title}>
      <div className="space-y-8">
        <section className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-softblue text-forest font-bold text-sm">
            <BookOpen className="w-4 h-4 text-safe" />
            {t.academy.badge}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-forest">{t.academy.title}</h1>
          <p className="text-lg sm:text-xl text-muted hc-muted">{t.academy.subtitle}</p>
        </section>

        <section className="hc-card bg-surface border border-borderline rounded-card p-6 shadow-card space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 font-bold text-xl text-forest">
              <Award className="w-6 h-6 text-safe" />
              <span>{t.academy.progressTitle}</span>
            </div>
            <span className="font-bold text-lg text-forest">
              {completedCount} / {totalCount} {t.academy.completedOf} ({progressPct}%)
            </span>
          </div>
          <div className="w-full h-4 rounded-full bg-softblue overflow-hidden border border-borderline">
            <div className="h-full bg-forest transition-all duration-300" style={{ width: `${progressPct}%` }} />
          </div>
        </section>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[44px] px-4 py-2 rounded-full font-bold text-base border ${
                selectedCategory === cat
                  ? 'bg-lime text-forest border-lime'
                  : 'bg-surface text-ink border-borderline hover:bg-softblue'
              }`}
            >
              {cat === '__ALL__' ? t.academy.allCategory : cat}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-lg text-muted">{t.common.loading}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleLessons.map((lesson) => (
              <SafetyLessonCard key={lesson.id} lesson={lesson} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  )
}
