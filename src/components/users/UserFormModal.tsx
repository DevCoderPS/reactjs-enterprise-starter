import { useState, useEffect, useRef, FormEvent } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { ToggleGroup } from '@/components/ui/ToggleGroup'
import { User, UserRole } from '@/types/auth'
import { CreateUserPayload, UpdateUserPayload } from '@/types/users'
import { clsx } from 'clsx'

const PASSWORD_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,72}$/
const roleOptions = [
  { value: 'USER', label: 'User' }, { value: 'ADMIN', label: 'Admin' }, { value: 'SUPER_ADMIN', label: 'Super Admin' },
]
const statusOptions = [{ value: 'true', label: 'Active' }, { value: 'false', label: 'Inactive' }]

interface Props {
  open: boolean; onClose: () => void
  onSubmit: (payload: CreateUserPayload | UpdateUserPayload, avatar?: File) => Promise<boolean | User | null>
  user?: User | null; isSuperAdmin: boolean; saving: boolean
}
interface Errors { email?: string; password?: string; confirmPassword?: string }

function PasswordStrength({ password }: { password: string }) {
  const checks = [password.length >= 8, /[A-Z]/.test(password), /[a-z]/.test(password), /\d/.test(password), /[@$!%*?&]/.test(password)]
  const score = checks.filter(Boolean).length
  const colours = ['bg-red-500','bg-orange-400','bg-yellow-400','bg-lime-500','bg-green-500']
  const labels  = ['Very weak','Weak','Fair','Good','Strong']
  return (
    <div className="space-y-1.5">
      <div className="flex gap-1">
        {Array.from({length:5}).map((_,i) => (
          <div key={i} className={clsx('h-1 flex-1 rounded-full transition-all duration-300', i < score ? colours[score-1] : 'bg-surface-inset dark:bg-zinc-700')} />
        ))}
      </div>
      <p className="text-xs text-text-tertiary dark:text-zinc-500">{labels[score-1] ?? 'Enter a password'}</p>
    </div>
  )
}

function AvatarUpload({ current, onChange }: { current?: File | null; onChange: (f: File | null) => void }) {
  const ref = useRef<HTMLInputElement>(null)
  const preview = current ? URL.createObjectURL(current) : null

  return (
    <div>
      <p className="text-sm font-medium text-text-secondary dark:text-zinc-400 mb-2">Profile Photo</p>
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-full overflow-hidden bg-surface-grouped dark:bg-zinc-800 border border-separator dark:border-zinc-700 flex items-center justify-center shrink-0">
          {preview ? (
            <img src={preview} alt="preview" className="w-full h-full object-cover" />
          ) : (
            <svg className="w-6 h-6 text-text-tertiary dark:text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
            </svg>
          )}
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => ref.current?.click()}>
            {preview ? 'Change' : 'Upload'}
          </Button>
          {preview && (
            <Button type="button" variant="ghost" size="sm" onClick={() => { onChange(null); if(ref.current) ref.current.value = '' }}>
              Remove
            </Button>
          )}
        </div>
        <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
          onChange={e => onChange(e.target.files?.[0] ?? null)} />
      </div>
      <p className="text-xs text-text-tertiary dark:text-zinc-500 mt-1.5">JPEG, PNG or WebP · max 5 MB</p>
    </div>
  )
}

export function UserFormModal({ open, onClose, onSubmit, user, isSuperAdmin, saving }: Props) {
  const isEdit = !!user
  const [tab, setTab] = useState<'account'|'profile'>('account')

  // account
  const [email,           setEmail]           = useState('')
  const [password,        setPassword]        = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role,            setRole]            = useState<UserRole>('USER')
  const [isActive,        setIsActive]        = useState(true)
  const [showPw,          setShowPw]          = useState(false)
  // profile
  const [firstName,  setFirstName]  = useState('')
  const [lastName,   setLastName]   = useState('')
  const [phone,      setPhone]      = useState('')
  const [jobTitle,   setJobTitle]   = useState('')
  const [department, setDepartment] = useState('')
  const [avatar,     setAvatar]     = useState<File | null>(null)

  const [errors, setErrors] = useState<Errors>({})

  useEffect(() => {
    if (!open) return
    setTab('account')
    setEmail(user?.email ?? '')
    setPassword(''); setConfirmPassword('')
    setRole(user?.role ?? 'USER')
    setIsActive(user?.isActive ?? true)
    setFirstName(user?.firstName ?? '')
    setLastName(user?.lastName ?? '')
    setPhone(user?.phone ?? '')
    setJobTitle(user?.jobTitle ?? '')
    setDepartment(user?.department ?? '')
    setAvatar(null); setShowPw(false); setErrors({})
  }, [open, user])

  const validate = () => {
    const e: Errors = {}
    if (!isEdit) {
      if (!email) e.email = 'Required'
      else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email'
      if (!password) e.password = 'Required'
      else if (!PASSWORD_RE.test(password)) e.password = 'Min 8 · A-Z · a-z · 0-9 · @$!%*?&'
      if (password !== confirmPassword) e.confirmPassword = 'Passwords do not match'
    } else {
      if (password && !PASSWORD_RE.test(password)) e.password = 'Min 8 · A-Z · a-z · 0-9 · @$!%*?&'
      if (password && password !== confirmPassword) e.confirmPassword = 'Passwords do not match'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (ev: FormEvent) => {
    ev.preventDefault()
    if (!validate()) { setTab('account'); return }

    const profileFields = { firstName: firstName || undefined, lastName: lastName || undefined, phone: phone || undefined, jobTitle: jobTitle || undefined, department: department || undefined }

    let payload: CreateUserPayload | UpdateUserPayload
    if (!isEdit) {
      payload = { email, password, role, ...profileFields }
    } else {
      payload = { ...profileFields } as UpdateUserPayload
      if (isSuperAdmin && role !== user?.role) (payload as UpdateUserPayload).role = role
      if (isActive !== user?.isActive) (payload as UpdateUserPayload).isActive = isActive
      if (password) (payload as UpdateUserPayload).password = password
    }

    const result = await onSubmit(payload, avatar ?? undefined)
    if (result) onClose()
  }

  const tabs = [{ id: 'account', label: 'Account' }, { id: 'profile', label: 'Profile' }] as const

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? `Edit — ${user?.email}` : 'Create New User'}>
      {/* Tab switcher */}
      <div className="flex gap-0.5 bg-surface-grouped dark:bg-zinc-800 rounded-apple p-1 mb-5">
        {tabs.map(t => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)}
            className={clsx(
              'flex-1 py-1.5 text-sm font-medium rounded-[8px] transition-all duration-150',
              tab === t.id ? 'bg-white dark:bg-zinc-700 text-text-primary dark:text-white shadow-sm' : 'text-text-secondary dark:text-zinc-400 hover:text-text-primary dark:hover:text-white',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <form onSubmit={e => { void handleSubmit(e) }} noValidate>
        {/* Account tab */}
        <div className={clsx('space-y-4', tab !== 'account' && 'hidden')}>
          {!isEdit ? (
            <Input label="Email" type="email" placeholder="user@example.com" value={email} onChange={e => setEmail(e.target.value)} error={errors.email} autoFocus />
          ) : (
            <div>
              <p className="text-xs font-medium text-text-secondary dark:text-zinc-400 mb-1">Email</p>
              <div className="h-11 flex items-center px-3.5 rounded-apple border border-separator dark:border-zinc-700 bg-surface-grouped dark:bg-zinc-800/60">
                <span className="text-sm text-text-primary dark:text-white truncate">{user?.email}</span>
              </div>
            </div>
          )}

          {isSuperAdmin && (
            <Select label="Role" options={roleOptions} value={role} onChange={e => setRole(e.target.value as UserRole)} />
          )}

          {isEdit && (
            <div>
              <p className="text-sm font-medium text-text-secondary dark:text-zinc-400 mb-2">Status</p>
              <ToggleGroup options={statusOptions} value={String(isActive)} onChange={v => setIsActive(v === 'true')} />
            </div>
          )}

          <div className="relative">
            <Input label={isEdit ? 'New Password (optional)' : 'Password'} type={showPw ? 'text' : 'password'} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} error={errors.password} autoComplete="new-password" hint={!isEdit ? 'Min 8 · A-Z · a-z · 0-9 · @$!%*?&' : undefined} />
            <button type="button" tabIndex={-1} onClick={() => setShowPw(v => !v)}
              className="absolute right-3 top-8 text-text-tertiary hover:text-text-secondary dark:text-zinc-500 dark:hover:text-zinc-300 transition-colors">
              {showPw ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/></svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
              )}
            </button>
          </div>
          {password && <><Input label="Confirm Password" type={showPw ? 'text' : 'password'} placeholder="••••••••" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} error={errors.confirmPassword} autoComplete="new-password" /><PasswordStrength password={password} /></>}
        </div>

        {/* Profile tab */}
        <div className={clsx('space-y-4', tab !== 'profile' && 'hidden')}>
          <AvatarUpload current={avatar} onChange={setAvatar} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="First Name" value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="John" />
            <Input label="Last Name"  value={lastName}  onChange={e => setLastName(e.target.value)}  placeholder="Doe"  />
          </div>
          <Input label="Phone"      value={phone}      onChange={e => setPhone(e.target.value)}      placeholder="+959…" />
          <Input label="Job Title"  value={jobTitle}   onChange={e => setJobTitle(e.target.value)}   placeholder="Software Engineer" />
          <Input label="Department" value={department} onChange={e => setDepartment(e.target.value)} placeholder="Engineering" />
        </div>

        <div className="flex gap-3 justify-end mt-6 pt-5 border-t border-separator dark:border-zinc-800">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="submit" size="sm" loading={saving}>{isEdit ? 'Save Changes' : 'Create User'}</Button>
        </div>
      </form>
    </Modal>
  )
}
