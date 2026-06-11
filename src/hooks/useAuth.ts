import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import { api } from '@/lib/api'
import { useAuthStore } from '@/stores/auth.store'
import { LoginPayload, RegisterPayload, User } from '@/types/auth'
import { AxiosError } from 'axios'

interface ApiResponse<T> { success: boolean; data: T }

export function useAuth() {
  const [loading, setLoading] = useState(false)
  const { setAuth, logout: storeLogout, isAuthenticated, user } = useAuthStore()
  const navigate = useNavigate()
  const { t } = useTranslation()

  const handleError = (err: unknown) => {
    const axErr = err as AxiosError<{ message: string[] }>
    const messages = axErr.response?.data?.message
    const msg = Array.isArray(messages) ? messages[0] : t('errors.serverError')
    toast.error(msg)
  }

  const login = async (payload: LoginPayload) => {
    setLoading(true)
    try {
      const { data } = await api.post<ApiResponse<{ user: User; accessToken: string; refreshToken: string }>>('/auth/login', payload)
      setAuth(data.data.user, data.data.accessToken, data.data.refreshToken)
      navigate('/dashboard')
    } catch (err) {
      handleError(err)
    } finally {
      setLoading(false)
    }
  }

  const register = async (payload: RegisterPayload) => {
    setLoading(true)
    try {
      const { data } = await api.post<ApiResponse<{ user: User; accessToken: string; refreshToken: string }>>('/auth/register', payload)
      setAuth(data.data.user, data.data.accessToken, data.data.refreshToken)
      navigate('/dashboard')
    } catch (err) {
      handleError(err)
    } finally {
      setLoading(false)
    }
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } catch { /* ignore */ } finally {
      storeLogout()
      navigate('/login')
    }
  }

  return { login, register, logout, loading, isAuthenticated, user }
}
