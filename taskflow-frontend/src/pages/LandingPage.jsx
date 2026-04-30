import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { CheckSquare, ArrowRight } from 'lucide-react'

function FadeUp({ children, delay = 0, className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const timer = setTimeout(() => {
      el.style.transition = 'opacity 0.7s ease, transform 0.7s ease'
      el.style.opacity = '1'
      el.style.transform = 'translateY(0)'
    }, delay)
    return () => clearTimeout(timer)
  }, [delay])
  return (
    <div ref={ref} className={className} style={{ opacity: 0, transform: 'translateY(20px)' }}>
      {children}
    </div>
  )
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-ink-50 font-body flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-ink-200">
        <div className="flex items-center gap-2">
          <CheckSquare size={20} className="text-accent" strokeWidth={2} />
          <span className="font-display text-lg font-semibold text-ink-900">TaskFlow</span>
        </div>
        <div className="flex items-center gap-5">
          <Link to="/login" className="text-sm text-ink-500 hover:text-ink-900 transition-colors">
            Sign in
          </Link>
          <Link
            to="/register"
            className="text-sm px-4 py-2 bg-ink-900 text-ink-50 hover:bg-ink-800 transition-colors rounded-sm"
          >
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero — centered, clean */}
      <main className="flex-1 flex items-center justify-center px-8 py-20">
        <div className="text-center max-w-2xl">
          <FadeUp delay={100}>
            <p className="text-xs font-mono text-ink-400 uppercase tracking-widest mb-6">
              Task management · Built for teams
            </p>
          </FadeUp>

          <FadeUp delay={220}>
            <h1 className="font-display text-5xl md:text-6xl font-semibold text-ink-900 leading-[1.1] mb-6">
              Work that moves{' '}
              <span className="text-accent">forward.</span>
            </h1>
          </FadeUp>

          <FadeUp delay={380} className="max-w-md mx-auto">
            <p className="text-base text-ink-500 leading-relaxed mb-10">
              A focused task management system for teams that ship.
              Organize projects, assign tasks, track priorities — nothing more, nothing less.
            </p>
          </FadeUp>

          <FadeUp delay={500} className="flex items-center justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-accent text-white text-sm font-medium hover:bg-accent-dark transition-colors rounded-sm"
            >
              Get started free
              <ArrowRight size={15} />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-2.5 border border-ink-300 text-ink-700 text-sm hover:border-ink-500 transition-colors rounded-sm"
            >
              Sign in
            </Link>
          </FadeUp>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-ink-200 px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckSquare size={15} className="text-accent" />
          <span className="text-sm text-ink-500">TaskFlow</span>
        </div>
        <p className="text-xs text-ink-400 font-mono">Spring Boot · React</p>
      </footer>
    </div>
  )
}
