import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { UserLayout } from '@/components/layout/UserLayout'
import { AdminLayout } from '@/components/layout/AdminLayout'

// Public pages
import Landing from '@/pages/Landing'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import ForgotPassword from '@/pages/ForgotPassword'

// User pages
import Dashboard from '@/pages/dashboard/Dashboard'
import ApiKeys from '@/pages/api-keys/ApiKeys'
import Usage from '@/pages/usage/Usage'
import Billing from '@/pages/billing/Billing'
import Pricing from '@/pages/pricing/Pricing'
import Playground from '@/pages/playground/Playground'
import Settings from '@/pages/settings/Settings'
import Docs from '@/pages/docs/Docs'
import Referral from '@/pages/referral/Referral'

// Admin pages
import AdminLogin from '@/pages/admin/AdminLogin'
import AdminDashboard from '@/pages/admin/AdminDashboard'
import AdminUsers from '@/pages/admin/AdminUsers'
import AdminApiKeys from '@/pages/admin/AdminApiKeys'
import AdminModels from '@/pages/admin/AdminModels'
import AdminProviders from '@/pages/admin/AdminProviders'
import AdminOrders from '@/pages/admin/AdminOrders'
import AdminRisk from '@/pages/admin/AdminRisk'
import AdminSettings from '@/pages/admin/AdminSettings'
import NotFound from '@/pages/NotFound'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <>{children}</>
}

function AdminProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />
  if (user?.role !== 'ADMIN') return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* User Portal */}
      <Route path="/" element={<ProtectedRoute><UserLayout /></ProtectedRoute>}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="api-keys" element={<ApiKeys />} />
        <Route path="usage" element={<Usage />} />
        <Route path="billing" element={<Billing />} />
        <Route path="pricing" element={<Pricing />} />
        <Route path="playground" element={<Playground />} />
        <Route path="settings" element={<Settings />} />
        <Route path="docs" element={<Docs />} />
        <Route path="referral" element={<Referral />} />
      </Route>

      {/* Admin Login */}
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* Admin Portal */}
      <Route path="/admin" element={<AdminProtectedRoute><AdminLayout /></AdminProtectedRoute>}>
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="api-keys" element={<AdminApiKeys />} />
        <Route path="models" element={<AdminModels />} />
        <Route path="providers" element={<AdminProviders />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="risk" element={<AdminRisk />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
