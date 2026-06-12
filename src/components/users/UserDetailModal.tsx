import { useEffect } from 'react'
import { User, UserRole } from '@/types/auth'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { clsx } from 'clsx'

const roleBadge: Record<UserRole, 'purple'|'blue'|'zinc'> = {
  SUPER_ADMIN: 'purple', ADMIN: 'blue', USER: 'zinc',
}

interface Props {
  user: User | null; onClose: () => void
  onEdit: (u: User) => void; onDelete: (u: User) => void
  isSuperAdmin: boolean; currentUserId: string
}

export function UserDetailModal({ user, onClose, onEdit, onDelete, isSuperAdmin, currentUserId }: Props) {
  const open = !!user

  useEffect(() => {
    if (!open) return
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, onClose])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  const canDelete = user && isSuperAdmin && user.id !== currentUserId && user.role !== 'SUPER_ADMIN'

  const meta = user ? [
    { label: 'User ID',      value: user.id,       mono: true  },
    { label: 'Email',        value: user.email },
    { label: 'Phone',        value: user.phone      ?? '—' },
    { label: 'Job Title',    value: user.jobTitle   ?? '—' },
    { label: 'Department',   value: user.department ?? '—' },
    { label: 'Last Login',   value: user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString('en-GB', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' }) : '—' },
    { label: 'Member Since', value: new Date(user.createdDate).toLocaleString('en-GB', { day:'numeric', month:'long', year:'numeric', hour:'2-digit', minute:'2-digit' }) },
    { label: 'Last Updated', value: new Date(user.updatedDate).toLocaleString('en-GB', { day:'numeric', month:'long', year:'numeric', hour:'2-digit', minute:'2-digit' }) },
  ] : []

  return (
    <div className={clsx('fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 transition-all duration-300', open ? 'pointer-events-auto' : 'pointer-events-none')}>
      <div className={clsx('absolute inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm transition-opacity duration-300', open ? 'opacity-100' : 'opacity-0')} onClick={onClose} />
      <div className={clsx(
        'relative w-full max-w-sm bg-white dark:bg-zinc-900 rounded-apple-xl border border-separator dark:border-zinc-800 shadow-apple-lg overflow-hidden',
        'transition-all duration-300 ease-apple',
        open ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-95',
      )}>
        {user && (<>
          <button onClick={onClose} className="absolute top-3.5 right-3.5 w-7 h-7 flex items-center justify-center rounded-full bg-surface-grouped dark:bg-zinc-800 text-text-tertiary dark:text-zinc-400 hover:text-text-primary dark:hover:text-white transition-colors z-10">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>

          {/* Hero */}
          <div className="flex flex-col items-center gap-2.5 pt-7 pb-5 px-6 border-b border-separator dark:border-zinc-800">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-400 to-brand-700 flex items-center justify-center text-white text-2xl font-bold select-none shadow-apple-md overflow-hidden">
              {user.email[0].toUpperCase()}
            </div>
            <div className="text-center">
              {(user.firstName || user.lastName) && (
                <p className="text-base font-semibold text-text-primary dark:text-white">
                  {[user.firstName, user.lastName].filter(Boolean).join(' ')}
                </p>
              )}
              <p className={clsx('break-all', user.firstName ? 'text-sm text-text-secondary dark:text-zinc-400' : 'text-base font-semibold text-text-primary dark:text-white')}>
                {user.email}
              </p>
              <div className="mt-1.5 flex items-center justify-center gap-1.5 flex-wrap">
                <Badge variant={roleBadge[user.role]}>{user.role}</Badge>
                <Badge variant={user.isActive ? 'green' : 'red'}>{user.isActive ? 'Active' : 'Inactive'}</Badge>
              </div>
            </div>
          </div>

          {/* Meta */}
          <div className="max-h-60 overflow-y-auto divide-y divide-separator dark:divide-zinc-800 px-6">
            {meta.map(row => (
              <div key={row.label} className="flex justify-between items-start gap-4 py-2.5">
                <span className="text-xs font-medium text-text-tertiary dark:text-zinc-500 shrink-0 pt-0.5">{row.label}</span>
                <span className={clsx('text-xs text-text-primary dark:text-white text-right break-all leading-relaxed', row.mono && 'font-mono')}>
                  {row.value}
                </span>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="flex gap-2.5 px-6 py-4 border-t border-separator dark:border-zinc-800">
            <Button variant="secondary" size="sm" fullWidth onClick={() => onEdit(user)}>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
              Edit
            </Button>
            {canDelete && (
              <Button variant="danger" size="sm" fullWidth onClick={() => onDelete(user)}>
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                Delete
              </Button>
            )}
          </div>
        </>)}
      </div>
    </div>
  )
}
