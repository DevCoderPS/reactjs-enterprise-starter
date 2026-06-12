import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

const labels: Record<string, string> = {
  dashboard:    'Dashboard',
  users:        'Users',
  settings:     'Settings',
}

export function Breadcrumb() {
  const { pathname } = useLocation()
  const { t } = useTranslation()

  const segments = pathname.split('/').filter(Boolean)
  if (segments.length <= 1) return null

  const crumbs = segments.map((seg, i) => ({
    label: labels[seg] ?? seg,
    to:    '/' + segments.slice(0, i + 1).join('/'),
    last:  i === segments.length - 1,
  }))

  return (
    <nav className="flex items-center gap-1.5 text-xs text-text-tertiary dark:text-zinc-500 mb-5">
      <Link to="/dashboard" className="hover:text-text-primary dark:hover:text-white transition-colors">
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
        </svg>
      </Link>
      {crumbs.map(c => (
        <span key={c.to} className="flex items-center gap-1.5">
          <span className="opacity-40">/</span>
          {c.last ? (
            <span className="text-text-secondary dark:text-zinc-300 font-medium">{c.label}</span>
          ) : (
            <Link to={c.to} className="hover:text-text-primary dark:hover:text-white transition-colors">{c.label}</Link>
          )}
        </span>
      ))}
    </nav>
  )
}
