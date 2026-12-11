import React from 'react'
import { ArrowLeft, FileText } from 'lucide-react'
import { Link } from 'react-router-dom'
import Logo from '../components/Logo'

export default function TermsPage() {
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
            <FileText className="w-8 h-8 text-teal" />
            <h1 className="text-3xl font-bold text-navy">Terms and Conditions</h1>
          </div>
          <p className="text-base text-muted">Last updated: December 2026</p>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-ink">1. Educational & Decision-Support Purpose</h2>
            <p className="text-base text-muted leading-relaxed">
              Vishwaas AI provides automated risk-indicator explanations and verification guidance. It does not
              guarantee 100% scam detection, authenticate bank transactions, or replace official banking and legal channels.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-ink">2. Independent Verification Responsibility</h2>
            <p className="text-base text-muted leading-relaxed">
              Screenshots are never proof of payment. Users should always verify actual credit or debit entries in
              their official bank or UPI app and contact relatives using previously saved phone numbers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-ink">3. Official Emergency & Reporting Channels</h2>
            <p className="text-base text-muted leading-relaxed">
              Vishwaas AI cannot contact police, freeze bank accounts, or recover funds automatically. For suspected
              financial cyber fraud in India, call <strong>1930</strong> or report at{' '}
              <a href="https://cybercrime.gov.in/" target="_blank" rel="noopener noreferrer" className="text-teal underline">
                https://cybercrime.gov.in/
              </a>.
            </p>
          </section>
        </article>
      </div>
    </div>
  )
}
