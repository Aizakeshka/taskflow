import { useEffect, useState } from 'react'
import { Plus, X, AlertCircle, List, Columns, ChevronDown, UserPlus, User, CheckCircle } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

const STATUSES = ['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE']
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']

const statusLabel = { TODO: 'To Do', IN_PROGRESS: 'In Progress', REVIEW: 'Review', DONE: 'Done', CANCELLED: 'Cancelled' }
const statusColors = {
  TODO: 'bg-ink-100 text-ink-600',
  IN_PROGRESS: 'bg-amber-100 text-amber-800',
  REVIEW: 'bg-blue-50 text-blue-700',
  DONE: 'bg-green-50 text-green-700',
  CANCELLED: 'bg-ink-100 text-ink-400',
}
const priorityColors = {
  LOW: 'bg-ink-100 text-ink-500',
  MEDIUM: 'bg-amber-100 text-amber-700',
  HIGH: 'bg-orange-100 text-orange-700',
  CRITICAL: 'bg-red-100 text-red-700',
}
const statusDot = {
  TODO: 'bg-ink-300',
  IN_PROGRESS: 'bg-amber',
  REVIEW: 'bg-blue-400',
  DONE: 'bg-sage',
  CANCELLED: 'bg-ink-200',
}

// Helper: get display name from assignee object
function assigneeName(assignee) {
  if (!assignee) return null
  if (assignee.firstName) return (assignee.firstName + ' ' + (assignee.lastName || '')).trim()
  return assignee.username
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink-900/40" onClick={onClose} />
      <div className="relative bg-white border border-ink-200 w-full max-w-lg shadow-xl">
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

function TaskCard({ task, onDelete, onAssign, onComplete, canDelete, canAssign, canComplete }) {
  const name = assigneeName(task.assignee)
  return (
    <div className="bg-white border border-ink-200 p-3.5 group hover:border-ink-400 transition-colors">
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-sm text-ink-800 font-medium leading-snug flex-1">{task.title}</p>
        <div className="flex items-center gap-1 flex-shrink-0">
          {canComplete && task.status !== 'DONE' && (
            <button
              onClick={() => onComplete(task)}
              className="text-ink-200 hover:text-green-600 opacity-0 group-hover:opacity-100 transition-all"
              title="Mark as done"
            >
              <CheckCircle size={13} />
            </button>
          )}
          {canAssign && (
            <button
              onClick={() => onAssign(task)}
              className="text-ink-200 hover:text-sage opacity-0 group-hover:opacity-100 transition-all"
              title="Assign to user"
            >
              <UserPlus size={13} />
            </button>
          )}
          {canDelete && (
            <button
              onClick={() => onDelete(task.id)}
              className="text-ink-200 hover:text-accent opacity-0 group-hover:opacity-100 transition-all"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>
      {task.description && (
        <p className="text-xs text-ink-400 mb-2.5 line-clamp-2 leading-relaxed">{task.description}</p>
      )}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className={`text-xs px-1.5 py-0.5 font-mono ${priorityColors[task.priority] || 'bg-ink-100 text-ink-500'}`}>
          {task.priority}
        </span>
        {task.dueDate && (
          <span className="text-xs font-mono text-ink-400">
            {new Date(task.dueDate).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
          </span>
        )}
        {name && (
          <span className="ml-auto flex items-center gap-1 text-xs text-ink-400 font-mono">
            <User size={10} />
            {name}
          </span>
        )}
      </div>
    </div>
  )
}

export default function TasksPage() {
  const { authFetch, user } = useAuth()
  const [tasks, setTasks] = useState([])
  const [projects, setProjects] = useState([])
  const [assignableUsers, setAssignableUsers] = useState([])  // only ROLE_USER
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('kanban')
  const [filterStatus, setFilterStatus] = useState('')

  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({
    title: '', description: '', status: 'TODO',
    priority: 'MEDIUM', dueDate: '', projectId: '', assigneeId: ''
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [assignTask, setAssignTask] = useState(null)
  const [selectedUserId, setSelectedUserId] = useState('')
  const [assigning, setAssigning] = useState(false)
  const [assignError, setAssignError] = useState('')

  const isAdminOrManager = user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_MANAGER'
  const isUser = user?.role === 'ROLE_USER'

  const load = () => {
    setLoading(true)
    const tasksEndpoint = isAdminOrManager ? '/tasks' : '/tasks/my'
    const calls = [
      authFetch(tasksEndpoint).catch(() => []),
      authFetch('/projects').catch(() => []),
    ]
    if (isAdminOrManager) {
      // Load only ROLE_USER users for assign dropdown
      calls.push(authFetch('/users/assignable').catch(() => []))
    }
    Promise.all(calls).then(([t, p, u]) => {
      setTasks(t.data || t || [])
      setProjects(p.data || p || [])
      if (u) setAssignableUsers(u.data || u || [])
    }).finally(() => setLoading(false))
  }

  useEffect(load, [])

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const body = { ...form }
      if (!body.dueDate) delete body.dueDate
      if (!body.assigneeId) delete body.assigneeId
      else body.assigneeId = parseInt(body.assigneeId)
      body.projectId = parseInt(body.projectId)
      await authFetch('/tasks', { method: 'POST', body: JSON.stringify(body) })
      setShowModal(false)
      setForm({ title: '', description: '', status: 'TODO', priority: 'MEDIUM', dueDate: '', projectId: '', assigneeId: '' })
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const deleteTask = async (id) => {
    if (!confirm('Delete this task?')) return
    try {
      await authFetch('/tasks/' + id, { method: 'DELETE' })
      setTasks(t => t.filter(x => x.id !== id))
    } catch (err) {
      alert(err.message)
    }
  }

  const openAssign = (task) => {
    setAssignTask(task)
    setSelectedUserId(task.assignee ? String(task.assignee.id) : '')
    setAssignError('')
  }

  const submitAssign = async () => {
    if (!selectedUserId) return
    setAssigning(true)
    setAssignError('')
    try {
      await authFetch('/tasks/' + assignTask.id + '/assign/' + selectedUserId, { method: 'PATCH' })
      setAssignTask(null)
      load()
    } catch (err) {
      setAssignError(err.message)
    } finally {
      setAssigning(false)
    }
  }

  const completeTask = async (task) => {
    if (!confirm(`Mark "${task.title}" as done?`)) return
    try {
      await authFetch('/tasks/' + task.id + '/complete', { method: 'PATCH' })
      load()
    } catch (err) {
      alert(err.message)
    }
  }

  const displayed = filterStatus ? tasks.filter(t => t.status === filterStatus) : tasks

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl text-ink-900">Tasks</h1>
          <p className="text-ink-500 text-sm mt-1">{tasks.length} total tasks</p>
        </div>
        {isAdminOrManager && (
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-ink-900 text-ink-50 text-sm hover:bg-ink-800 transition-colors"
          >
            <Plus size={15} />
            New task
          </button>
        )}
      </div>

      <div className="flex items-center gap-3 mb-6">
        <div className="relative">
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="appearance-none pl-3 pr-8 py-2 border border-ink-300 bg-white text-sm text-ink-700 focus:outline-none focus:border-ink-600 cursor-pointer"
          >
            <option value="">All statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{statusLabel[s]}</option>)}
          </select>
          <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none" />
        </div>
        <div className="ml-auto flex items-center border border-ink-200 bg-white">
          <button onClick={() => setView('kanban')} className={`p-2 transition-colors ${view === 'kanban' ? 'bg-ink-900 text-ink-50' : 'text-ink-400 hover:text-ink-700'}`} title="Kanban">
            <Columns size={15} />
          </button>
          <button onClick={() => setView('list')} className={`p-2 transition-colors ${view === 'list' ? 'bg-ink-900 text-ink-50' : 'text-ink-400 hover:text-ink-700'}`} title="List">
            <List size={15} />
          </button>
        </div>
      </div>

      {view === 'kanban' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATUSES.map(status => {
            const col = displayed.filter(t => t.status === status)
            return (
              <div key={status}>
                <div className="flex items-center gap-2 mb-3">
                  <span className={`w-2 h-2 rounded-full ${statusDot[status]}`}></span>
                  <span className="text-xs font-mono text-ink-600">{statusLabel[status]}</span>
                  <span className="text-xs text-ink-400 ml-auto bg-ink-100 px-1.5 py-0.5 rounded-sm">{loading ? '…' : col.length}</span>
                </div>
                <div className="space-y-2">
                  {loading
                    ? Array.from({ length: 2 }).map((_, i) => (
                        <div key={i} className="bg-white border border-ink-200 p-3.5 animate-pulse">
                          <div className="h-3 bg-ink-100 rounded mb-2"></div>
                          <div className="h-2 bg-ink-100 rounded w-2/3"></div>
                        </div>
                      ))
                    : col.length === 0
                    ? <div className="border border-dashed border-ink-200 py-8 text-center text-xs text-ink-300">Empty</div>
                    : col.map(t => (
                        <TaskCard
                          key={t.id}
                          task={t}
                          onDelete={deleteTask}
                          onAssign={openAssign}
                          onComplete={completeTask}
                          canDelete={isAdminOrManager}
                          canAssign={isAdminOrManager}
                          canComplete={isUser}
                        />
                      ))
                  }
                </div>
              </div>
            )
          })}
        </div>
      )}

      {view === 'list' && (
        <div className="bg-white border border-ink-200">
          <div className="grid grid-cols-12 px-4 py-2.5 border-b border-ink-100 text-xs font-mono text-ink-400 uppercase tracking-wide">
            <div className="col-span-4">Title</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2">Priority</div>
            <div className="col-span-2">Assignee</div>
            <div className="col-span-1">Due</div>
            <div className="col-span-1"></div>
          </div>
          {loading
            ? Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="grid grid-cols-12 px-4 py-3 border-b border-ink-50 animate-pulse">
                  <div className="col-span-4 h-3 bg-ink-100 rounded"></div>
                  <div className="col-span-2 h-3 bg-ink-100 rounded w-2/3 ml-2"></div>
                  <div className="col-span-2 h-3 bg-ink-100 rounded w-1/2 ml-2"></div>
                </div>
              ))
            : displayed.length === 0
            ? <div className="py-12 text-center text-sm text-ink-400">No tasks found.</div>
            : displayed.map(task => (
              <div key={task.id} className="grid grid-cols-12 px-4 py-3 border-b border-ink-50 hover:bg-ink-50 transition-colors group items-center">
                <div className="col-span-4 text-sm text-ink-800 truncate pr-3">{task.title}</div>
                <div className="col-span-2">
                  <span className={`text-xs px-2 py-0.5 font-mono ${statusColors[task.status] || 'bg-ink-100 text-ink-400'}`}>{statusLabel[task.status]}</span>
                </div>
                <div className="col-span-2">
                  <span className={`text-xs px-2 py-0.5 font-mono ${priorityColors[task.priority] || 'bg-ink-100 text-ink-400'}`}>{task.priority}</span>
                </div>
                <div className="col-span-2 text-xs font-mono text-ink-500 truncate">
                  {assigneeName(task.assignee) || <span className="text-ink-300">—</span>}
                </div>
                <div className="col-span-1 text-xs font-mono text-ink-400">
                  {task.dueDate ? new Date(task.dueDate).toLocaleDateString('en', { month: 'short', day: 'numeric' }) : '—'}
                </div>
                <div className="col-span-1 flex justify-end items-center gap-1">
                  {isUser && task.status !== 'DONE' && (
                    <button onClick={() => completeTask(task)} className="text-ink-200 hover:text-green-600 opacity-0 group-hover:opacity-100 transition-all" title="Mark as done">
                      <CheckCircle size={14} />
                    </button>
                  )}
                  {isAdminOrManager && (
                    <>
                      <button onClick={() => openAssign(task)} className="text-ink-200 hover:text-sage opacity-0 group-hover:opacity-100 transition-all" title="Assign"><UserPlus size={14} /></button>
                      <button onClick={() => deleteTask(task.id)} className="text-ink-200 hover:text-accent opacity-0 group-hover:opacity-100 transition-all"><X size={14} /></button>
                    </>
                  )}
                </div>
              </div>
            ))
          }
        </div>
      )}

      {/* Create task modal */}
      {showModal && (
        <Modal title="New Task" onClose={() => setShowModal(false)}>
          {error && (
            <div className="flex items-center gap-2 p-3 border border-red-200 bg-red-50 text-red-700 text-sm mb-4">
              <AlertCircle size={15} />{error}
            </div>
          )}
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-ink-600 mb-1.5 uppercase tracking-wide">Title</label>
              <input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full border border-ink-300 px-3 py-2.5 text-sm focus:outline-none focus:border-ink-600 transition-colors" placeholder="Task title" />
            </div>
            <div>
              <label className="block text-xs font-mono text-ink-600 mb-1.5 uppercase tracking-wide">Description</label>
              <textarea rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full border border-ink-300 px-3 py-2.5 text-sm focus:outline-none focus:border-ink-600 transition-colors resize-none" placeholder="Optional" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono text-ink-600 mb-1.5 uppercase tracking-wide">Status</label>
                <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full border border-ink-300 px-3 py-2.5 text-sm focus:outline-none focus:border-ink-600 transition-colors bg-white">
                  {STATUSES.map(s => <option key={s} value={s}>{statusLabel[s]}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-600 mb-1.5 uppercase tracking-wide">Priority</label>
                <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} className="w-full border border-ink-300 px-3 py-2.5 text-sm focus:outline-none focus:border-ink-600 transition-colors bg-white">
                  {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono text-ink-600 mb-1.5 uppercase tracking-wide">Due date</label>
                <input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} className="w-full border border-ink-300 px-3 py-2.5 text-sm focus:outline-none focus:border-ink-600 transition-colors bg-white" />
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-600 mb-1.5 uppercase tracking-wide">Project <span className="text-accent">*</span></label>
                <select required value={form.projectId} onChange={e => setForm({ ...form, projectId: e.target.value })} className="w-full border border-ink-300 px-3 py-2.5 text-sm focus:outline-none focus:border-ink-600 transition-colors bg-white">
                  <option value="" disabled>Select project</option>
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
            </div>
            {assignableUsers.length > 0 && (
              <div>
                <label className="block text-xs font-mono text-ink-600 mb-1.5 uppercase tracking-wide">Assign to</label>
                <select value={form.assigneeId} onChange={e => setForm({ ...form, assigneeId: e.target.value })} className="w-full border border-ink-300 px-3 py-2.5 text-sm focus:outline-none focus:border-ink-600 transition-colors bg-white">
                  <option value="">Unassigned</option>
                  {assignableUsers.map(u => (
                    <option key={u.id} value={u.id}>
                      {u.firstName ? (u.firstName + ' ' + (u.lastName || '')).trim() : u.username}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="flex justify-end gap-3 pt-1">
              <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-ink-600 border border-ink-300 hover:border-ink-500 transition-colors">Cancel</button>
              <button type="submit" disabled={saving} className="px-4 py-2 text-sm bg-accent text-white hover:bg-accent-dark transition-colors disabled:opacity-60">{saving ? 'Creating…' : 'Create task'}</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Assign modal */}
      {assignTask && (
        <Modal title="Assign task" onClose={() => setAssignTask(null)}>
          <p className="text-sm text-ink-600 mb-1 font-medium">"{assignTask.title}"</p>
          {assignTask.assignee && (
            <p className="text-xs text-ink-400 font-mono mb-4">
              Currently assigned to: <span className="text-ink-700 font-semibold">{assigneeName(assignTask.assignee)}</span>
            </p>
          )}
          {!assignTask.assignee && (
            <p className="text-xs text-ink-400 font-mono mb-4">Currently unassigned</p>
          )}
          {assignError && (
            <div className="flex items-center gap-2 p-3 border border-red-200 bg-red-50 text-red-700 text-sm mb-4">
              <AlertCircle size={15} />{assignError}
            </div>
          )}
          <div className="mb-2">
            <label className="block text-xs font-mono text-ink-600 mb-1.5 uppercase tracking-wide">Assign to</label>
            <select value={selectedUserId} onChange={e => setSelectedUserId(e.target.value)} className="w-full border border-ink-300 px-3 py-2.5 text-sm focus:outline-none focus:border-ink-600 transition-colors bg-white">
              <option value="">Unassigned</option>
              {assignableUsers.map(u => (
                <option key={u.id} value={u.id}>
                  {u.firstName ? (u.firstName + ' ' + (u.lastName || '')).trim() : u.username}
                </option>
              ))}
            </select>
            {selectedUserId && (
              <p className="text-xs text-green-700 font-mono mt-1.5">
                ✓ Will be assigned to: <span className="font-semibold">
                  {(() => {
                    const u = assignableUsers.find(x => String(x.id) === selectedUserId)
                    return u ? (u.firstName ? (u.firstName + ' ' + (u.lastName || '')).trim() : u.username) : ''
                  })()}
                </span>
              </p>
            )}
          </div>
          <div className="flex justify-end gap-3 mt-5">
            <button onClick={() => setAssignTask(null)} className="px-4 py-2 text-sm text-ink-600 border border-ink-300 hover:border-ink-500 transition-colors">Cancel</button>
            <button onClick={submitAssign} disabled={assigning || !selectedUserId} className="px-4 py-2 text-sm bg-ink-900 text-ink-50 hover:bg-ink-800 transition-colors disabled:opacity-60">{assigning ? 'Saving…' : 'Assign'}</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
