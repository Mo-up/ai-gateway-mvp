import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { useAppStore } from '@/stores/appStore'
import {
  LayoutDashboard, Key, BarChart3, CreditCard, DollarSign,
  Play, Settings, BookOpen, Gift, LogOut, Zap, ChevronLeft, Menu, X, Shield
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: '仪表盘' },
  { to: '/api-keys', icon: Key, label: 'API 密钥' },
  { to: '/usage', icon: BarChart3, label: '用量统计' },
  { to: '/billing', icon: CreditCard, label: '账单' },
  { to: '/pricing', icon: DollarSign, label: '定价' },
  { to: '/playground', icon: Play, label: '调试台' },
  { to: '/docs', icon: BookOpen, label: '文档' },
  { to: '/referral', icon: Gift, label: '推荐' },
  { to: '/settings', icon: Settings, label: '设置' },
]

export function UserLayout() {
  const { user, logout } = useAuthStore()
  const { sidebarOpen, toggleSidebar } = useAppStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const closeMobileSidebar = () => {
    if (window.innerWidth < 1024 && sidebarOpen) {
      toggleSidebar()
    }
  }

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-[var(--color-border)]">
        <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center flex-shrink-0">
          <Zap size={18} className="text-white" />
        </div>
        {sidebarOpen && <span className="font-bold text-sm">AI 网关</span>}
        {/* Close button - mobile only */}
        <button onClick={toggleSidebar} className="lg:hidden ml-auto p-1.5 rounded-lg hover:bg-[var(--color-bg-card)] text-[var(--color-text-muted)] cursor-pointer">
          <X size={18} />
        </button>
      </div>

      {/* Nav */}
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
        {user?.role === 'ADMIN' && (
          <NavLink
            to="/admin/dashboard"
            onClick={closeMobileSidebar}
            className={({ isActive }) => cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
              isActive
                ? 'bg-red-500/10 text-red-400 font-medium'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-card)]'
            )}
          >
            <Shield size={20} />
            {sidebarOpen && <span>管理后台</span>}
          </NavLink>
        )}
      </nav>

      {/* User */}
      <div className="border-t border-[var(--color-border)] p-3">
        <div className={cn('flex items-center', sidebarOpen ? 'justify-between' : 'justify-center')}>
          {sidebarOpen && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.email}</p>
              <p className="text-xs text-[var(--color-text-muted)]">{user?.role}</p>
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

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="flex items-center gap-4 h-16 px-4 md:px-6 border-b border-[var(--color-border)] bg-[var(--color-bg-primary)]">
          <button onClick={toggleSidebar} className="p-2 rounded-lg hover:bg-[var(--color-bg-card)] transition-colors cursor-pointer">
            {sidebarOpen ? <ChevronLeft size={18} /> : <Menu size={18} />}
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="hidden sm:inline">API 状态：运行中</span>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>

    </div>
  )
}
