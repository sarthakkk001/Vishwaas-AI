import React, { useState } from 'react'
import { ShieldCheck, UserPlus, Users } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import AccessibleButton from '../components/AccessibleButton'
import LanguageSelector from '../components/LanguageSelector'
import Logo from '../components/Logo'
import { useAccessibility } from '../context/AccessibilityContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { extractErrorMessage } from '../services/api'

export default function RegisterPage() {
  const { register } = useAuth()
  const { prefs } = useAccessibility()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    city: '',
    role: 'senior',
    password: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    if (form.password.length < 8) {
      setErrorMsg('Please choose a password with at least 8 characters.')
      return
    }
    setSubmitting(true)
    try {
      const user = await register({ ...form, language: prefs.language })
      showToast('Your Vishwaas AI account is ready!', 'success')
      navigate(user.role === 'family' ? '/family-dashboard' : '/dashboard')
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Could not complete registration.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col justify-between p-4 sm:p-8">
      <header className="max-w-3xl w-full mx-auto flex items-center justify-between gap-4">
        <Link to="/">
          <Logo />
        </Link>
        <LanguageSelector compact />
      </header>

      <main className="max-w-3xl w-full mx-auto my-8">
        <section className="hc-card bg-surface border border-borderline rounded-card p-6 sm:p-10 shadow-card space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-navy">Create Your Vishwaas AI Account</h1>
            <p className="text-lg text-muted mt-1">
              Choose whether you are registering for yourself (Senior Citizen) or as a trusted Family Caregiver.
            </p>
          </div>

          {errorMsg && (
            <div role="alert" className="rounded-2xl bg-[#FDECEF] border border-danger/40 text-danger p-4 font-semibold">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <span className="block text-base font-bold text-ink mb-2">Who will use this account?</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    value: 'senior',
                    title: 'Senior Citizen (60+)',
                    desc: 'Large text, TrustCheck, Voice Saathi & Family Circle',
                    icon: ShieldCheck,
                  },
                  {
                    value: 'family',
                    title: 'Family Member / Caregiver',
                    desc: 'Help verify suspicious requests with consent',
                    icon: Users,
                  },
                ].map((opt) => {
                  const Icon = opt.icon
                  const selected = form.role === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, role: opt.value }))}
                      className={`p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-colors ${
                        selected ? 'border-navy bg-softblue' : 'border-borderline bg-white hover:border-navy/40'
                      }`}
                    >
                      <Icon className="w-6 h-6 text-teal shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-lg text-ink">{opt.title}</p>
                        <p className="text-sm text-muted">{opt.desc}</p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-name" className="block text-base font-bold text-ink mb-1.5">
                  Full Name *
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={form.full_name}
                  onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
                  placeholder="e.g., Suresh Deshpande"
                  className="w-full min-h-[52px] rounded-xl border-2 border-borderline px-4 text-lg"
                />
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-base font-bold text-ink mb-1.5">
                  Email Address *
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="name@example.com"
                  className="w-full min-h-[52px] rounded-xl border-2 border-borderline px-4 text-lg"
                />
              </div>

              <div>
                <label htmlFor="reg-phone" className="block text-base font-bold text-ink mb-1.5">
                  Phone Number (Optional)
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full min-h-[52px] rounded-xl border-2 border-borderline px-4 text-lg"
                />
              </div>

              <div>
                <label htmlFor="reg-city" className="block text-base font-bold text-ink mb-1.5">
                  City / Town (Optional)
                </label>
                <input
                  id="reg-city"
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                  placeholder="e.g., Pune"
                  className="w-full min-h-[52px] rounded-xl border-2 border-borderline px-4 text-lg"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-base font-bold text-ink mb-1.5">
                Password (at least 8 characters) *
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                placeholder="Choose a strong password"
                className="w-full min-h-[52px] rounded-xl border-2 border-borderline px-4 text-lg"
              />
            </div>

            <AccessibleButton type="submit" variant="primary" icon={UserPlus} fullWidth disabled={submitting}>
              {submitting ? 'Creating Account...' : 'Create Account'}
            </AccessibleButton>
          </form>

          <p className="text-base text-muted text-center">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-teal hover:underline">
              Sign in here
            </Link>
          </p>
        </section>
      </main>

      <footer className="max-w-3xl w-full mx-auto text-center text-sm text-muted">
        Vishwaas AI never stores banking passwords, OTPs, or UPI PINs.
      </footer>
    </div>
  )
}
