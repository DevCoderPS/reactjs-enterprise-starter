import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth.store'
import { AppShell } from '@/components/layout/AppShell'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { clsx } from 'clsx'
import { UserRole } from '@/types/auth'

const roleBadge: Record<UserRole, 'purple'|'blue'|'zinc'> = {
  SUPER_ADMIN: 'purple', ADMIN: 'blue', USER: 'zinc',
}

function StatCard({ label, value, sub, icon, colour }: {
  label: string; value: string | number; sub: string
  icon: React.ReactNode; colour: string
}) {
  const isNumber = typeof value === 'number'
  const animated = useCountUp(isNumber ? value : 0)
  return (
    <Card className="relative overflow-hidden flex items-start gap-4 group hover:shadow-apple-md transition-shadow duration-300">
      <div className={clsx('absolute -right-6 -top-6 w-20 h-20 rounded-full opacity-[0.07] blur-sm group-hover:opacity-[0.12] transition-opacity', colour)} />
      <div className={clsx('w-10 h-10 rounded-apple flex items-center justify-center shrink-0', colour)}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-text-tertiary dark:text-zinc-500 uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-semibold text-text-primary dark:text-white mt-0.5 leading-none tabular-nums">
          {isNumber ? animated : value}
        </p>
        <p className="text-xs text-text-secondary dark:text-zinc-400 mt-1">{sub}</p>
      </div>
    </Card>
  )
}

function QuickLink({ to, label, icon, accent }: { to: string; label: string; icon: React.ReactNode; accent: string }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 p-4 rounded-apple-lg border border-separator dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-brand-300 dark:hover:border-brand-700 hover:shadow-apple-md hover:-translate-y-0.5 transition-all duration-200 group"
    >
      <div className={clsx('w-9 h-9 rounded-apple flex items-center justify-center transition-transform group-hover:scale-110', accent)}>
        {icon}
      </div>
      <span className="text-sm font-medium text-text-primary dark:text-white">{label}</span>
      <svg className="w-4 h-4 text-text-tertiary dark:text-zinc-500 ml-auto group-hover:translate-x-1 group-hover:text-brand-500 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
      </svg>
    </Link>
  )
}

function useCountUp(target: number, duration = 700) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (!Number.isFinite(target)) { setValue(0); return }
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setValue(Math.round(target * eased))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])
  return value
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function DashboardPage() {
  const { t } = useTranslation()
  const user = useAuthStore(s => s.user)
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const displayName = user?.firstName
    ? `${user.firstName}${user.lastName ? ' ' + user.lastName : ''}`
    : user?.email?.split('@')[0] ?? 'there'

  const stats = [
    {
      label: 'Your Role', value: user?.role ?? '—', sub: 'Access level',
      colour: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
        </svg>
      ),
    },
    {
      label: 'Account Status', value: user?.isActive ? 'Active' : 'Inactive', sub: 'Current state',
      colour: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5.636 18.364a9 9 0 010-12.728m12.728 0a9 9 0 010 12.728M8.464 15.536a5 5 0 010-7.072m7.072 0a5 5 0 010 7.072M12 12h.01"/>
        </svg>
      ),
    },
    {
      label: 'Member Since',
      value: user?.createdDate ? new Date(user.createdDate).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '—',
      sub: user?.createdDate ? new Date(user.createdDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '',
      colour: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
        </svg>
      ),
    },
    {
      label: 'Last Login',
      value: user?.lastLoginAt ? new Date(user.lastLoginAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : 'Now',
      sub: user?.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Just now',
      colour: 'bg-zinc-50 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
      ),
    },
  ]

  const quickLinks = [
    ...((['ADMIN', 'SUPER_ADMIN'] as UserRole[]).includes(user?.role as UserRole) ? [{
      to: '/users', label: 'Manage Users', accent: 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
      icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.768-.231-1.48-.634-2.074M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.768.231-1.48.634-2.074m0 0A5.002 5.002 0 0112 13a5.002 5.002 0 014.366 2.926M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>,
    }] : []),
    {
      to: '/settings', label: 'Account Settings', accent: 'bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
      icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><circle cx="12" cy="12" r="3"/></svg>,
    },
  ]

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 animate-fade-up">
        {/* Hero greeting */}
        <div className="relative overflow-hidden rounded-apple-xl bg-gradient-to-br from-brand-500 via-brand-600 to-brand-800 px-5 sm:px-7 py-6 mb-8 shadow-apple-md">
          {/* Decorative blobs */}
          <div className="absolute -right-10 -top-16 w-56 h-56 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -left-12 -bottom-20 w-64 h-64 rounded-full bg-brand-300/20 blur-3xl" />
          <div className="absolute right-8 bottom-4 w-24 h-24 rounded-full bg-white/5 blur-xl" />

          <div className="relative flex items-start gap-4">
            <div className="w-14 h-14 rounded-full bg-white/15 backdrop-blur flex items-center justify-center text-white text-xl font-bold select-none shadow-apple-md shrink-0 ring-2 ring-white/20">
              {user?.email?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <h1 className="text-2xl font-semibold text-white">
                  {getGreeting()}, {displayName}.
                </h1>
                <span className="text-xs font-medium text-white/70 tabular-nums shrink-0 mt-1">
                  {now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              </div>
              <p className="text-sm text-white/70 mt-0.5">Here&apos;s what&apos;s happening with your account today.</p>
              <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                <Badge variant={roleBadge[user?.role as UserRole ?? 'USER']}>{user?.role}</Badge>
                <span className="text-xs text-white/60">{user?.email}</span>
              </div>
              {(user?.jobTitle || user?.department) && (
                <p className="text-sm text-white/70 mt-1">
                  {[user.jobTitle, user.department].filter(Boolean).join(' · ')}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {stats.map(s => (
            <StatCard key={s.label} label={s.label} value={s.value} sub={s.sub} icon={s.icon} colour={s.colour} />
          ))}
        </div>

        {/* Profile detail card */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <Card>
            <h2 className="text-sm font-semibold text-text-primary dark:text-white mb-4">Profile</h2>
            <div className="divide-y divide-separator dark:divide-zinc-800">
              {[
                { label: 'Full Name', value: user?.firstName ? `${user.firstName} ${user.lastName ?? ''}`.trim() : '—' },
                { label: 'Phone',     value: user?.phone     ?? '—' },
                { label: 'Job Title', value: user?.jobTitle  ?? '—' },
                { label: 'Department',value: user?.department ?? '—' },
                { label: 'User ID',   value: user?.id?.slice(0, 8) + '…', mono: true },
              ].map(r => (
                <div key={r.label} className="flex justify-between items-center py-2.5 gap-4">
                  <span className="text-xs text-text-tertiary dark:text-zinc-500 shrink-0">{r.label}</span>
                  <span className={clsx('text-xs text-text-primary dark:text-white text-right', (r as {mono?:boolean}).mono && 'font-mono')}>{r.value}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Quick links */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-text-primary dark:text-white px-0.5">Quick Actions</h2>
            {quickLinks.map(l => (
              <QuickLink key={l.to} to={l.to} label={l.label} icon={l.icon} accent={l.accent} />
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  )
}
