import React, { useEffect, useState } from 'react'
import { BarChart3, BookOpen, PlusCircle, ShieldAlert, Users } from 'lucide-react'
import AccessibleButton from '../components/AccessibleButton'
import AppShell from '../components/AppShell'
import { useAccessibility } from '../context/AccessibilityContext'
import { useToast } from '../context/ToastContext'
import { localizeName } from '../i18n/nameLocalization'
import { api, extractErrorMessage } from '../services/api'

export default function AdminDashboardPage() {
  const { prefs } = useAccessibility()
  const { showToast } = useToast()
  const [analytics, setAnalytics] = useState(null)
  const [users, setUsers] = useState([])
  const [reports, setReports] = useState([])
  const [lessons, setLessons] = useState([])
  const [tab, setTab] = useState('overview')
  const [loading, setLoading] = useState(true)

  const [newLesson, setNewLesson] = useState({
    slug: '',
    category: 'General Safety',
    title_en: '',
    summary_en: '',
    content_en: '',
    example_en: '',
    takeaway_en: '',
  })

  const loadAdminData = async () => {
    try {
      const [anRes, uRes, rRes, lRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/users'),
        api.get('/admin/reports'),
        api.get('/admin/lessons'),
      ])
      setAnalytics(anRes.data?.data)
      setUsers(uRes.data?.data?.users || [])
      setReports(rRes.data?.data?.reports || [])
      setLessons(lRes.data?.data?.lessons || [])
    } catch (err) {
      showToast(extractErrorMessage(err, 'Unable to load admin console.'), 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAdminData()
  }, [])

  const handleToggleUser = async (userItem) => {
    try {
      await api.patch(`/admin/users/${userItem.id}`, { is_active: !userItem.is_active })
      showToast(`User ${localizeName(userItem.full_name, prefs.language)} updated.`, 'success')
      loadAdminData()
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not update user.'), 'error')
    }
  }

  const handleModerateReport = async (reportId, verificationStatus) => {
    try {
      await api.patch(`/admin/reports/${reportId}`, { verification_status: verificationStatus })
      showToast(`Report marked as ${verificationStatus}.`, 'success')
      loadAdminData()
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not update report.'), 'error')
    }
  }

  const handleToggleLesson = async (lesson) => {
    try {
      await api.patch(`/admin/lessons/${lesson.id}`, { is_published: !lesson.is_published })
      showToast('Lesson visibility updated.', 'success')
      loadAdminData()
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not update lesson.'), 'error')
    }
  }

  const handleCreateLesson = async (e) => {
    e.preventDefault()
    try {
      await api.post('/admin/lessons', newLesson)
      showToast('New educational lesson published!', 'success')
      setNewLesson({
        slug: '',
        category: 'General Safety',
        title_en: '',
        summary_en: '',
        content_en: '',
        example_en: '',
        takeaway_en: '',
      })
      loadAdminData()
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not create lesson.'), 'error')
    }
  }

  return (
    <AppShell pageTitle="Administrator Console">
      <div className="space-y-6">
        <section className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-softblue text-navy font-bold text-sm">
            <ShieldAlert className="w-4 h-4 text-teal" />
            Role-Protected Administration
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-navy">Vishwaas AI Admin Dashboard</h1>
          <p className="text-lg text-muted">
            Monitor platform safety metrics, moderate anonymized community reports, and manage educational lessons.
          </p>
        </section>

        <div className="flex flex-wrap gap-2.5">
          {[
            { id: 'overview', label: 'Threat & Activity Overview', icon: BarChart3 },
            { id: 'reports', label: `Community Reports (${reports.length})`, icon: ShieldAlert },
            { id: 'users', label: `Users (${users.length})`, icon: Users },
            { id: 'lessons', label: `Safety Academy (${lessons.length})`, icon: BookOpen },
          ].map((t) => {
            const Icon = t.icon
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`min-h-[48px] px-4 rounded-xl font-bold text-base border inline-flex items-center gap-2 ${
                  tab === t.id ? 'bg-navy text-white border-navy' : 'bg-surface text-ink border-borderline'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            )
          })}
        </div>

        {loading ? (
          <p className="text-lg text-muted">Loading administrative metrics...</p>
        ) : tab === 'overview' && analytics ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { label: 'Registered Users', value: analytics.summary.total_users },
                { label: 'TrustCheck Analyses', value: analytics.summary.total_analyses },
                { label: 'Family Verifications', value: analytics.summary.total_verifications },
                { label: 'Safety Lessons', value: analytics.summary.total_lessons },
                { label: 'Quiz Attempts', value: analytics.summary.total_quiz_attempts },
                { label: 'Community Reports', value: analytics.summary.total_reports },
              ].map((stat) => (
                <div key={stat.label} className="hc-card bg-surface border border-borderline rounded-card p-5 shadow-card">
                  <p className="text-sm font-bold text-muted">{stat.label}</p>
                  <p className="text-3xl font-bold text-navy mt-1">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="hc-card bg-surface border border-borderline rounded-card p-6 shadow-card space-y-2">
                <h2 className="text-xl font-bold text-navy">TrustCheck Analyses by Risk Level</h2>
                {Object.entries(analytics.analyses_by_risk || {}).map(([k, v]) => (
                  <div key={k} className="flex justify-between py-2 border-b border-borderline last:border-0">
                    <span className="capitalize font-semibold">{k}</span>
                    <span className="font-bold text-navy">{v}</span>
                  </div>
                ))}
              </div>
              <div className="hc-card bg-surface border border-borderline rounded-card p-6 shadow-card space-y-2">
                <h2 className="text-xl font-bold text-navy">Recent Platform Activity</h2>
                {(analytics.recent_activity || []).slice(0, 6).map((act) => (
                  <div key={act.id} className="py-2 border-b border-borderline last:border-0 text-sm">
                    <p className="font-semibold text-ink">{act.title}</p>
                    <p className="text-muted">{act.activity_type}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : tab === 'reports' ? (
          <div className="space-y-4">
            {reports.map((rep) => (
              <div key={rep.id} className="hc-card bg-surface border border-borderline rounded-card p-5 shadow-card space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-lg text-navy">
                    {rep.category} • {rep.channel} ({rep.region})
                  </p>
                  <span className="px-3 py-1 rounded-full bg-softblue text-navy text-xs font-bold uppercase">
                    {rep.verification_status}
                  </span>
                </div>
                <p className="text-base text-ink">{rep.masked_pattern}</p>
                <div className="flex flex-wrap gap-2.5">
                  <AccessibleButton size="sm" variant="safe" onClick={() => handleModerateReport(rep.id, 'confirmed')}>
                    Mark Confirmed
                  </AccessibleButton>
                  <AccessibleButton size="sm" variant="primary" onClick={() => handleModerateReport(rep.id, 'reviewed')}>
                    Mark Reviewed
                  </AccessibleButton>
                  <AccessibleButton size="sm" variant="outline" onClick={() => handleModerateReport(rep.id, 'unverified')}>
                    Set Unverified
                  </AccessibleButton>
                </div>
              </div>
            ))}
          </div>
        ) : tab === 'users' ? (
          <div className="hc-card bg-surface border border-borderline rounded-card p-6 shadow-card overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-borderline text-sm text-muted">
                  <th className="py-3 pr-4">Name</th>
                  <th className="py-3 pr-4">Email</th>
                  <th className="py-3 pr-4">Role</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderline text-base">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-4 font-bold text-ink">{localizeName(u.full_name, prefs.language)}</td>
                    <td className="py-3 pr-4 text-muted">{u.email}</td>
                    <td className="py-3 pr-4 capitalize">{u.role}</td>
                    <td className="py-3 pr-4">
                      <span className={`font-bold ${u.is_active ? 'text-safe' : 'text-danger'}`}>
                        {u.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3">
                      <AccessibleButton size="sm" variant="outline" onClick={() => handleToggleUser(u)}>
                        {u.is_active ? 'Deactivate' : 'Activate'}
                      </AccessibleButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h2 className="text-xl font-bold text-navy">Existing Safety Lessons</h2>
              {lessons.map((ls) => (
                <div key={ls.id} className="hc-card bg-surface border border-borderline rounded-card p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-base text-ink">{ls.title_en}</p>
                    <p className="text-sm text-muted">{ls.category}</p>
                  </div>
                  <AccessibleButton size="sm" variant={ls.is_published ? 'outline' : 'safe'} onClick={() => handleToggleLesson(ls)}>
                    {ls.is_published ? 'Unpublish' : 'Publish'}
                  </AccessibleButton>
                </div>
              ))}
            </div>

            <form onSubmit={handleCreateLesson} className="hc-card bg-surface border border-borderline rounded-card p-6 shadow-card space-y-3">
              <h2 className="text-xl font-bold text-navy flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-teal" /> Add Educational Lesson
              </h2>
              <input
                type="text"
                required
                placeholder="Slug (e.g., pension-scam-awareness)"
                value={newLesson.slug}
                onChange={(e) => setNewLesson((s) => ({ ...s, slug: e.target.value }))}
                className="w-full min-h-[46px] rounded-xl border border-borderline px-3 text-base"
              />
              <input
                type="text"
                required
                placeholder="Category (e.g., Pension Safety)"
                value={newLesson.category}
                onChange={(e) => setNewLesson((s) => ({ ...s, category: e.target.value }))}
                className="w-full min-h-[46px] rounded-xl border border-borderline px-3 text-base"
              />
              <input
                type="text"
                required
                placeholder="Lesson Title (English)"
                value={newLesson.title_en}
                onChange={(e) => setNewLesson((s) => ({ ...s, title_en: e.target.value }))}
                className="w-full min-h-[46px] rounded-xl border border-borderline px-3 text-base"
              />
              <input
                type="text"
                required
                placeholder="Short Summary"
                value={newLesson.summary_en}
                onChange={(e) => setNewLesson((s) => ({ ...s, summary_en: e.target.value }))}
                className="w-full min-h-[46px] rounded-xl border border-borderline px-3 text-base"
              />
              <textarea
                rows={3}
                required
                placeholder="Full Lesson Explanation"
                value={newLesson.content_en}
                onChange={(e) => setNewLesson((s) => ({ ...s, content_en: e.target.value }))}
                className="w-full rounded-xl border border-borderline p-3 text-base"
              />
              <input
                type="text"
                placeholder="Real-world Example"
                value={newLesson.example_en}
                onChange={(e) => setNewLesson((s) => ({ ...s, example_en: e.target.value }))}
                className="w-full min-h-[46px] rounded-xl border border-borderline px-3 text-base"
              />
              <input
                type="text"
                placeholder="Key Safety Takeaway"
                value={newLesson.takeaway_en}
                onChange={(e) => setNewLesson((s) => ({ ...s, takeaway_en: e.target.value }))}
                className="w-full min-h-[46px] rounded-xl border border-borderline px-3 text-base"
              />
              <AccessibleButton type="submit" variant="primary" fullWidth>
                Publish Lesson
              </AccessibleButton>
            </form>
          </div>
        )}
      </div>
    </AppShell>
  )
}
