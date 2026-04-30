import { useEffect, useState } from 'react'
import { Layers, Plus, X, AlertCircle } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink-900/40" onClick={onClose} />
      <div className="relative bg-white border border-ink-200 w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-ink-100">
          <h3 className="font-display text-lg text-ink-900">{title}</h3>
          <button onClick={onClose} className="text-ink-400 hover:text-ink-700">
            <X size={18} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

export default function ProjectsPage() {
  const { authFetch, user } = useAuth()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const isAdmin = user?.role === 'ROLE_ADMIN'
  const isAdminOrManager = user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_MANAGER'

  const load = () => {
    setLoading(true)
    authFetch('/projects')
      .then(d => setProjects(d.data || d || []))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await authFetch('/projects', {
        method: 'POST',
        body: JSON.stringify(form),
      })
      setShowModal(false)
      setForm({ name: '', description: '' })
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const deleteProject = async (id) => {
    if (!confirm('Delete this project?')) return
    try {
      await authFetch(`/projects/${id}`, { method: 'DELETE' })
      setProjects(p => p.filter(x => x.id !== id))
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl text-ink-900">Projects</h1>
          <p className="text-ink-500 text-sm mt-1">Organize your work into projects.</p>
        </div>
        {isAdminOrManager && (
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-ink-900 text-ink-50 text-sm hover:bg-ink-800 transition-colors"
          >
            <Plus size={15} />
            New project
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid md:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white border border-ink-200 p-5 animate-pulse">
              <div className="h-4 bg-ink-100 rounded mb-3"></div>
              <div className="h-3 bg-ink-100 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="border-2 border-dashed border-ink-200 p-16 text-center">
          <Layers size={32} className="text-ink-300 mx-auto mb-3" />
          <p className="text-ink-500 mb-4">No projects yet.</p>
          {isAdminOrManager && (
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-ink-900 text-ink-50 text-sm"
            >
              <Plus size={15} />
              Create project
            </button>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-4">
          {projects.map((p) => (
            <div
              key={p.id}
              className="bg-white border border-ink-200 p-5 group hover:border-ink-400 transition-colors relative"
            >
              {/* Delete button — ADMIN only */}
              {isAdmin && (
                <button
                  onClick={() => deleteProject(p.id)}
                  className="absolute top-3 right-3 text-ink-200 hover:text-accent opacity-0 group-hover:opacity-100 transition-all"
                  title="Delete project (Admin only)"
                >
                  <X size={15} />
                </button>
              )}
              <div className="flex items-center gap-2 mb-3">
                <Layers size={15} className="text-ink-400" />
                <h3 className="font-medium text-ink-900 text-sm truncate pr-5">{p.name}</h3>
              </div>
              <p className="text-xs text-ink-500 leading-relaxed line-clamp-2">
                {p.description || 'No description provided.'}
              </p>
              {p.createdAt && (
                <p className="text-xs text-ink-300 font-mono mt-3">
                  {new Date(p.createdAt).toLocaleDateString()}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <Modal title="New Project" onClose={() => setShowModal(false)}>
          {error && (
            <div className="flex items-center gap-2 p-3 border border-red-200 bg-red-50 text-red-700 text-sm mb-4">
              <AlertCircle size={15} />
              {error}
            </div>
          )}
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-ink-600 mb-1.5 uppercase tracking-wide">Project name</label>
              <input
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full border border-ink-300 px-3 py-2.5 text-sm focus:outline-none focus:border-ink-600 transition-colors"
                placeholder="e.g. Q3 Product Launch"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-ink-600 mb-1.5 uppercase tracking-wide">Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                className="w-full border border-ink-300 px-3 py-2.5 text-sm focus:outline-none focus:border-ink-600 transition-colors resize-none"
                placeholder="What is this project about?"
              />
            </div>
            <div className="flex justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm text-ink-600 border border-ink-300 hover:border-ink-500 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-sm bg-ink-900 text-ink-50 hover:bg-ink-800 transition-colors disabled:opacity-60"
              >
                {saving ? 'Creating…' : 'Create project'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
