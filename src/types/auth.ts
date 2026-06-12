export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'USER'

export interface User {
  id: string
  email: string
  role: UserRole
  isActive: boolean
  firstName: string | null
  lastName:  string | null
  phone:     string | null
  jobTitle:  string | null
  department:string | null
  avatarPath:string | null
  lastLoginAt: string | null
  createdDate: string
  updatedDate: string
}

export interface AuthTokens { accessToken: string; refreshToken: string }
export interface LoginPayload { email: string; password: string }
export interface RegisterPayload { email: string; password: string; role?: UserRole }
export interface ApiError { success: false; statusCode: number; message: string[] }
