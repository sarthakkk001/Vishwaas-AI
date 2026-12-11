import React from 'react'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileBadge2,
  KeyRound,
  Landmark,
  Link2,
  Mic,
  Package,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAccessibility } from '../context/AccessibilityContext'

const LESSON_ICONS = {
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

export default function SafetyLessonCard({ lesson }) {
  const { t } = useAccessibility()
  const Icon = LESSON_ICONS[lesson.illustration_key] || BookOpen

  return (
    <article className="hc-card bg-surface border border-borderline rounded-card p-6 shadow-card hover:shadow-elevated transition-all flex flex-col justify-between gap-4">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-softblue text-pine text-sm font-bold">
            <Icon className="w-4 h-4 text-teal shrink-0" />
            {lesson.category}
          </span>
          {lesson.completed ? (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-softblue text-safe text-sm font-bold">
              <CheckCircle2 className="w-4 h-4" />
              {t.academy.completedBadge}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-sm text-muted font-medium">
              <Clock className="w-4 h-4" />
              {lesson.estimated_minutes} {t.academy.minRead}
            </span>
          )}
        </div>
        <h3 className="text-xl font-bold text-ink mb-2">{lesson.title}</h3>
        <p className="text-muted hc-muted text-base leading-relaxed">{lesson.summary}</p>
      </div>

      <Link
        to={`/academy/${lesson.slug}`}
        className="min-h-[50px] px-5 py-2.5 rounded-btn bg-pine text-white font-bold text-base hover:bg-[#0c1c36] inline-flex items-center justify-center gap-2 transition-colors"
      >
        <span>{lesson.completed ? t.academy.reviewLesson : t.academy.startLesson}</span>
        <ArrowRight className="w-4 h-4" />
      </Link>
    </article>
  )
}
