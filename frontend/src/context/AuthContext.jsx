import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api } from '../services/api'
import { useAccessibility } from './AccessibilityContext'

const AuthContext = createContext(null)

const FALLBACK_GUEST_USER = {
  id: 'fixed-senior-guest',
  full_name: 'Ramesh Kulkarni',
  email: 'senior@vishwaas.in',
  role: 'senior',
  age_group: '65-74',
  city: 'Pune',
  onboarding_completed: true,
  preferences: {
    language: 'en',
    font_scale: 'normal',
    high_contrast: false,
    reduced_motion: false,
    voice_speed: 'normal',
    auto_read_results: false,
    family_share_consent: true,
    available_for_verification: true,
  },
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const { syncFromUser } = useAccessibility()

  const setSession = useCallback(
    (token, userObj) => {
      if (token) {
        sessionStorage.setItem('vishwaas_token', token)
        localStorage.setItem('vishwaas_token', token)
      }
      setUser(userObj)
      if (userObj?.preferences) {
        syncFromUser(userObj.preferences)
      }
    },
    [syncFromUser]
  )

  const initFixedSession = useCallback(async () => {
    try {
      const res = await api.post('/auth/session')
      const { token, user: fixedUser } = res.data?.data || {}
      if (token && fixedUser) {
        setSession(token, fixedUser)
        return fixedUser
      }
    } catch {
      // Fallback safely if backend is temporarily unreachable
    }
    setUser(FALLBACK_GUEST_USER)
    return FALLBACK_GUEST_USER
  }, [setSession])

  const refreshUser = useCallback(async () => {
    const token = sessionStorage.getItem('vishwaas_token') || localStorage.getItem('vishwaas_token')
    if (!token) {
      await initFixedSession()
      setLoading(false)
      return
    }
    try {
      const res = await api.get('/users/me')
      const fetchedUser = res.data?.data?.user
      if (fetchedUser) {
        setUser(fetchedUser)
        if (fetchedUser.preferences) {
          syncFromUser(fetchedUser.preferences)
        }
      } else {
        await initFixedSession()
      }
    } catch {
      sessionStorage.removeItem('vishwaas_token')
      localStorage.removeItem('vishwaas_token')
      await initFixedSession()
    } finally {
      setLoading(false)
    }
  }, [initFixedSession, syncFromUser])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  const login = useCallback(
    async (email, password) => {
      const res = await api.post('/auth/login', { email, password })
      const { token, user: loggedUser } = res.data.data
      setSession(token, loggedUser)
      return loggedUser
    },
    [setSession]
  )

  const register = useCallback(
    async (payload) => {
      const res = await api.post('/auth/register', payload)
      const { token, user: newUser } = res.data.data
      setSession(token, newUser)
      return newUser
    },
    [setSession]
  )

  const logout = useCallback(async () => {
    sessionStorage.removeItem('vishwaas_token')
    localStorage.removeItem('vishwaas_token')
    await initFixedSession()
  }, [initFixedSession])

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, login, register, logout, refreshUser, initFixedSession }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
