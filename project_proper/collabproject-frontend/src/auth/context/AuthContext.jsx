import { createContext, useContext, useEffect, useState } from 'react'
import { authService } from '../services/authService'

const AuthContext = createContext(null)

function useProvideAuth() {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedToken = authService.getToken()

    if (!savedToken) {
      setLoading(false)
      return
    }

    setToken(savedToken)

    authService
      .me()
      .then((profile) => {
        setUser(profile)
      })
      .catch(() => {
        authService.clearToken()
        setToken(null)
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const register = async ({ name, email, password }) => {
    return authService.register(name, email, password)
  }

  const login = async ({ email, password }) => {
    const data = await authService.login(email, password)
    authService.setToken(data.token)
    setToken(data.token)
    setUser(data.user)
    return data
  }

  const logout = async () => {
    await authService.logout()
    authService.clearToken()
    setToken(null)
    setUser(null)
  }

  const refreshProfile = async () => {
    const profile = await authService.me()
    setUser(profile)
    return profile
  }

  return {
    user,
    token,
    loading,
    isAuthenticated: !!token,
    register,
    login,
    logout,
    refreshProfile,
  }
}

export function AuthProvider({ children }) {
  const value = useProvideAuth()
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuthContext() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuthContext must be used inside AuthProvider')
  }
  return context
}
