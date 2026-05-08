import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { useAppStore } from '@/stores/appStore'
import {
  LayoutDashboard, Users, Key, Cpu, Server, ShoppingCart,
  ShieldAlert, Settings, LogOut, Zap, ChevronLeft, Menu, X
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: '仪表盘' },
  { to: '/admin/users', icon: Users, label: '用户管理' },
  { to: '/admin/api-keys', icon: Key, label: 'API 密钥' },
  { to: '/admin/models', icon: Cpu, label: '模型管理' },
  { to: '/admin/providers', icon: Server, label: '提供商' },
  { to: '/admin/orders', icon: ShoppingCart, label: '订单管理' },
  { to: '/admin/risk', icon: ShieldAlert, label: '风险监控' },
  { to: '/admin/settings', icon: Settings, label: '系统设置' },
]

export function AdminLayout() {
  const { user, logout } = useAuthStore()
  const { sidebarOpen, toggleSidebar } = useAppStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/admin/login')
  }

  const closeMobileSidebar = () => {
    if (window.innerWidth < 1024 && sidebarOpen) {
      toggleSidebar()
    }
  }

  const sidebarContent = (
    <>
      <div className="flex items-center gap-3 px-4 h-16 border-b border-[var(--color-border)]">
        <div className="w-8 h-8 rounded-lg bg-red-500/80 flex items-center justify-center flex-shrink-0">
          <Zap size={18} className="text-white" />
        </div>
        {sidebarOpen && <span className="font-bold text-sm">管理后台</span>}
        <button onClick={toggleSidebar} className="lg:hidden ml-auto p-1.5 rounded-lg hover:bg-[var(--color-bg-card)] text-[var(--color-text-muted)] cursor-pointer">
          <X size={18} />
        </button>
      </div>
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={closeMobileSidebar}
            className={({ isActive }) => cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
              isActive
                ? 'bg-indigo-500/10 text-indigo-400 font-medium'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-card)]'
            )}
          >
            <Icon size={20} />
            {sidebarOpen && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-[var(--color-border)] p-3">
        <div className={cn('flex items-center', sidebarOpen ? 'justify-between' : 'justify-center')}>
          {sidebarOpen && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.email}</p>
              <p className="text-xs text-[var(--color-text-muted)]">管理员</p>
            </div>
          )}
          <button onClick={handleLogout} className="p-2 rounded-lg hover:bg-[var(--color-bg-card)] text-[var(--color-text-muted)] hover:text-red-400 transition-colors cursor-pointer" title="退出登录">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </>
  )

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div onClick={toggleSidebar} className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm lg:hidden" />
      )}

      {/* Sidebar - mobile overlay */}
      <aside className={cn(
        'fixed inset-y-0 left-0 z-40 flex flex-col bg-[var(--color-bg-sidebar)] border-r border-[var(--color-border)] transition-transform duration-300 lg:relative lg:translate-x-0',
        sidebarOpen ? 'w-60 translate-x-0' : 'w-60 -translate-x-full lg:w-16 lg:translate-x-0'
      )}>
        {sidebarContent}
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center gap-4 h-16 px-4 md:px-6 border-b border-[var(--color-border)] bg-[var(--color-bg-primary)]">
          <button onClick={toggleSidebar} className="p-2 rounded-lg hover:bg-[var(--color-bg-card)] transition-colors cursor-pointer">
            {sidebarOpen ? <ChevronLeft size={18} /> : <Menu size={18} />}
          </button>
          <div className="flex-1" />
        </header>
        <main className="flex-1 overflow-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
