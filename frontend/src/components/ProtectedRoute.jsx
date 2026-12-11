import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, allowedRoles = null }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas p-6">
        <div className="bg-surface border border-borderline rounded-card px-8 py-6 shadow-card text-center">
          <p className="text-xl font-bold text-forest">Vishwaas AI</p>
          <p className="text-base text-muted mt-1">Pause. Verify. Trust Safely.</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const home =
      user.role === 'admin'
        ? '/admin'
        : user.role === 'family'
        ? '/family-dashboard'
        : '/'
    return <Navigate to={home} replace />
  }

  return children
}
