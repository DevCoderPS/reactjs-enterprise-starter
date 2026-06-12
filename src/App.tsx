import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { GuestRoute } from '@/components/auth/GuestRoute'
import RoleRoute from '@/components/auth/RoleRoute'
import LoginPage     from '@/pages/LoginPage'
import RegisterPage  from '@/pages/RegisterPage'
import DashboardPage from '@/pages/DashboardPage'
import UsersPage     from '@/pages/UsersPage'
import SettingsPage  from '@/pages/SettingsPage'
import NotFoundPage  from '@/pages/NotFoundPage'
import { useTheme } from '@/hooks/useTheme'

function ThemeInit() { useTheme(); return null }

export default function App() {
  return (
    <>
      <ThemeInit />
      <Toaster
        position="top-center"
        toastOptions={{
          className: '!rounded-apple !shadow-apple-md !text-sm !font-medium',
          style: { maxWidth: 360 },
          success: { duration: 3000 },
          error:   { duration: 5000 },
        }}
      />
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route element={<GuestRoute />}>
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/settings"  element={<SettingsPage />} />

          {/* Admin-only */}
          <Route element={<RoleRoute roles={['ADMIN', 'SUPER_ADMIN']} />}>
            <Route path="/users" element={<UsersPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}
