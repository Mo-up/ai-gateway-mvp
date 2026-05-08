import { useEffect, useState } from 'react'
import { DollarSign, Users, Activity, Zap } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card } from '@/components/ui/Card'
import { useAppStore } from '@/stores/appStore'
import api from '@/lib/axios'
import { formatNumber, formatCost } from '@/lib/utils'
import { mockAdminDashboard } from '@/mock/data'

interface AdminData {
  todayRevenue: number
  totalUsers: number
  totalRequests: number
  totalTokens: number
  topUsers: { email: string; requests: number; cost: number }[]
  topModels: { modelName: string; requests: number; cost: number }[]
  revenueTrend: { date: string; revenue: number }[]
}

export default function AdminDashboard() {
  const [data, setData] = useState<AdminData | null>(null)
  const { addToast } = useAppStore()

  useEffect(() => {
    api.get('/admin/profit')
      .then(r => {
        if (r.data?.code === 0 && r.data.data?.todayRevenue != null) {
          setData(r.data.data)
        } else {
          setData(mockAdminDashboard.data)
          addToast('info', '正在使用模拟数据')
        }
      })
      .catch(() => { setData(mockAdminDashboard.data); addToast('info', '正在使用模拟数据') })
  }, [])

  if (!data) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">管理仪表盘</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  const stats = [
    { label: '今日收入', value: formatCost(data.todayRevenue), icon: DollarSign, color: 'text-green-400', bg: 'bg-green-500/10' },
    { label: '用户总数', value: formatNumber(data.totalUsers), icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: '请求总数', value: formatNumber(data.totalRequests), icon: Activity, color: 'text-purple-400', bg: 'bg-purple-500/10' },
    { label: 'Token 总数', value: formatNumber(data.totalTokens), icon: Zap, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  ]

  return (
    <div className="space-y-6 w-full">
      <div>
        <h1 className="text-2xl font-bold">管理仪表盘</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">平台概览与运营指标</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} className="flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center flex-shrink-0`}>
              <Icon size={20} className={color} />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-[var(--color-text-muted)]">{label}</p>
              <p className="text-lg font-bold truncate">{value}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Revenue Chart */}
      <Card>
        <h3 className="font-semibold mb-4">收入趋势（30天）</h3>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={data.revenueTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickFormatter={d => d.slice(5)} />
            <YAxis stroke="#64748b" fontSize={11} />
            <Tooltip contentStyle={{ background: '#111827', border: '1px solid #1f2937', borderRadius: '8px', color: '#f1f5f9' }} />
            <Line type="monotone" dataKey="revenue" stroke="#a855f7" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Users */}
        <Card>
          <h3 className="font-semibold mb-4">热门用户</h3>
          <div className="space-y-3">
            {data.topUsers.map((u, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-[var(--color-border)]/50 last:border-0">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{u.email}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">{formatNumber(u.requests)} 次请求</p>
                </div>
                <span className="text-sm font-mono">{formatCost(u.cost)}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Top Models */}
        <Card>
          <h3 className="font-semibold mb-4">热门模型</h3>
          <div className="space-y-3">
            {data.topModels.map((m, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-[var(--color-border)]/50 last:border-0">
                <div className="min-w-0">
                  <p className="text-sm font-medium">{m.modelName}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">{formatNumber(m.requests)} 次请求</p>
                </div>
                <span className="text-sm font-mono">{formatCost(m.cost)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
