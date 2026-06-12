import { useEffect, useRef } from 'react'
import { clsx } from 'clsx'
import { Notification } from '@/types/users'

const typeIcon: Record<Notification['type'], { icon: string; colour: string }> = {
  INFO:    { icon: 'ℹ',  colour: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' },
  SUCCESS: { icon: '✓',  colour: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' },
  WARNING: { icon: '⚠',  colour: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-500' },
  ERROR:   { icon: '✕',  colour: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' },
}

interface Props {
  open: boolean
  onClose: () => void
  items: Notification[]
  onMarkRead: (id: string) => void
  onMarkAllRead: () => void
  unreadCount: number
}

export function NotificationPanel({ open, onClose, items, onMarkRead, onMarkAllRead, unreadCount }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  // close on outside click
  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    setTimeout(() => document.addEventListener('mousedown', handler), 0)
    return () => document.removeEventListener('mousedown', handler)
  }, [open, onClose])

  // close on Escape
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, onClose])

  return (
    <div
      ref={ref}
      className={clsx(
        'absolute top-full right-0 mt-2 w-80 sm:w-96 z-50',
        'bg-white dark:bg-zinc-900 rounded-apple-xl border border-separator dark:border-zinc-800 shadow-apple-lg',
        'transition-all duration-200 ease-apple origin-top-right',
        open ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none',
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-separator dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-text-primary dark:text-white">Notifications</span>
          {unreadCount > 0 && (
            <span className="text-xs font-medium bg-brand-600 text-white px-1.5 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={onMarkAllRead}
            className="text-xs text-brand-600 hover:text-brand-700 font-medium transition-colors"
          >
            Mark all read
          </button>
        )}
      </div>

      {/* List */}
      <div className="max-h-[420px] overflow-y-auto divide-y divide-separator dark:divide-zinc-800">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-text-tertiary dark:text-zinc-500">
            <svg className="w-8 h-8 mb-2 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
            </svg>
            <p className="text-sm">All caught up!</p>
          </div>
        ) : (
          items.map(n => {
            const t = typeIcon[n.type]
            return (
              <div
                key={n.id}
                onClick={() => !n.isRead && onMarkRead(n.id)}
                className={clsx(
                  'flex gap-3 px-4 py-3.5 transition-colors',
                  !n.isRead
                    ? 'bg-brand-50/60 dark:bg-brand-900/10 cursor-pointer hover:bg-brand-50 dark:hover:bg-brand-900/20'
                    : 'cursor-default',
                )}
              >
                <div className={clsx('w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5', t.colour)}>
                  {t.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={clsx('text-sm font-medium leading-snug', n.isRead ? 'text-text-secondary dark:text-zinc-400' : 'text-text-primary dark:text-white')}>
                      {n.title}
                    </p>
                    {!n.isRead && (
                      <span className="w-2 h-2 rounded-full bg-brand-500 shrink-0 mt-1.5" />
                    )}
                  </div>
                  <p className="text-xs text-text-tertiary dark:text-zinc-500 mt-0.5 leading-relaxed">{n.message}</p>
                  <p className="text-xs text-text-tertiary dark:text-zinc-600 mt-1">
                    {new Date(n.createdDate).toLocaleString('en-GB', {
                      day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
