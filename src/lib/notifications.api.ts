import { api } from './api'
import { Notification } from '@/types/users'

interface R<T> { success: boolean; data: T }

export const notificationsApi = {
  list:       () => api.get<R<Notification[]>>('/notifications').then(r => r.data.data),
  markRead:   (id: string) => api.patch(`/notifications/${id}/read`),
  markAllRead:() => api.patch('/notifications/read-all'),
}
