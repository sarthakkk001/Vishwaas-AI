import React, { useEffect, useState } from 'react'
import {
  Bell,
  BookOpen,
  History,
  Home,
  LifeBuoy,
  Menu,
  Mic,
  PhoneCall,
  Settings,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { useAccessibility } from '../context/AccessibilityContext'
import { useAuth } from '../context/AuthContext'
import AccessibilityToolbar from './AccessibilityToolbar'
import Logo from './Logo'
import NotificationPanel from './NotificationPanel'
import { getNameInitial, localizeName } from '../i18n/nameLocalization'

export default function AppShell({ children, pageTitle = '' }) {
  const { user } = useAuth()
  const { prefs, t, isSpeaking, speakingLabel, stopAloud } = useAccessibility()
  const displayUserName = localizeName(user?.full_name || 'Ramesh Kulkarni', prefs.language)
  const displayInitial = getNameInitial(displayUserName, 'R')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  const loadNotifications = async () => {
    try {
      const res = await api.get('/notifications')
      setNotifications(res.data?.data?.notifications || [])
      setUnreadCount(res.data?.data?.unread_count || 0)
    } catch {
      // Ignore silent poll failure
    }
  }

  useEffect(() => {
    if (user) {
      loadNotifications()
    }
  }, [user])

  const handleMarkRead = async (id) => {
    try {
      await api.post(`/notifications/${id}/read`)
      loadNotifications()
    } catch {
      // ignore
    }
  }

  const handleMarkAllRead = async () => {
    try {
      await api.post('/notifications/read-all')
      loadNotifications()
    } catch {
      // ignore
    }
  }

  const seniorNav = [
    { to: '/', label: t.nav.home, icon: Home },
    { to: '/trustcheck', label: t.nav.trustcheck, icon: ShieldCheck },
    { to: '/voice-saathi', label: t.nav.voiceSaathi, icon: Mic },
    { to: '/family-circle', label: t.nav.familyCircle, icon: Users },
    { to: '/academy', label: t.nav.academy, icon: BookOpen },
    { to: '/community', label: t.nav.community, icon: ShieldAlert },
    { to: '/activity', label: t.nav.activity, icon: History },
    { to: '/emergency', label: t.nav.emergency, icon: LifeBuoy, isEmergency: true },
  ]

  const familyNav = [
    { to: '/family-dashboard', label: t.nav.familyDashboard, icon: UserCheck },
    { to: '/trustcheck', label: t.nav.trustcheck, icon: ShieldCheck },
    { to: '/voice-saathi', label: t.nav.voiceSaathi, icon: Mic },
    { to: '/academy', label: t.nav.academy, icon: BookOpen },
    { to: '/community', label: t.nav.community, icon: ShieldAlert },
    { to: '/emergency', label: t.nav.emergency, icon: LifeBuoy, isEmergency: true },
  ]

  const adminNav = [
    { to: '/admin', label: t.nav.admin, icon: ShieldAlert },
    { to: '/', label: t.nav.home, icon: Home },
    { to: '/trustcheck', label: t.nav.trustcheck, icon: ShieldCheck },
    { to: '/voice-saathi', label: t.nav.voiceSaathi, icon: Mic },
    { to: '/community', label: t.nav.community, icon: Users },
    { to: '/academy', label: t.nav.academy, icon: BookOpen },
  ]

  const navItems =
    user?.role === 'admin' ? adminNav : user?.role === 'family' ? familyNav : seniorNav

  const mobileBottomItems =
    user?.role === 'family'
      ? [
          { to: '/family-dashboard', label: t.nav.familyDashboard, icon: UserCheck },
          { to: '/trustcheck', label: t.nav.trustcheck, icon: ShieldCheck },
          { to: '/voice-saathi', label: t.nav.voiceShort || t.nav.voiceSaathi, icon: Mic },
          { to: '/emergency', label: t.nav.emergency, icon: LifeBuoy },
          { to: '/settings', label: t.nav.settings, icon: Settings },
        ]
      : [
          { to: '/', label: t.nav.home, icon: Home },
          { to: '/trustcheck', label: t.nav.trustcheck, icon: ShieldCheck },
          { to: '/voice-saathi', label: t.nav.voiceShort || t.nav.voiceSaathi, icon: Mic },
          { to: '/family-circle', label: t.nav.familyCircle, icon: Users },
          { to: '/emergency', label: t.nav.emergency, icon: LifeBuoy },
        ]

  return (
    <div className="min-h-screen bg-canvas flex flex-col lg:flex-row overflow-x-hidden">
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      {/* Desktop Left Command Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-surface border-r border-borderline z-30">
        <div className="px-6 py-5 border-b border-borderline">
          <Link to="/">
            <Logo />
          </Link>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `min-h-[50px] px-4 py-3 rounded-2xl flex items-center justify-between gap-3 text-base font-bold transition-all ${
                    isActive
                      ? 'bg-pine text-white shadow-sm'
                      : item.isEmergency
                      ? 'text-danger hover:bg-[#FDECEF]/70'
                      : 'text-ink hover:bg-softblue hover:text-pine'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3.5 min-w-0">
                      <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-mint' : ''}`} aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {isActive && <span className="w-2 h-2 rounded-full bg-mint shrink-0" />}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* Bottom Guard Card & Settings */}
        <div className="p-4 border-t border-borderline space-y-2.5 bg-canvas/60">
          <a
            href="tel:1930"
            className="rounded-2xl bg-[#FDECEF] border border-danger/25 px-4 py-2.5 flex items-center justify-between text-danger hover:bg-[#fbdce2] transition-colors"
          >
            <span className="text-sm font-extrabold flex items-center gap-2">
              <PhoneCall className="w-4 h-4" />
              1930 {t.nav.emergency}
            </span>
            <span className="text-xs font-bold underline">SOS</span>
          </a>

          <Link
            to="/settings"
            className="rounded-2xl bg-surface border border-borderline px-3.5 py-2.5 flex items-center justify-between gap-3 hover:border-pine/30 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-pine text-mint flex items-center justify-center text-sm font-extrabold shrink-0">
                {displayInitial}
              </span>
              <div className="min-w-0">
                <p className="font-bold text-sm text-ink truncate">{displayUserName}</p>
                <p className="text-xs font-semibold text-teal truncate">{t.nav.settings}</p>
              </div>
            </div>
            <Settings className="w-4 h-4 text-muted shrink-0" />
          </Link>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
        {/* Clean Top Utility Header */}
        <header className="sticky top-0 z-20 bg-surface/95 backdrop-blur border-b border-borderline px-3 sm:px-6 py-3">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open menu"
                className="lg:hidden min-h-[42px] min-w-[42px] rounded-xl border border-borderline flex items-center justify-center text-pine bg-white shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="lg:hidden min-w-0">
                <Logo size={36} showText />
              </div>
              {pageTitle && (
                <div className="hidden lg:flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-mint border border-pine/20" />
                  <span className="font-extrabold text-lg text-pine truncate max-w-sm">
                    {pageTitle}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <AccessibilityToolbar />

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((o) => !o)
                    loadNotifications()
                  }}
                  aria-label={t.common.notifications}
                  className="min-h-[42px] min-w-[42px] rounded-full border border-borderline bg-white text-pine hover:bg-softblue inline-flex items-center justify-center relative"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[20px] h-[20px] px-1 rounded-full bg-danger text-white text-xs font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="fixed sm:absolute right-3 sm:right-0 left-3 sm:left-auto mt-2 z-40">
                    <NotificationPanel
                      notifications={notifications}
                      onMarkRead={handleMarkRead}
                      onMarkAllRead={handleMarkAllRead}
                      onClose={() => setNotifOpen(false)}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Active Voice Playback Banner */}
          {isSpeaking && (
            <div
              role="status"
              aria-live="polite"
              className="max-w-6xl mx-auto mt-2.5 rounded-2xl bg-pine text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-sm"
            >
              <div className="flex items-center gap-2.5 font-semibold text-sm sm:text-base">
                <Volume2 className="w-5 h-5 text-mint shrink-0" />
                <span>{speakingLabel || t.a11y.speakingActive}</span>
              </div>
              <button
                type="button"
                onClick={stopAloud}
                className="min-h-[36px] px-3.5 rounded-xl bg-danger text-white text-sm font-bold inline-flex items-center gap-1.5"
              >
                <VolumeX className="w-4 h-4" />
                <span>{t.a11y.stopSpeaking}</span>
              </button>
            </div>
          )}
        </header>

        {/* Mobile Slide-Over Drawer */}
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="fixed inset-0 bg-ink/40" onClick={() => setDrawerOpen(false)} />
            <div className="relative bg-surface w-80 max-w-[85vw] h-full p-5 flex flex-col justify-between overflow-y-auto shadow-elevated">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-borderline">
                  <Logo size={38} />
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close menu"
                    className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-ink hover:bg-softblue"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
                <nav className="mt-4 space-y-1.5">
                  {navItems.map((item) => {
                    const Icon = item.icon
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.to === '/'}
                        onClick={() => setDrawerOpen(false)}
                        className={({ isActive }) =>
                          `min-h-[50px] px-4 py-3 rounded-2xl flex items-center gap-3 text-base font-bold ${
                            isActive
                              ? 'bg-pine text-white'
                              : item.isEmergency
                              ? 'text-danger bg-[#FDECEF]/60'
                              : 'text-ink hover:bg-softblue'
                          }`
                        }
                      >
                        <Icon className="w-5 h-5" />
                        <span>{item.label}</span>
                      </NavLink>
                    )
                  })}
                  <NavLink
                    to="/settings"
                    onClick={() => setDrawerOpen(false)}
                    className="min-h-[50px] px-4 py-3 rounded-2xl flex items-center gap-3 text-base font-bold text-ink hover:bg-softblue"
                  >
                    <Settings className="w-5 h-5" />
                    <span>{t.nav.settings}</span>
                  </NavLink>
                </nav>
              </div>
              <p className="text-xs text-muted pt-4 border-t border-borderline">
                {t.common.neverAskOtp}
              </p>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main id="main-content" className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-28 lg:pb-12">
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>

        {/* Clean Footer */}
        <footer className="hidden lg:block bg-surface border-t border-borderline px-8 py-6">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-muted">{t.footer.note}</p>
            <div className="flex flex-wrap items-center gap-5 text-sm font-bold text-muted">
              <Link to="/trustcheck" className="hover:text-pine">{t.nav.trustcheck}</Link>
              <Link to="/voice-saathi" className="hover:text-pine">{t.nav.voiceSaathi}</Link>
              <Link to="/emergency" className="text-danger hover:underline">1930 {t.nav.emergency}</Link>
              <Link to="/privacy" className="hover:text-pine">{t.footer.privacy}</Link>
              <Link to="/terms" className="hover:text-pine">{t.footer.terms}</Link>
            </div>
          </div>
        </footer>

        {/* Mobile Bottom Navigation */}
        <nav
          aria-label="Mobile quick navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface/95 backdrop-blur border-t border-borderline px-2 py-1.5 grid grid-cols-5 gap-1 shadow-elevated"
        >
          {mobileBottomItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `min-h-[52px] px-1 py-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] sm:text-xs font-bold text-center ${
                    isActive ? 'text-white bg-pine' : 'text-muted hover:text-pine'
                  }`
                }
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="truncate max-w-full">{item.label}</span>
              </NavLink>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
