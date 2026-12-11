import React from 'react'
import { ArrowLeft, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import Logo from '../components/Logo'

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-canvas p-4 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/"><Logo /></Link>
          <Link to="/" className="inline-flex items-center gap-2 font-bold text-navy hover:underline">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
        </div>

        <article className="hc-card bg-surface border border-borderline rounded-card p-6 sm:p-10 shadow-card space-y-5">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-teal" />
            <h1 className="text-3xl font-bold text-navy">Privacy Policy</h1>
          </div>
          <p className="text-base text-muted">Last updated: December 2026</p>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-ink">1. Data Minimization & What We Never Collect</h2>
            <p className="text-base text-muted leading-relaxed">
              Vishwaas AI never asks for, collects, or stores your banking passwords, ATM PINs, UPI PINs,
              CVV numbers, or active OTPs. Uploaded screenshots and audio recordings are processed in memory for
              safety checks and are not retained permanently on disk.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-ink">2. Consent-Based Family Sharing</h2>
            <p className="text-base text-muted leading-relaxed">
              Family members connected through Family Trust Circle cannot silently monitor your account. They only
              receive verification summaries that you explicitly choose and consent to share.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-ink">3. Community Threat Intelligence Masking</h2>
            <p className="text-base text-muted leading-relaxed">
              When users voluntarily share scam patterns for community awareness, phone numbers, email addresses,
              UPI handles, and long account/card numbers are automatically masked before storage.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-ink">4. Accessibility Preferences</h2>
            <p className="text-base text-muted leading-relaxed">
              Your language, text size, contrast, and motion settings are stored in PostgreSQL so your reading
              comfort stays consistent across devices.
            </p>
          </section>
        </article>
      </div>
    </div>
  )
}
