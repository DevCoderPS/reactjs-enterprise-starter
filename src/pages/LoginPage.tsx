import { useState, FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export default function LoginPage() {
  const { t } = useTranslation()
  const { login, loading } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})

  const validate = () => {
    const e: typeof errors = {}
    if (!email) e.email = t('errors.required')
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = t('errors.invalidEmail')
    if (!password) e.password = t('errors.required')
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (ev: FormEvent) => {
    ev.preventDefault()
    if (!validate()) return
    login({ email, password })
  }

  return (
    <div className="min-h-screen bg-surface-grouped dark:bg-zinc-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm animate-fade-up">
        {/* Logo mark */}
        <div className="flex justify-center mb-8">
          <div className="w-14 h-14 rounded-apple-xl bg-brand-600 flex items-center justify-center shadow-apple-md">
            <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-apple-xl border border-separator dark:border-zinc-800 shadow-apple-md p-8">
          <h1 className="text-2xl font-semibold text-text-primary dark:text-white mb-1">{t('auth.welcomeBack')}</h1>
          <p className="text-sm text-text-secondary dark:text-zinc-400 mb-6">{t('auth.signInSubtitle')}</p>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Input
              label={t('auth.email')}
              type="email"
              placeholder={t('auth.emailPlaceholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              autoComplete="email"
              autoFocus
            />
            <Input
              label={t('auth.password')}
              type="password"
              placeholder={t('auth.passwordPlaceholder')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              autoComplete="current-password"
            />
            <Button type="submit" fullWidth loading={loading} size="lg">
              {t('auth.signIn')}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-text-secondary dark:text-zinc-400">
            {t('auth.noAccount')}{' '}
            <Link to="/register" className="text-brand-600 hover:text-brand-700 font-medium transition-colors">
              {t('auth.signUp')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
