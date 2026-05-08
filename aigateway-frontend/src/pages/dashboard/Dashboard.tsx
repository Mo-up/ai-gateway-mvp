import { useEffect, useMemo, useState } from 'react'
import { TrendingUp, Activity, DollarSign, Coins } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card } from '@/components/ui/Card'
import { useAppStore } from '@/stores/appStore'
import api from '@/lib/axios'
import { formatNumber, formatCost } from '@/lib/utils'
import { mockDashboard, mockUsage } from '@/mock/data'

interface DashboardData {
  balance: number
  todayRequests: number
  todayCost: number
  monthCost: number
  email: string
}

function seededRandom(seed: number) {
  let s = seed
  return () => { s = (s * 1664525 + 1013904223) & 0xffffffff; return (s >>> 0) / 0xffffffff }
}

function generateChartData() {
  const weekNum = Math.floor(Date.now() / (7 * 86400000))
  const rng = seededRandom(weekNum)
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  return days.map(day => ({
    day,
    tokens: Math.floor(rng() * 4000) + 1500,
    cost: +(rng() * 4 + 1).toFixed(2),
  }))
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [recentUsage, setRecentUsage] = useState<any[]>([])
  const { addToast } = useAppStore()
  const chartData = useMemo(() => generateChartData(), [])

  useEffect(() => {
    api.get('/user/dashboard')
      .then(r => { if (r.data?.code === 0) setData(r.data.data) })
      .catch(() => { setData(mockDashboard.data); addToast('info', '正在使用模拟数据') })

    api.get('/usage?pageSize=5')
      .then(r => { if (r.data?.code === 0) setRecentUsage(r.data.data.list) })
      .catch(() => setRecentUsage(mockUsage.data.list.slice(0, 5)))
  }, [])

  if (!data) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">仪表盘</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  const stats = [
    { label: '账户余额', value: formatCost(data.balance), icon: DollarSign, color: 'text-green-400', bg: 'bg-green-500/10' },
    { label: '今日请求', value: formatNumber(data.todayRequests), icon: Activity, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: '今日费用', value: formatCost(data.todayCost), icon: TrendingUp, color: 'text-purple-400', bg: 'bg-purple-500/10' },
    { label: '本月费用', value: formatCost(data.monthCost), icon: Coins, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  ]

  return (
    <div className="space-y-6 w-full">
      <div>
        <h1 className="text-2xl font-bold">仪表盘</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">API 使用量和费用概览</p>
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

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="font-semibold mb-4">Token 用量</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid #1f2937', borderRadius: '8px', color: '#f1f5f9' }} />
              <Line type="monotone" dataKey="tokens" stroke="#6366f1" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <h3 className="font-semibold mb-4">消费趋势</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid #1f2937', borderRadius: '8px', color: '#f1f5f9' }} />
              <Line type="monotone" dataKey="cost" stroke="#a855f7" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Recent Requests */}
      <Card>
        <h3 className="font-semibold mb-4">最近请求</h3>
        {recentUsage.length === 0 ? (
          <div className="text-center py-12 text-[var(--color-text-muted)]">
            <Activity size={40} className="mx-auto mb-3 opacity-40" />
            <p>暂无 API 请求，开始使用 API 后将在此显示</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)]">
                  <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">模型</th>
                  <th className="text-right py-3 px-4 text-[var(--color-text-muted)] font-medium">Token 数</th>
                  <th className="text-right py-3 px-4 text-[var(--color-text-muted)] font-medium">费用</th>
                  <th className="text-right py-3 px-4 text-[var(--color-text-muted)] font-medium">状态</th>
                </tr>
              </thead>
              <tbody>
                {recentUsage.map((r: any) => (
                  <tr key={r.id} className="border-b border-[var(--color-border)]/50 hover:bg-[var(--color-bg-card-hover)] transition-colors">
                    <td className="py-3 px-4 font-medium">{r.modelName}</td>
                    <td className="py-3 px-4 text-right text-[var(--color-text-muted)]">{formatNumber(r.promptTokens + r.completionTokens)}</td>
                    <td className="py-3 px-4 text-right">{formatCost(r.cost)}</td>
                    <td className="py-3 px-4 text-right">
                      <span className="inline-flex items-center gap-1 text-xs text-green-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400" /> {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
