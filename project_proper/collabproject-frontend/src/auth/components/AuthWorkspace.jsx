import { useState } from 'react'
import { useAuthContext } from '../context/AuthContext'

function Notice({ message, error }) {
  if (!message && !error) return null
  if (error) return <p className="notice error">Error: {error}</p>
  return <p className="notice success">{message}</p>
}

function UserCard({ user }) {
  if (!user) return null

  return (
    <section className="panel profile-panel">
      <h2>Current User</h2>
      <div className="profile-grid">
        <span className="label">Name</span>
        <span>{user.name}</span>
        <span className="label">Email</span>
        <span>{user.email}</span>
      </div>
    </section>
  )
}

function RegisterForm({ disabled, onSubmit }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({ name, email, password })
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Full name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <input
        type="email"
        placeholder="Email address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <input
        type="password"
        placeholder="Password (min 6 chars)"
        minLength={6}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      <button type="submit" disabled={disabled}>Register</button>
    </form>
  )
}

function LoginForm({ disabled, onSubmit }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({ email, password })
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <input
        type="email"
        placeholder="Email address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      <button type="submit" disabled={disabled}>Login</button>
    </form>
  )
}

export default function AuthWorkspace() {
  const { user, loading, isAuthenticated, register, login, logout, refreshProfile } = useAuthContext()
  const [mode, setMode] = useState('login')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const clearNotices = () => {
    setMessage('')
    setError('')
  }

  const handleRegister = async (payload) => {
    clearNotices()
    setBusy(true)

    try {
      await register(payload)
      setMessage('Registration successful. Switch to login to continue.')
      setMode('login')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleLogin = async (payload) => {
    clearNotices()
    setBusy(true)

    try {
      const data = await login(payload)
      setMessage(`Welcome, ${data.user?.name || 'user'}!`)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleLoadProfile = async () => {
    clearNotices()
    setBusy(true)

    try {
      const profile = await refreshProfile()
      setMessage(`Current user: ${profile.name} (${profile.email})`)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleLogout = async () => {
    clearNotices()
    setBusy(true)

    try {
      await logout()
      setMessage('Logged out successfully.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return <p>Loading auth state...</p>
  }

  return (
    <section className="workspace">
      <p className="status-pill">
        Status: {isAuthenticated ? 'Authenticated' : 'Not authenticated'}
      </p>

      {isAuthenticated ? (
        <section className="panel auth-flow-panel">
          <h2>Your Session</h2>
          <p className="panel-subtitle">You are authenticated. Load profile data or logout securely.</p>

          <UserCard user={user} />

          <div className="actions">
            <button type="button" onClick={handleLoadProfile} disabled={busy}>
              Load Profile
            </button>
            <button type="button" className="danger" onClick={handleLogout} disabled={busy}>
              Logout
            </button>
          </div>
        </section>
      ) : (
        <section className="panel auth-flow-panel">
          <div className="auth-flow-head">
            <h2>{mode === 'login' ? 'Welcome Back' : 'Create Your Account'}</h2>
            <p className="panel-subtitle">
              {mode === 'login'
                ? 'Sign in to access your account session and profile.'
                : 'Register first, then switch to login to receive your JWT token.'}
            </p>
          </div>

          <div className="segmented" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={mode === 'login' ? 'segment active' : 'segment'}
              onClick={() => setMode('login')}
            >
              Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={mode === 'register' ? 'segment active' : 'segment'}
              onClick={() => setMode('register')}
            >
              Register
            </button>
          </div>

          {mode === 'login' ? (
            <LoginForm onSubmit={handleLogin} disabled={busy} />
          ) : (
            <RegisterForm onSubmit={handleRegister} disabled={busy} />
          )}
        </section>
      )}

      <Notice message={message} error={error} />
    </section>
  )
}
