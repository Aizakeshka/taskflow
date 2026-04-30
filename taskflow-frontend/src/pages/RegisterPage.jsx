import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CheckSquare, AlertCircle } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', firstName: '', lastName: '', email: '', password: '', role: 'ROLE_MANAGER' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(form)
      navigate('/login')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const inputCls = "w-full border border-ink-200 bg-ink-50 px-3 py-2.5 text-sm text-ink-900 focus:outline-none focus:border-ink-500 focus:bg-white transition-colors rounded-sm"
  const labelCls = "block text-xs font-medium text-ink-500 mb-1.5 uppercase tracking-wide"

  return (
    <div className="min-h-screen bg-ink-50 flex items-center justify-center p-6">
      <div className="w-full max-w-sm bg-white border border-ink-200 rounded-sm p-8 shadow-sm">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-8">
          <CheckSquare size={18} className="text-accent" />
          <span className="font-display text-lg font-semibold text-ink-900">TaskFlow</span>
        </div>

        <h1 className="font-display text-2xl font-semibold text-ink-900 mb-1">Create account</h1>
        <p className="text-sm text-ink-400 mb-6">
          Already have one?{' '}
          <Link to="/login" className="text-accent hover:underline">Sign in</Link>
        </p>

        {error && (
          <div className="flex items-center gap-2 p-3 border border-red-200 bg-red-50 text-red-700 text-sm mb-5 rounded-sm">
            <AlertCircle size={15} className="flex-shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className={labelCls}>Username</label>
            <input name="username" required value={form.username} onChange={handle} placeholder="e.g. john_doe" className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>First name</label>
              <input name="firstName" required value={form.firstName} onChange={handle} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Last name</label>
              <input name="lastName" required value={form.lastName} onChange={handle} className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Email</label>
            <input name="email" type="email" required value={form.email} onChange={handle} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Password</label>
            <input name="password" type="password" required minLength={8} value={form.password} onChange={handle} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Role</label>
            <select name="role" value={form.role} onChange={handle} className={inputCls}>
              <option value="ROLE_USER">User</option>
              <option value="ROLE_MANAGER">Manager</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-accent text-white text-sm font-medium hover:bg-accent-dark transition-colors disabled:opacity-60 rounded-sm mt-1"
          >
            {loading ? 'Creating account…' : 'Create account'}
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
