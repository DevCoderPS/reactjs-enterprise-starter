import { useTranslation } from 'react-i18next'
import { useSettingsStore } from '@/stores/settings.store'
import { useAuthStore } from '@/stores/auth.store'
import { AppShell } from '@/components/layout/AppShell'
import { Card } from '@/components/ui/Card'
import { ToggleGroup } from '@/components/ui/ToggleGroup'
import { useTheme } from '@/hooks/useTheme'
import { Theme, Language } from '@/types/theme'
import i18n from '@/i18n'

export default function SettingsPage() {
  const { t } = useTranslation()
  const { theme, setTheme } = useTheme()
  const { language, setLanguage } = useSettingsStore()
  const user = useAuthStore((s) => s.user)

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

  const langOptions: { value: Language; label: string }[] = [
    { value: 'en', label: 'English' },
    { value: 'my', label: 'မြန်မာ'   },
  ]

  const accountMeta = [
    { key: t('settings.emailLabel'),  value: user?.email  },
    { key: t('settings.roleLabel'),   value: user?.role   },
    { key: t('settings.memberSince'), value: user?.createdDate ? new Date(user.createdDate).toLocaleDateString() : '—' },
  ]

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-up">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary dark:text-white">{t('settings.title')}</h1>
          <p className="text-sm text-text-secondary dark:text-zinc-400 mt-0.5">{t('settings.subtitle')}</p>
        </div>

        {/* Appearance */}
        <Card>
          <h2 className="text-sm font-semibold text-text-primary dark:text-white mb-5">{t('settings.appearance')}</h2>
          <div className="space-y-5">
            <ToggleGroup<Theme>
              label={undefined}
              options={themeOptions}
              value={theme}
              onChange={setTheme}
            />
          </div>
        </Card>

        {/* Language */}
        <Card>
          <h2 className="text-sm font-semibold text-text-primary dark:text-white mb-5">{t('settings.language')}</h2>
          <ToggleGroup<Language>
            label={undefined}
            options={langOptions}
            value={language}
            onChange={handleLanguage}
          />
        </Card>

        {/* Account info */}
        <Card>
          <h2 className="text-sm font-semibold text-text-primary dark:text-white mb-1">{t('settings.account')}</h2>
          <div className="divide-y divide-separator dark:divide-zinc-800">
            {accountMeta.map((m) => (
              <div key={m.key} className="flex justify-between items-center py-3">
                <span className="text-sm text-text-secondary dark:text-zinc-400">{m.key}</span>
                <span className="text-sm font-medium text-text-primary dark:text-white">{m.value ?? '—'}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  )
}
