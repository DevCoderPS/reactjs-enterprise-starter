import { User, UserRole } from './auth'
export type { User }

export interface PaginatedUsers {
  data: User[]; total: number; page: number; limit: number; totalPages: number
}
export interface CreateUserPayload {
  email: string; password: string; role?: UserRole
  firstName?: string; lastName?: string; phone?: string
  jobTitle?: string; department?: string
}
export interface UpdateUserPayload {
  role?: UserRole; isActive?: boolean; password?: string
  firstName?: string; lastName?: string; phone?: string
  jobTitle?: string; department?: string
}
export interface ListUsersParams {
  page?: number; limit?: number
  email?: string; isActive?: string; joinedFrom?: string; joinedTo?: string
}

export interface Notification {
  id: string; title: string; message: string
  type: 'INFO' | 'WARNING' | 'SUCCESS' | 'ERROR'
  isRead: boolean; createdDate: string
}
