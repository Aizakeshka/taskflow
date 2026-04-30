import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Clock, AlertCircle, Layers, ArrowRight, Circle } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

const statusColors = {
  TODO: 'text-ink-500 bg-ink-100',
  IN_PROGRESS: 'text-amber-800 bg-amber-100',
  REVIEW: 'text-blue-700 bg-blue-50',
  DONE: 'text-sage bg-green-50',
  CANCELLED: 'text-ink-400 bg-ink-100',
}

const priorityDot = {
  LOW: 'bg-ink-300',
  MEDIUM: 'bg-amber',
  HIGH: 'bg-accent-light',
  CRITICAL: 'bg-accent',
}

function StatCard({ icon: Icon, label, value, sub, color = 'text-ink-900' }) {
  return (
    <div className="bg-white border border-ink-200 p-5">
      <div className="flex items-start justify-between mb-3">
        <Icon size={18} className="text-ink-400" />
        <span className={`font-display text-2xl font-semibold ${color}`}>{value}</span>
      </div>
      <p className="text-sm font-medium text-ink-800">{label}</p>
      {sub && <p className="text-xs text-ink-400 mt-0.5 font-mono">{sub}</p>}
    </div>
  )
}

export default function DashboardHome() {
  const { authFetch, user } = useAuth()
  const [projects, setProjects] = useState([])
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  const isAdminOrManager = user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_MANAGER'

  useEffect(() => {
    const tasksEndpoint = isAdminOrManager ? '/tasks' : '/tasks/my'
    Promise.all([
      authFetch('/projects').catch(() => []),
      authFetch(tasksEndpoint).catch(() => []),
    ]).then(([p, t]) => {
      setProjects(p.data || p || [])
      setTasks(t.data || t || [])
    }).finally(() => setLoading(false))
  }, [authFetch, isAdminOrManager])

  const todo = tasks.filter(t => t.status === 'TODO').length
  const inProgress = tasks.filter(t => t.status === 'IN_PROGRESS').length
  const done = tasks.filter(t => t.status === 'DONE').length
  const critical = tasks.filter(t => t.priority === 'CRITICAL').length

  const recent = [...tasks]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6)

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-2xl font-semibold font-semibold text-ink-900">
          Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}{user?.firstName ? `, ${user.firstName}` : ''}.
        </h1>
        <p className="text-ink-500 text-sm mt-1">Here's what's happening across your projects.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <StatCard icon={Circle} label="To Do" value={loading ? '—' : todo} sub="tasks pending" />
        <StatCard icon={Clock} label="In Progress" value={loading ? '—' : inProgress} sub="active now" color="text-amber-700" />
        <StatCard icon={CheckCircle2} label="Completed" value={loading ? '—' : done} sub="tasks done" color="text-sage" />
        <StatCard icon={AlertCircle} label="Critical" value={loading ? '—' : critical} sub="high priority" color="text-accent" />
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Recent tasks */}
        <div className="md:col-span-2 bg-white border border-ink-200">
          <div className="flex items-center justify-between px-5 py-4 border-b border-ink-100">
            <h2 className="text-sm font-medium text-ink-800">Recent Tasks</h2>
            <Link to="/dashboard/tasks" className="text-xs text-ink-400 hover:text-accent flex items-center gap-1 transition-colors">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-ink-50">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="px-5 py-3.5 flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-ink-200"></div>
                  <div className="flex-1 h-3 bg-ink-100 rounded-sm animate-pulse"></div>
                  <div className="w-16 h-3 bg-ink-100 rounded-sm animate-pulse"></div>
                </div>
              ))
            ) : recent.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-ink-400">
                No tasks yet.{' '}
                <Link to="/dashboard/tasks" className="text-accent hover:underline">Create one →</Link>
              </div>
            ) : (
              recent.map((task) => (
                <div key={task.id} className="px-5 py-3.5 flex items-center gap-3 hover:bg-ink-50 transition-colors">
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${priorityDot[task.priority] || 'bg-ink-300'}`}></span>
                  <p className="text-sm text-ink-800 flex-1 truncate">{task.title}</p>
                  <span className={`text-xs px-2 py-0.5 font-mono ${statusColors[task.status] || 'text-ink-400 bg-ink-100'}`}>
                    {task.status?.replace('_', ' ')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Projects */}
        <div className="bg-white border border-ink-200">
          <div className="flex items-center justify-between px-5 py-4 border-b border-ink-100">
            <h2 className="text-sm font-medium text-ink-800">Projects</h2>
            <Link to="/dashboard/projects" className="text-xs text-ink-400 hover:text-accent flex items-center gap-1 transition-colors">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-ink-50">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="px-5 py-4">
                  <div className="h-3 bg-ink-100 rounded-sm animate-pulse mb-2"></div>
                  <div className="h-2 w-2/3 bg-ink-100 rounded-sm animate-pulse"></div>
                </div>
              ))
            ) : projects.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-ink-400">
                No projects.{' '}
                <Link to="/dashboard/projects" className="text-accent hover:underline">Create one →</Link>
              </div>
            ) : (
              projects.slice(0, 5).map((p) => (
                <div key={p.id} className="px-5 py-4 hover:bg-ink-50 transition-colors">
                  <div className="flex items-center gap-2 mb-1">
                    <Layers size={13} className="text-ink-400" />
                    <p className="text-sm font-medium text-ink-800 truncate">{p.name}</p>
                  </div>
                  <p className="text-xs text-ink-400 truncate">{p.description || 'No description'}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
