import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CheckSquare, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.username, form.password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-ink-50 flex items-center justify-center p-6">
      <div className="w-full max-w-sm bg-white border border-ink-200 rounded-sm p-8 shadow-sm">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-8">
          <CheckSquare size={18} className="text-accent" />
          <span className="font-display text-lg font-semibold text-ink-900">TaskFlow</span>
        </div>

        <h1 className="font-display text-2xl font-semibold text-ink-900 mb-1">Welcome back</h1>
        <p className="text-sm text-ink-400 mb-6">
          No account?{' '}
          <Link to="/register" className="text-accent hover:underline">Create one</Link>
        </p>

        {error && (
          <div className="flex items-center gap-2 p-3 border border-red-200 bg-red-50 text-red-700 text-sm mb-5 rounded-sm">
            <AlertCircle size={15} className="flex-shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-ink-500 mb-1.5 uppercase tracking-wide">
              Username
            </label>
            <input
              name="username"
              type="text"
              required
              value={form.username}
              onChange={handle}
              placeholder="your_username"
              className="w-full border border-ink-200 bg-ink-50 px-3 py-2.5 text-sm text-ink-900 placeholder-ink-300 focus:outline-none focus:border-ink-500 focus:bg-white transition-colors rounded-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-500 mb-1.5 uppercase tracking-wide">
              Password
            </label>
            <div className="relative">
              <input
                name="password"
                type={showPw ? 'text' : 'password'}
                required
                value={form.password}
                onChange={handle}
                placeholder="••••••••"
                className="w-full border border-ink-200 bg-ink-50 px-3 py-2.5 pr-10 text-sm text-ink-900 placeholder-ink-300 focus:outline-none focus:border-ink-500 focus:bg-white transition-colors rounded-sm"
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-300 hover:text-ink-600 transition-colors"
              >
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-ink-900 text-ink-50 text-sm font-medium hover:bg-ink-800 transition-colors disabled:opacity-60 rounded-sm mt-1"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center">
          <Link to="/" className="text-xs text-ink-300 hover:text-ink-500 transition-colors">
            ← Back to home
          </Link>
        </p>
      </div>
    </div>
  )
}
