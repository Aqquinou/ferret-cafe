import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { authApi } from '../api/auth'

const TOKEN_KEY = 'ferret_token'
const USER_KEY = 'ferret_user'
const AuthContext = createContext(null)

function decodeToken(token) {
  try {
    const payload = token.split('.')[1]
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/')
    const bytes = atob(normalized)
    const utf8 = decodeURIComponent(
      bytes.split('').map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`).join('')
    )
    return JSON.parse(utf8)
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY) || 'null')
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)))

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }
    let cancelled = false
    authApi.me()
      .then(({ data }) => {
        if (!cancelled) setUser(data)
      })
      .catch(() => {
        if (!cancelled) logout()
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  function persist(authData) {
    localStorage.setItem(TOKEN_KEY, authData.token)
    localStorage.setItem(USER_KEY, JSON.stringify(authData.user))
    setToken(authData.token)
    setUser(authData.user)
    setLoading(false)
  }

  async function login(credentials) {
    const { data } = await authApi.login(credentials)
    persist(data)
    return data.user
  }

  async function register(payload) {
    const { data } = await authApi.register(payload)
    persist(data)
    return data.user
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
    setLoading(false)
  }

  const value = useMemo(() => {
    const claims = token ? decodeToken(token) : null
    const role = user?.role || claims?.role || null
    return {
      token,
      user,
      role,
      loading,
      isAuthenticated: Boolean(token && user),
      isAdmin: role === 'ADMIN' || role === 'SUPERADMIN',
      isSuperAdmin: role === 'SUPERADMIN',
      login,
      register,
      logout,
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return context
}
