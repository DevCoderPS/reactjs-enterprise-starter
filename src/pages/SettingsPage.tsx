import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSettingsStore } from '@/stores/settings.store'
import { useAuthStore } from '@/stores/auth.store'
import { AppShell } from '@/components/layout/AppShell'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useTheme } from '@/hooks/useTheme'
import { Theme, Language } from '@/types/theme'
import { UserRole } from '@/types/auth'
import { clsx } from 'clsx'
import i18n from '@/i18n'

const roleBadge: Record<UserRole, 'purple' | 'blue' | 'zinc'> = {
  SUPER_ADMIN: 'purple', ADMIN: 'blue', USER: 'zinc',
}

// ── Icons ────────────────────────────────────────────────────────────────

function PaletteIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h10a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M5 9h.01" />
    </svg>
  )
}
function GlobeIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h18M12 3a15.3 15.3 0 010 18 15.3 15.3 0 010-18z" />
      <circle cx="12" cy="12" r="9" />
    </svg>
  )
}
function UserIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  )
}
function ShieldIcon() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622a12.02 12.02 0 00-.382-3.016A11.955 11.955 0 0112 2.944zM9 12l2 2 4-4" />
    </svg>
  )
}
function WarningIcon() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0 3.375h.008M10.34 3.94c.769-1.36 2.553-1.36 3.32 0l7.532 13.348c.75 1.33-.213 2.985-1.737 2.985H4.546c-1.524 0-2.487-1.655-1.737-2.985L10.34 3.94z" />
    </svg>
  )
}
function CheckCircle() {
  return (
    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
    </svg>
  )
}

// ── Theme preview swatches ──────────────────────────────────────────────

function ThemeSwatch({ value, selected, onClick, label }: {
  value: Theme; selected: boolean; onClick: () => void; label: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-2 group"
    >
      <div
        className={clsx(
          'relative w-full h-16 sm:h-20 rounded-apple-lg overflow-hidden border-2 transition-all duration-200',
          selected
            ? 'border-brand-500 shadow-apple-md scale-[1.02]'
            : 'border-separator dark:border-zinc-700 group-hover:border-brand-300 dark:group-hover:border-brand-700',
        )}
      >
        {value === 'light' && (
          <div className="absolute inset-0 bg-white">
            <div className="absolute top-2 left-2 right-2 h-1.5 rounded-full bg-zinc-200" />
            <div className="absolute top-5 left-2 w-1/2 h-1.5 rounded-full bg-zinc-100" />
          </div>
        )}
        {value === 'dark' && (
          <div className="absolute inset-0 bg-zinc-900">
            <div className="absolute top-2 left-2 right-2 h-1.5 rounded-full bg-zinc-700" />
            <div className="absolute top-5 left-2 w-1/2 h-1.5 rounded-full bg-zinc-800" />
          </div>
        )}
        {value === 'system' && (
          <div className="absolute inset-0 bg-gradient-to-br from-white via-zinc-300 to-zinc-800">
            <div className="absolute top-2 left-2 right-1/2 h-1.5 rounded-full bg-zinc-300" />
            <div className="absolute top-2 left-1/2 right-2 h-1.5 rounded-full bg-zinc-600" />
          </div>
        )}
        {selected && (
          <span className="absolute top-1.5 right-1.5 flex items-center justify-center w-5 h-5 rounded-full bg-brand-500 text-white shadow-sm">
            <CheckCircle />
          </span>
        )}
      </div>
      <span className={clsx(
        'text-xs font-medium transition-colors',
        selected ? 'text-brand-600 dark:text-brand-400' : 'text-text-secondary dark:text-zinc-400',
      )}>
        {label}
      </span>
    </button>
  )
}

// ── Language cards ───────────────────────────────────────────────────────

function LanguageCard({ value: _value, selected, onClick, flag, label }: {
  value: Language; selected: boolean; onClick: () => void; flag: string; label: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        'flex items-center gap-3 w-full p-3.5 rounded-apple-lg border-2 transition-all duration-200 text-left',
        selected
          ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 shadow-apple'
          : 'border-separator dark:border-zinc-700 hover:border-brand-300 dark:hover:border-brand-700 bg-white dark:bg-zinc-900',
      )}
    >
      <span className="text-xl leading-none shrink-0">{flag}</span>
      <span className={clsx(
        'text-sm font-medium flex-1',
        selected ? 'text-brand-700 dark:text-brand-400' : 'text-text-primary dark:text-white',
      )}>
        {label}
      </span>
      {selected && (
        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-brand-500 text-white shrink-0">
          <CheckCircle />
        </span>
      )}
    </button>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const { t } = useTranslation()
  const { theme, setTheme } = useTheme()
  const { language, setLanguage } = useSettingsStore()
  const user = useAuthStore((s) => s.user)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const handleLanguage = (lang: Language) => {
    setLanguage(lang)
    void i18n.changeLanguage(lang)
    localStorage.setItem('lang', lang)
  }

  const themeOptions: { value: Theme; label: string }[] = [
    { value: 'light',  label: t('settings.lightMode')  },
    { value: 'dark',   label: t('settings.darkMode')   },
    { value: 'system', label: t('settings.systemMode') },
  ]

  const langOptions: { value: Language; flag: string; label: string }[] = [
    { value: 'en', flag: '🇺🇸', label: 'English' },
    { value: 'my', flag: '🇲🇲', label: 'မြန်မာ'   },
  ]

  const displayName = user?.firstName
    ? `${user.firstName}${user.lastName ? ' ' + user.lastName : ''}`
    : user?.email?.split('@')[0] ?? '—'

  const accountMeta = [
    { key: t('settings.emailLabel'),  value: user?.email,  mono: true },
    { key: 'Phone',                   value: user?.phone      ?? '—' },
    { key: 'Job Title',               value: user?.jobTitle   ?? '—' },
    { key: 'Department',              value: user?.department ?? '—' },
  ]

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-up">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary dark:text-white">{t('settings.title')}</h1>
          <p className="text-sm text-text-secondary dark:text-zinc-400 mt-0.5">{t('settings.subtitle')}</p>
        </div>

        {/* Appearance + Language side by side on larger screens */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Appearance */}
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <span className="flex items-center justify-center w-7 h-7 rounded-apple bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400">
                <PaletteIcon />
              </span>
              <h2 className="text-sm font-semibold text-text-primary dark:text-white">{t('settings.appearance')}</h2>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {themeOptions.map(opt => (
                <ThemeSwatch
                  key={opt.value}
                  value={opt.value}
                  label={opt.label}
                  selected={theme === opt.value}
                  onClick={() => setTheme(opt.value)}
                />
              ))}
            </div>
          </Card>

          {/* Language */}
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <span className="flex items-center justify-center w-7 h-7 rounded-apple bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400">
                <GlobeIcon />
              </span>
              <h2 className="text-sm font-semibold text-text-primary dark:text-white">{t('settings.language')}</h2>
            </div>
            <div className="space-y-2.5">
              {langOptions.map(opt => (
                <LanguageCard
                  key={opt.value}
                  value={opt.value}
                  flag={opt.flag}
                  label={opt.label}
                  selected={language === opt.value}
                  onClick={() => handleLanguage(opt.value)}
                />
              ))}
            </div>
            {language === 'my' && (
              <p className="text-xs text-text-tertiary dark:text-zinc-500 mt-3 leading-relaxed">
                ဘာသာစကား ပြောင်းလဲမှုသည် ဤစက်တွင် သိမ်းဆည်းမည်ဖြစ်ပြီး အင်တာဖေ့စ်အားလုံးကို ပြန်လည်ရွေးချယ်ပေးမည်။
              </p>
            )}
          </Card>
        </div>

        {/* Account */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="flex items-center justify-center w-7 h-7 rounded-apple bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400">
                <UserIcon />
              </span>
              <h2 className="text-sm font-semibold text-text-primary dark:text-white">{t('settings.account')}</h2>
            </div>
            <Button variant="secondary" size="sm">Edit profile</Button>
          </div>

          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-brand-400 to-brand-700 flex items-center justify-center text-white text-sm font-bold select-none shadow-apple shrink-0">
              {user?.email?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-text-primary dark:text-white truncate">{displayName}</p>
              <p className="text-xs text-text-tertiary dark:text-zinc-500 font-mono truncate">{user?.email}</p>
            </div>
            <div className="ml-auto flex flex-col items-end gap-1 shrink-0">
              <Badge variant={roleBadge[user?.role as UserRole ?? 'USER']}>{user?.role}</Badge>
              <span className="text-xs text-text-tertiary dark:text-zinc-500">
                {t('settings.memberSince')}: {user?.createdDate ? new Date(user.createdDate).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—'}
              </span>
            </div>
          </div>

          <div className="divide-y divide-separator dark:divide-zinc-800">
            {accountMeta.map((m) => (
              <div key={m.key} className="flex justify-between items-center py-2.5 gap-4">
                <span className="text-sm text-text-secondary dark:text-zinc-400 shrink-0">{m.key}</span>
                <span className={clsx('text-sm font-medium text-text-primary dark:text-white text-right truncate', m.mono && 'font-mono')}>
                  {m.value ?? '—'}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Multi-factor authentication */}
        <Card className="flex items-start gap-3.5">
          <span className="flex items-center justify-center w-10 h-10 rounded-apple bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 shrink-0">
            <ShieldIcon />
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-text-primary dark:text-white">Two-factor security · Multi-factor Authentication</p>
            <p className="text-xs text-text-secondary dark:text-zinc-400 mt-0.5">
              Add an extra layer of protection to your account with Multi-factor Authentication.
            </p>
          </div>
          <Button variant="secondary" size="sm" className="shrink-0">Enable</Button>
        </Card>

        {/* Danger zone */}
        <Card className="border-red-200 dark:border-red-900/40 bg-red-50/40 dark:bg-red-900/10">
          <div className="flex items-start gap-3.5">
            <span className="flex items-center justify-center w-10 h-10 rounded-apple bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 shrink-0">
              <WarningIcon />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-red-700 dark:text-red-400">Danger zone</p>
              <p className="text-xs text-text-secondary dark:text-zinc-400 mt-0.5">
                Deleting your account is permanent. All your data, settings, and access will be removed and cannot be recovered.
              </p>
            </div>
            <Button variant="danger" size="sm" className="shrink-0" onClick={() => setConfirmOpen(true)}>
              Delete account
            </Button>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => setConfirmOpen(false)}
        title="Delete account"
        message="This action is permanent and cannot be undone. Are you sure you want to delete your account?"
        confirmLabel="Delete account"
      />
    </AppShell>
  )
}
