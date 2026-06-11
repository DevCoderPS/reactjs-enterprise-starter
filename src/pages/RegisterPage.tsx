import { useState, FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { UserRole } from '@/types/auth'

export default function RegisterPage() {
  const { t } = useTranslation()
  const { register, loading } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<UserRole>('USER')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})

  const PASSWORD_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,72}$/

  const validate = () => {
    const e: typeof errors = {}
    if (!email) e.email = t('errors.required')
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = t('errors.invalidEmail')
    if (!password) e.password = t('errors.required')
    else if (!PASSWORD_RE.test(password)) e.password = t('errors.passwordWeak')
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (ev: FormEvent) => {
    ev.preventDefault()
    if (!validate()) return
    register({ email, password, role })
  }

  const roleOptions = [
    { value: 'USER',        label: 'User' },
    { value: 'ADMIN',       label: 'Admin' },
    { value: 'SUPER_ADMIN', label: 'Super Admin' },
  ]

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
          <h1 className="text-2xl font-semibold text-text-primary dark:text-white mb-1">{t('auth.createAccount')}</h1>
          <p className="text-sm text-text-secondary dark:text-zinc-400 mb-6">{t('auth.registerSubtitle')}</p>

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
              hint="8-72 chars · uppercase · lowercase · number · @$!%*?&"
              autoComplete="new-password"
            />
            <Select
              label={`${t('auth.role')} ${t('auth.optional')}`}
              options={roleOptions}
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
            />
            <Button type="submit" fullWidth loading={loading} size="lg">
              {t('auth.register')}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-text-secondary dark:text-zinc-400">
            {t('auth.hasAccount')}{' '}
            <Link to="/login" className="text-brand-600 hover:text-brand-700 font-medium transition-colors">
              {t('auth.signInLink')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
