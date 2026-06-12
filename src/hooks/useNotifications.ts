import { useState, useEffect, useCallback } from 'react'
import { notificationsApi } from '@/lib/notifications.api'
import { Notification } from '@/types/users'

export function useNotifications() {
  const [items, setItems]     = useState<Notification[]>([])
  const [loading, setLoading] = useState(false)

  const fetch = useCallback(async () => {
    setLoading(true)
    try { setItems(await notificationsApi.list()) }
    catch { /* silent */ }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { void fetch() }, [fetch])

  const markRead = async (id: string) => {
    await notificationsApi.markRead(id)
    setItems(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
  }

  const markAllRead = async () => {
    await notificationsApi.markAllRead()
    setItems(prev => prev.map(n => ({ ...n, isRead: true })))
  }

  const unreadCount = items.filter(n => !n.isRead).length

  return { items, loading, unreadCount, markRead, markAllRead, refetch: fetch }
}
