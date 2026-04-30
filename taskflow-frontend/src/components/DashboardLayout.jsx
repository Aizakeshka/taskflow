import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
  CheckSquare, LayoutDashboard, Layers, ListTodo,
  LogOut, User, Menu, X
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Overview', end: true },
  { to: '/dashboard/projects', icon: Layers, label: 'Projects' },
  { to: '/dashboard/tasks', icon: ListTodo, label: 'Tasks' },
]

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const Sidebar = ({ mobile = false }) => (
    <aside className={`${mobile ? 'w-full' : 'w-56'} flex flex-col h-full bg-white border-r border-ink-200`}>
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-ink-100">
        <div className="flex items-center gap-2">
          <CheckSquare size={18} className="text-accent" />
          <span className="font-display text-lg font-semibold text-ink-900">TaskFlow</span>
        </div>
        {mobile && (
          <button onClick={() => setOpen(false)} className="text-ink-400 hover:text-ink-700">
            <X size={20} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 text-sm transition-colors ${
                isActive
                  ? 'bg-ink-900 text-ink-50'
                  : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900'
              }`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="border-t border-ink-100 p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 bg-ink-900 flex items-center justify-center text-ink-50 text-xs font-medium">
            {user?.firstName?.[0] || user?.email?.[0]?.toUpperCase() || <User size={14} />}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-ink-800 truncate">
              {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user?.email}
            </p>
            <p className="text-xs text-ink-400 truncate font-mono">{user?.role || 'Member'}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-xs text-ink-500 hover:text-ink-800 transition-colors"
        >
          <LogOut size={13} />
          Sign out
        </button>
      </div>
    </aside>
  )

  return (
    <div className="flex h-screen bg-ink-50 overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex flex-col h-full w-56 flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-64 flex flex-col">
            <Sidebar mobile />
          </div>
          <div className="flex-1 bg-ink-900/40" onClick={() => setOpen(false)} />
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile top bar */}
        <div className="lg:hidden flex items-center gap-3 px-4 py-3 bg-white border-b border-ink-200">
          <button onClick={() => setOpen(true)} className="text-ink-600 hover:text-ink-900">
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <CheckSquare size={16} className="text-accent" />
            <span className="font-display text-base font-semibold text-ink-900">TaskFlow</span>
          </div>
        </div>

        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
