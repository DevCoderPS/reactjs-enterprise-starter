import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/stores/auth.store'
import { AppShell } from '@/components/layout/AppShell'
import { Card } from '@/components/ui/Card'
import { clsx } from 'clsx'

function getTimeOfDay(t: (key: string) => string) {
  const h = new Date().getHours()
  if (h < 12) return t('dashboard.morning')
  if (h < 18) return t('dashboard.afternoon')
  return t('dashboard.evening')
}

const roleBadge: Record<string, string> = {
  SUPER_ADMIN: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  ADMIN:       'bg-blue-100   text-blue-700   dark:bg-blue-900/30   dark:text-blue-400',
  USER:        'bg-zinc-100   text-zinc-600   dark:bg-zinc-800      dark:text-zinc-400',
}

export default function DashboardPage() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)

  const name = user?.email?.split('@')[0] ?? 'there'
  const timeLabel = getTimeOfDay(t)

  const stats = [
    { label: t('dashboard.card1'), value: '✓',                  sub: user?.role ?? '' },
    { label: t('dashboard.card2'), value: '1',                  sub: 'Active now' },
    { label: t('dashboard.card3'), value: t('dashboard.card3val'), sub: '100% uptime' },
  ]

  const meta = [
    { key: t('dashboard.email'),  value: user?.email  },
    { key: t('dashboard.role'),   value: user?.role   },
    { key: t('dashboard.userId'), value: user?.id     },
    { key: t('dashboard.status'), value: user?.isActive ? t('dashboard.active') : 'Inactive' },
  ]

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-up">
        {/* Greeting */}
        <div>
          <h1 className="text-2xl font-semibold text-text-primary dark:text-white">
            {t('dashboard.greeting', { time: timeLabel, name })}
          </h1>
          <p className="text-sm text-text-secondary dark:text-zinc-400 mt-0.5">{t('dashboard.subtitle')}</p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {stats.map((s) => (
            <Card key={s.label} className="flex flex-col gap-1">
              <p className="text-xs font-medium text-text-tertiary dark:text-zinc-500 uppercase tracking-wider">{s.label}</p>
              <p className="text-2xl font-semibold text-text-primary dark:text-white">{s.value}</p>
              <p className="text-xs text-text-secondary dark:text-zinc-400">{s.sub}</p>
            </Card>
          ))}
        </div>

        {/* Profile card */}
        <Card>
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-brand-400 to-brand-700 flex items-center justify-center text-white text-xl font-semibold shrink-0">
              {user?.email?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-base font-semibold text-text-primary dark:text-white truncate">{user?.email}</p>
              <span className={clsx('inline-block mt-1 text-xs font-medium px-2.5 py-0.5 rounded-full', roleBadge[user?.role ?? 'USER'])}>
                {user?.role}
              </span>
            </div>
          </div>

          <div className="mt-5 divide-y divide-separator dark:divide-zinc-800">
            {meta.map((m) => (
              <div key={m.key} className="flex justify-between items-center py-3">
                <span className="text-sm text-text-secondary dark:text-zinc-400">{m.key}</span>
                <span className="text-sm font-medium text-text-primary dark:text-white truncate ml-4 max-w-[60%] text-right">{m.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  )
}
