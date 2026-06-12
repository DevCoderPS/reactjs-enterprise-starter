import { ReactNode, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/hooks/useAuth'
import { useAuthStore } from '@/stores/auth.store'
import { useNotifications } from '@/hooks/useNotifications'
import { NotificationPanel } from './NotificationPanel'
import { Breadcrumb } from './Breadcrumb'
import { clsx } from 'clsx'

const baseNavItems = [
  {
    to: '/dashboard', labelKey: 'nav.dashboard',
    roles: ['USER', 'ADMIN', 'SUPER_ADMIN'],
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <rect x="3" y="3" width="7" height="7" rx="1.5"/>
        <rect x="14" y="3" width="7" height="7" rx="1.5"/>
        <rect x="3" y="14" width="7" height="7" rx="1.5"/>
        <rect x="14" y="14" width="7" height="7" rx="1.5"/>
      </svg>
    ),
  },
  {
    to: '/users', labelKey: 'nav.users',
    roles: ['ADMIN', 'SUPER_ADMIN'],
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.768-.231-1.48-.634-2.074M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.768.231-1.48.634-2.074m0 0A5.002 5.002 0 0112 13a5.002 5.002 0 014.366 2.926M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
      </svg>
    ),
  },
  {
    to: '/settings', labelKey: 'nav.settings',
    roles: ['USER', 'ADMIN', 'SUPER_ADMIN'],
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <circle cx="12" cy="12" r="3"/>
        <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
      </svg>
    ),
  },
]

function TopBar() {
  const { logout, user } = useAuth()
  const [notifOpen, setNotifOpen] = useState(false)
  const { items, unreadCount, markRead, markAllRead } = useNotifications()

  return (
    <header className="h-14 flex items-center justify-between px-5 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-lg border-b border-separator dark:border-zinc-800 sticky top-0 z-40 shrink-0">
      {/* Left — page title placeholder kept for spacing */}
      <div />

      {/* Right actions */}
      <div className="flex items-center gap-1">
        {/* Notification bell */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen(v => !v)}
            className={clsx(
              'relative w-9 h-9 flex items-center justify-center rounded-apple transition-colors',
              notifOpen
                ? 'bg-surface-grouped dark:bg-zinc-800 text-text-primary dark:text-white'
                : 'text-text-secondary dark:text-zinc-400 hover:bg-surface-grouped dark:hover:bg-zinc-800 hover:text-text-primary dark:hover:text-white',
            )}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
            </svg>
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-zinc-900" />
            )}
          </button>

          <NotificationPanel
            open={notifOpen}
            onClose={() => setNotifOpen(false)}
            items={items}
            onMarkRead={markRead}
            onMarkAllRead={markAllRead}
            unreadCount={unreadCount}
          />
        </div>

        {/* Profile avatar */}
        <NavLink
          to="/settings"
          className="w-9 h-9 flex items-center justify-center rounded-apple hover:bg-surface-grouped dark:hover:bg-zinc-800 transition-colors"
        >
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-400 to-brand-700 flex items-center justify-center text-white text-xs font-semibold select-none">
            {user?.email?.[0]?.toUpperCase()}
          </div>
        </NavLink>

        {/* Logout */}
        <button
          onClick={logout}
          className="w-9 h-9 flex items-center justify-center rounded-apple text-text-secondary dark:text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
          title="Sign out"
        >
          <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
          </svg>
        </button>
      </div>
    </header>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const { logout, user } = useAuth()
  const role = useAuthStore(s => s.user?.role)

  const navItems = baseNavItems.filter(item =>
    role ? item.roles.includes(role) : item.roles.includes('USER')
  )

  return (
    <div className="min-h-screen bg-surface-grouped dark:bg-zinc-950 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-60 shrink-0 min-h-screen bg-white dark:bg-zinc-900 border-r border-separator dark:border-zinc-800">
        <div className="h-14 flex items-center px-5 border-b border-separator dark:border-zinc-800 shrink-0">
          <span className="text-xl font-semibold tracking-tight text-text-primary dark:text-white">
            Project<span className="text-brand-600">X</span>
          </span>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
          {navItems.map(item => (
            <NavLink
              key={item.to} to={item.to}
              className={({ isActive }) => clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-apple text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-400'
                  : 'text-text-secondary dark:text-zinc-400 hover:bg-surface-grouped dark:hover:bg-zinc-800 hover:text-text-primary dark:hover:text-white',
              )}
            >
              {item.icon}
              {t(item.labelKey)}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-separator dark:border-zinc-800 shrink-0">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-brand-700 flex items-center justify-center text-white text-sm font-semibold shrink-0">
              {user?.email?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-text-primary dark:text-white truncate">{user?.email}</p>
              <p className="text-xs text-text-tertiary dark:text-zinc-500">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-apple text-sm text-text-secondary dark:text-zinc-400 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600 dark:hover:text-red-400 transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
            </svg>
            {t('nav.logout')}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top bar — all screens */}
        <TopBar />

        {/* Mobile bottom nav */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-lg border-t border-separator dark:border-zinc-800 flex">
          {navItems.map(item => (
            <NavLink
              key={item.to} to={item.to}
              className={({ isActive }) => clsx(
                'flex-1 flex flex-col items-center justify-center py-2 gap-0.5 text-xs font-medium transition-colors',
                isActive ? 'text-brand-600 dark:text-brand-400' : 'text-text-tertiary dark:text-zinc-500',
              )}
            >
              {item.icon}
              <span>{t(item.labelKey)}</span>
            </NavLink>
          ))}
        </nav>

        <div className="flex-1 overflow-auto pb-20 md:pb-0">
          {children}
        </div>
      </main>
    </div>
  )
}
