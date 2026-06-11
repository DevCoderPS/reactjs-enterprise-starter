import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { GuestRoute } from '@/components/auth/GuestRoute'
import LoginPage    from '@/pages/LoginPage'
import RegisterPage from '@/pages/RegisterPage'
import DashboardPage from '@/pages/DashboardPage'
import SettingsPage  from '@/pages/SettingsPage'
import NotFoundPage  from '@/pages/NotFoundPage'
import { useTheme } from '@/hooks/useTheme'

function ThemeInit() {
  useTheme() // apply theme class to <html> on mount
  return null
}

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

        {/* Guest-only */}
        <Route element={<GuestRoute />}>
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Protected */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/settings"  element={<SettingsPage  />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}
