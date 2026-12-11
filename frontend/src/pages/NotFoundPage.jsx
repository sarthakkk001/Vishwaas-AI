import React from 'react'
import { Home, ShieldQuestion } from 'lucide-react'
import { Link } from 'react-router-dom'
import AccessibleButton from '../components/AccessibleButton'
import Logo from '../components/Logo'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-6 text-center space-y-6">
      <Logo />
      <div className="hc-card bg-surface border border-borderline rounded-card p-8 sm:p-10 max-w-lg w-full shadow-card space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-softblue text-navy flex items-center justify-center mx-auto">
          <ShieldQuestion className="w-9 h-9" />
        </div>
        <h1 className="text-3xl font-bold text-navy">Page Not Found</h1>
        <p className="text-lg text-muted">
          We could not find the page you opened. Let us guide you safely back home.
        </p>
        <Link to="/" className="inline-block">
          <AccessibleButton variant="primary" icon={Home}>
            Go to Vishwaas AI Home
          </AccessibleButton>
        </Link>
      </div>
    </div>
  )
}
