import axios, { AxiosInstance, AxiosError } from 'axios'
import { useAuthStore } from '@/stores/auth.store'

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000'

export const api: AxiosInstance = axios.create({
  baseURL: `${BASE_URL}/api/v1`,
  headers: { 'Content-Type': 'application/json' },
})

// Attach access token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) config.headers['Authorization'] = `Bearer ${token}`
  return config
})

// Auto-refresh on 401
let isRefreshing = false
let queue: Array<(token: string) => void> = []

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as typeof error.config & { _retry?: boolean }

    if (error.response?.status === 401 && !original?._retry) {
      if (isRefreshing) {
        return new Promise((resolve) => {
          queue.push((token) => {
            if (original) original.headers['Authorization'] = `Bearer ${token}`
            resolve(api(original!))
          })
        })
      }

      original._retry = true
      isRefreshing = true

      try {
        const { refreshToken, setTokens, logout } = useAuthStore.getState()
        if (!refreshToken) { logout(); return Promise.reject(error) }

        const { data } = await axios.post(`${BASE_URL}/api/v1/auth/refresh`, { refreshToken })
        const newAccess: string = data.data.accessToken
        const newRefresh: string = data.data.refreshToken
        setTokens(newAccess, newRefresh)

        queue.forEach((cb) => cb(newAccess))
        queue = []

        if (original) original.headers['Authorization'] = `Bearer ${newAccess}`
        return api(original!)
      } catch {
        useAuthStore.getState().logout()
        return Promise.reject(error)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  },
)
