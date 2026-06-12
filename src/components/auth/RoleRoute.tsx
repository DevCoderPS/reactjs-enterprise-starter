import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth.store'
import { UserRole } from '@/types/auth'

export default function RoleRoute({ roles }: { roles: UserRole[] }) {
  const role = useAuthStore(s => s.user?.role)
  if (!role || !roles.includes(role)) return <Navigate to="/dashboard" replace />
  return <Outlet />
}
