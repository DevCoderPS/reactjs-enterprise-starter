import { Link } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth.store'

export default function NotFoundPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  return (
    <div className="min-h-screen bg-surface-grouped dark:bg-zinc-950 flex flex-col items-center justify-center p-4 animate-fade-up">
      <p className="text-8xl font-bold text-text-primary dark:text-white tracking-tight">404</p>
      <p className="mt-3 text-lg text-text-secondary dark:text-zinc-400">Page not found.</p>
      <Link
        to={isAuthenticated ? '/dashboard' : '/login'}
        className="mt-6 text-sm text-brand-600 hover:text-brand-700 font-medium transition-colors"
      >
        Go home →
      </Link>
    </div>
  )
}
