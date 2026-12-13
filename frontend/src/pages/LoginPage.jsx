import React, { useState } from 'react'
import { ArrowLeft, LogIn } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import AccessibleButton from '../components/AccessibleButton'
import LanguageSelector from '../components/LanguageSelector'
import Logo from '../components/Logo'
import { useAccessibility } from '../context/AccessibilityContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { localizeName } from '../i18n/nameLocalization'
import { extractErrorMessage } from '../services/api'

export default function LoginPage() {
  const { login } = useAuth()
  const { prefs, t } = useAccessibility()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setSubmitting(true)
    try {
      const user = await login(email.trim(), password)
      showToast(`${t.dashboard.greetingPrefix} ${localizeName(user.full_name, prefs.language)}!`, 'success')
      if (user.role === 'admin') navigate('/admin')
      else if (user.role === 'family') navigate('/family-dashboard')
      else navigate('/')
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, t.auth.invalidCreds))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col justify-between p-4 sm:p-8">
      <header className="max-w-xl w-full mx-auto flex items-center justify-between gap-4">
        <Link to="/">
          <Logo />
        </Link>
        <LanguageSelector compact />
      </header>

      <main className="max-w-xl w-full mx-auto my-8">
        <section className="hc-card bg-surface border border-borderline rounded-card p-6 sm:p-8 shadow-card space-y-6">
          <Link to="/" className="inline-flex items-center gap-2 text-base font-bold text-forest hover:underline">
            <ArrowLeft className="w-4 h-4" />
            <span>{t.common.backHome}</span>
          </Link>

          <div>
            <h1 className="text-3xl font-bold text-forest">{t.auth.loginTitle}</h1>
            <p className="text-lg text-muted mt-1">{t.auth.loginSubtitle}</p>
          </div>

          {errorMsg && (
            <div role="alert" className="rounded-2xl bg-[#FDECEF] border border-danger/40 text-danger p-4 font-semibold">
              {errorMsg}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-base font-bold text-ink mb-1.5">
                {t.auth.emailLabel}
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full min-h-[52px] rounded-xl border-2 border-borderline px-4 text-lg text-ink focus:border-forest"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-base font-bold text-ink mb-1.5">
                {t.auth.passwordLabel}
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full min-h-[52px] rounded-xl border-2 border-borderline px-4 text-lg text-ink focus:border-forest"
              />
            </div>

            <AccessibleButton type="submit" variant="primary" icon={LogIn} fullWidth disabled={submitting}>
              {submitting ? t.auth.signingIn : t.auth.signInBtn}
            </AccessibleButton>
          </form>

          <p className="text-base text-muted text-center">
            {t.auth.noAccount}{' '}
            <Link to="/register" className="font-bold text-forest hover:underline">
              {t.auth.createAccountLink}
            </Link>
          </p>
        </section>
      </main>

      <footer className="max-w-xl w-full mx-auto text-center text-sm text-muted">
        {t.common.neverAskOtp}
      </footer>
    </div>
  )
}
