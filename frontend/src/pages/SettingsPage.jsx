import React, { useEffect, useState } from 'react'
import { Save, Settings } from 'lucide-react'
import AccessibleButton from '../components/AccessibleButton'
import AppShell from '../components/AppShell'
import { useAccessibility } from '../context/AccessibilityContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { localizeName } from '../i18n/nameLocalization'
import { LANGUAGES } from '../i18n/translations'
import { api, extractErrorMessage } from '../services/api'

export default function SettingsPage() {
  const { user, setUser } = useAuth()
  const { prefs, t, updatePreferences } = useAccessibility()
  const { showToast } = useToast()

  const [profile, setProfile] = useState({
    full_name: localizeName(user?.full_name || 'Ramesh Kulkarni', prefs.language),
    phone: user?.phone || '',
    city: user?.city || '',
    age_group: user?.age_group || '60+',
  })
  const [nameEdited, setNameEdited] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!nameEdited && user?.full_name) {
      setProfile((p) => ({
        ...p,
        full_name: localizeName(user.full_name, prefs.language),
      }))
    }
  }, [prefs.language, user?.full_name, nameEdited])

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await api.put('/users/me', profile)
      if (res.data?.data?.user) setUser(res.data.data.user)
      setNameEdited(false)
      showToast('✓', 'success')
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not save profile.'), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <AppShell pageTitle={t.settings.title}>
      <div className="space-y-8">
        <section className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-softblue text-forest font-bold text-sm">
            <Settings className="w-4 h-4 text-safe" />
            {t.settings.badge}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-forest">{t.settings.title}</h1>
          <p className="text-lg text-muted">{t.settings.subtitle}</p>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="hc-card bg-surface border border-borderline rounded-card p-6 sm:p-8 shadow-card space-y-4">
            <h2 className="text-2xl font-bold text-forest">{t.settings.personalTitle}</h2>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label htmlFor="set-name" className="block text-base font-bold text-ink mb-1">
                  {t.settings.fullName}
                </label>
                <input
                  id="set-name"
                  type="text"
                  required
                  value={profile.full_name}
                  onChange={(e) => {
                    setNameEdited(true)
                    setProfile((p) => ({ ...p, full_name: e.target.value }))
                  }}
                  className="w-full min-h-[50px] rounded-xl border-2 border-borderline px-4 text-lg"
                />
              </div>
              <div>
                <label htmlFor="set-phone" className="block text-base font-bold text-ink mb-1">
                  {t.settings.phone}
                </label>
                <input
                  id="set-phone"
                  type="text"
                  value={profile.phone}
                  onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full min-h-[50px] rounded-xl border-2 border-borderline px-4 text-lg"
                />
              </div>
              <div>
                <label htmlFor="set-city" className="block text-base font-bold text-ink mb-1">
                  {t.settings.city}
                </label>
                <input
                  id="set-city"
                  type="text"
                  value={profile.city}
                  onChange={(e) => setProfile((p) => ({ ...p, city: e.target.value }))}
                  className="w-full min-h-[50px] rounded-xl border-2 border-borderline px-4 text-lg"
                />
              </div>
              <AccessibleButton type="submit" variant="primary" icon={Save} disabled={saving}>
                {t.settings.saveProfile}
              </AccessibleButton>
            </form>
          </section>

          <section className="hc-card bg-surface border border-borderline rounded-card p-6 sm:p-8 shadow-card space-y-5">
            <h2 className="text-2xl font-bold text-forest">{t.settings.a11yTitle}</h2>

            <div>
              <span className="block text-base font-bold text-ink mb-2">{t.settings.prefLang}</span>
              <div className="grid grid-cols-3 gap-2.5">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => updatePreferences({ language: lang.code })}
                    className={`min-h-[48px] rounded-full border-2 font-bold text-base ${
                      prefs.language === lang.code
                        ? 'bg-forest text-white border-forest'
                        : 'bg-white text-ink border-borderline'
                    }`}
                  >
                    {lang.nativeLabel}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-base font-bold text-ink mb-2">{t.settings.textSize}</span>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { id: 'normal', label: t.settings.sizeNormal },
                  { id: 'large', label: t.settings.sizeLarge },
                  { id: 'xlarge', label: t.settings.sizeXlarge },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => updatePreferences({ font_scale: s.id })}
                    className={`min-h-[48px] rounded-full border-2 font-bold text-sm sm:text-base ${
                      prefs.font_scale === s.id
                        ? 'bg-lime text-forest border-lime'
                        : 'bg-white text-ink border-borderline'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-base font-bold text-ink mb-2">{t.settings.voiceSpeed}</span>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { id: 'slow', label: t.settings.speedSlow },
                  { id: 'normal', label: t.settings.speedNormal },
                  { id: 'fast', label: t.settings.speedFast },
                ].map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => updatePreferences({ voice_speed: sp.id })}
                    className={`min-h-[48px] rounded-full border-2 font-bold text-sm sm:text-base ${
                      prefs.voice_speed === sp.id
                        ? 'bg-forest text-white border-forest'
                        : 'bg-white text-ink border-borderline'
                    }`}
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <label className="flex items-center justify-between p-3.5 rounded-2xl bg-canvas border border-borderline cursor-pointer">
                <span className="font-bold text-base text-ink">{t.settings.autoReadResults}</span>
                <input
                  type="checkbox"
                  checked={prefs.auto_read_results}
                  onChange={(e) => updatePreferences({ auto_read_results: e.target.checked })}
                  className="w-5 h-5"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-2xl bg-canvas border border-borderline cursor-pointer">
                <span className="font-bold text-base text-ink">{t.settings.highContrast}</span>
                <input
                  type="checkbox"
                  checked={prefs.high_contrast}
                  onChange={(e) => updatePreferences({ high_contrast: e.target.checked })}
                  className="w-5 h-5"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-2xl bg-canvas border border-borderline cursor-pointer">
                <span className="font-bold text-base text-ink">{t.settings.reduceMotion}</span>
                <input
                  type="checkbox"
                  checked={prefs.reduced_motion}
                  onChange={(e) => updatePreferences({ reduced_motion: e.target.checked })}
                  className="w-5 h-5"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-2xl bg-canvas border border-borderline cursor-pointer">
                <span className="font-bold text-base text-ink">{t.settings.familyConsent}</span>
                <input
                  type="checkbox"
                  checked={prefs.family_share_consent}
                  onChange={(e) => updatePreferences({ family_share_consent: e.target.checked })}
                  className="w-5 h-5"
                />
              </label>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  )
}
