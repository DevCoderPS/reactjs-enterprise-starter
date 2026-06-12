import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { usersApi } from '@/lib/users.api'
import { User } from '@/types/auth'
import { PaginatedUsers, UpdateUserPayload, CreateUserPayload, ListUsersParams } from '@/types/users'

export function useUsers(initialLimit = 15) {
  const [data, setData]       = useState<PaginatedUsers | null>(null)
  const [loading, setLoading] = useState(false)
  const [page, setPage]       = useState(1)
  const [limit, setLimit]     = useState(initialLimit)
  const [filters, setFilters] = useState<ListUsersParams>({})

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      const result = await usersApi.list({ page, limit, ...filters })
      setData(result)
    } catch { toast.error('Failed to load users') }
    finally  { setLoading(false) }
  }, [page, limit, filters])

  useEffect(() => { void fetch() }, [fetch])

  const applyFilters = (f: ListUsersParams) => { setFilters(f); setPage(1) }
  const changeLimit = (l: number) => { setLimit(l); setPage(1) }

  const create = async (payload: CreateUserPayload, avatar?: File): Promise<User | null> => {
    try {
      const user = await usersApi.create(payload, avatar)
      toast.success('User created'); void fetch(); return user
    } catch (err: unknown) {
      toast.error((err as {response?:{data?:{message?:string[]}}})?.response?.data?.message?.[0] ?? 'Failed to create user')
      return null
    }
  }

  const update = async (id: string, payload: UpdateUserPayload, avatar?: File): Promise<boolean> => {
    try {
      const updated = await usersApi.update(id, payload, avatar)
      toast.success('User updated')
      setData(prev => prev ? { ...prev, data: prev.data.map(u => u.id === id ? updated : u) } : prev)
      return true
    } catch (err: unknown) {
      toast.error((err as {response?:{data?:{message?:string[]}}})?.response?.data?.message?.[0] ?? 'Failed to update')
      return false
    }
  }

  const remove = async (id: string) => {
    try { await usersApi.remove(id); toast.success('User deleted'); void fetch() }
    catch { toast.error('Failed to delete user') }
  }

  return { data, loading, page, setPage, limit, changeLimit, filters, applyFilters, create, update, remove, refetch: fetch }
}
