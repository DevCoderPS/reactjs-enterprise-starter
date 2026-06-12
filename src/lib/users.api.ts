import { api } from './api'
import { PaginatedUsers, UpdateUserPayload, CreateUserPayload, ListUsersParams } from '@/types/users'
import { User } from '@/types/auth'

interface R<T> { success: boolean; data: T }

const toFormData = (payload: Record<string, unknown>, avatar?: File) => {
  const fd = new FormData()
  Object.entries(payload).forEach(([k, v]) => {
    if (v !== undefined && v !== null) fd.append(k, String(v))
  })
  if (avatar) fd.append('avatar', avatar)
  return fd
}

export const usersApi = {
  list: (params: ListUsersParams = {}) =>
    api.get<R<PaginatedUsers>>('/users', { params }).then(r => r.data.data),

  get: (id: string) =>
    api.get<R<User>>(`/users/${id}`).then(r => r.data.data),

  create: (payload: CreateUserPayload, avatar?: File) =>
    api.post<R<User>>('/users', toFormData(payload as Record<string,unknown>, avatar), {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data.data),

  update: (id: string, payload: UpdateUserPayload, avatar?: File) =>
    api.patch<R<User>>(`/users/${id}`, toFormData(payload as Record<string,unknown>, avatar), {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data.data),

  remove: (id: string) =>
    api.delete<R<{ message: string }>>(`/users/${id}`).then(r => r.data.data),
}
