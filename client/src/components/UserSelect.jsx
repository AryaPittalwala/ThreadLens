import { useState } from 'react'
import api from '../api/client.js'

const STORAGE_KEY = 'threadlens_user'

export function getStoredUser() {
  return sessionStorage.getItem(STORAGE_KEY) || ''
}

export function setStoredUser(user) {
  if (user) {
    sessionStorage.setItem(STORAGE_KEY, user)
  } else {
    sessionStorage.removeItem(STORAGE_KEY)
  }
}

export function AuthCard({ onAuth }) {
  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const fn = mode === 'login' ? api.login : api.register
      const data = await fn({ username: username.trim(), password })
      setStoredUser(data.username)
      onAuth(data.username)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      className="card glass form-stack"
      style={{ maxWidth: 400, margin: '2rem auto' }}
      onSubmit={handleSubmit}
    >
      <h3>{mode === 'login' ? 'Sign In' : 'Create Account'}</h3>
      {error && <p className="error-text">{error}</p>}
      <input
        type="text"
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        required
      />
      <input
        type="password"
        placeholder="Password (min 4 chars)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        minLength={4}
        required
      />
      <div className="form-actions form-actions-between">
        <button
          type="button"
          className="filter-btn glass-lite"
          onClick={() => {
            setMode(mode === 'login' ? 'register' : 'login')
            setError('')
          }}
        >
          {mode === 'login' ? 'Need an account? Register' : 'Have an account? Login'}
        </button>
        <button type="submit" disabled={submitting}>
          {submitting ? 'Please wait...' : mode === 'login' ? 'Login' : 'Register'}
        </button>
      </div>
    </form>
  )
}

function UserSelect({ user, onChange }) {
  if (!user) return null
  return (
    <div className="user-select">
      <span>
        Signed in as <strong>{user}</strong>
      </span>
      <button
        type="button"
        className="filter-btn glass-lite"
        onClick={() => {
          setStoredUser('')
          onChange('')
        }}
      >
        Logout
      </button>
    </div>
  )
}

export default UserSelect
