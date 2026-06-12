import { useEffect } from 'react'
import { User, UserRole } from '@/types/auth'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { clsx } from 'clsx'

const roleBadge: Record<UserRole, 'purple' | 'blue' | 'zinc'> = {
  SUPER_ADMIN: 'purple',
  ADMIN:       'blue',
  USER:        'zinc',
}

interface Props {
  user: User | null
  onClose: () => void
  onEdit: (u: User) => void
  onDelete: (u: User) => void
  isSuperAdmin: boolean
  currentUserId: string
}

export function UserDetailDrawer({ user, onClose, onEdit, onDelete, isSuperAdmin, currentUserId }: Props) {
  const open = !!user

  // Close on Escape
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, onClose])

  const canDelete = user
    && isSuperAdmin
    && user.id !== currentUserId
    && user.role !== 'SUPER_ADMIN'

  return (
    <>
      {/* Backdrop */}
      <div
        className={clsx(
          'fixed inset-0 z-40 bg-black/30 dark:bg-black/50 backdrop-blur-sm transition-opacity duration-300',
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
        )}
        onClick={onClose}
      />

      {/* Drawer panel — slides in from the right */}
      <aside
        className={clsx(
          'fixed top-0 right-0 h-full w-full sm:w-[380px] z-50 flex flex-col',
          'bg-white dark:bg-zinc-900 border-l border-separator dark:border-zinc-800 shadow-apple-lg',
          'transition-transform duration-300 ease-apple',
          open ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-separator dark:border-zinc-800 shrink-0">
          <h2 className="text-base font-semibold text-text-primary dark:text-white">User Details</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-apple text-text-tertiary hover:text-text-primary dark:text-zinc-500 dark:hover:text-white hover:bg-surface-grouped dark:hover:bg-zinc-800 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        {user && (
          <>
            {/* Body */}
            <div className="flex-1 overflow-y-auto">
              {/* Avatar + email hero */}
              <div className="px-5 py-6 flex flex-col items-center gap-3 border-b border-separator dark:border-zinc-800">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-400 to-brand-700 flex items-center justify-center text-white text-2xl font-semibold select-none shadow-apple">
                  {user.email[0].toUpperCase()}
                </div>
                <div className="text-center">
                  <p className="text-base font-semibold text-text-primary dark:text-white break-all">{user.email}</p>
                  <div className="mt-1.5 flex items-center justify-center gap-2 flex-wrap">
                    <Badge variant={roleBadge[user.role]}>{user.role}</Badge>
                    <Badge variant={user.isActive ? 'green' : 'red'}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Meta rows */}
              <div className="px-5 py-4 space-y-0 divide-y divide-separator dark:divide-zinc-800">
                {[
                  { label: 'User ID',      value: user.id,        mono: true  },
                  { label: 'Email',        value: user.email,     mono: false },
                  { label: 'Role',         value: user.role,      mono: false },
                  { label: 'Status',       value: user.isActive ? 'Active' : 'Inactive', mono: false },
                  { label: 'Member since', value: new Date(user.createdDate).toLocaleString('en-GB', {
                      day: 'numeric', month: 'long', year: 'numeric',
                      hour: '2-digit', minute: '2-digit',
                    }), mono: false },
                  { label: 'Last updated', value: new Date(user.updatedDate).toLocaleString('en-GB', {
                      day: 'numeric', month: 'long', year: 'numeric',
                      hour: '2-digit', minute: '2-digit',
                    }), mono: false },
                ].map(row => (
                  <div key={row.label} className="flex justify-between items-start gap-4 py-3">
                    <span className="text-sm text-text-secondary dark:text-zinc-400 shrink-0">{row.label}</span>
                    <span className={clsx(
                      'text-sm text-text-primary dark:text-white text-right break-all',
                      row.mono && 'font-mono text-xs',
                    )}>
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer actions */}
            <div className="px-5 py-4 border-t border-separator dark:border-zinc-800 flex gap-3 shrink-0">
              <Button
                variant="secondary"
                size="sm"
                fullWidth
                onClick={() => onEdit(user)}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/>
                </svg>
                Edit
              </Button>
              {canDelete && (
                <Button
                  variant="danger"
                  size="sm"
                  fullWidth
                  onClick={() => onDelete(user)}
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                  </svg>
                  Delete
                </Button>
              )}
            </div>
          </>
        )}
      </aside>
    </>
  )
}
