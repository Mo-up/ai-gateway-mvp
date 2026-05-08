import { useEffect, useState } from 'react'
import { ShieldAlert, AlertTriangle, Search, ChevronLeft, ChevronRight } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useAppStore } from '@/stores/appStore'
import api from '@/lib/axios'
import { formatDate } from '@/lib/utils'
import { mockRiskEvents } from '@/mock/data'

interface RiskEvent {
  id: number
  userId: number
  eventType: string
  severity: string
  description: string
  ipAddress: string
  createdAt: string
}

export default function AdminRisk() {
  const [events, setEvents] = useState<RiskEvent[]>([])
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const { addToast } = useAppStore()

  useEffect(() => {
    api.get(`/admin/risk?page=${page}&pageSize=20`)
      .then(r => {
        if (r.data?.code === 0) { setEvents(r.data.data.list); setTotal(r.data.data.total) }
      })
      .catch(() => { setEvents(mockRiskEvents.data.list); setTotal(mockRiskEvents.data.total) })
  }, [page])

  const severityColors: Record<string, string> = {
    HIGH: 'text-red-400 bg-red-500/10 border-red-500/20',
    WARNING: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
    INFO: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  }

  const eventTypeLabels: Record<string, string> = {
    LOGIN_BRUTE_FORCE: '暴力登录',
    HIGH_FREQUENCY: '高频调用',
    INSUFFICIENT_BALANCE: '余额不足',
  }

  const totalPages = Math.ceil(total / 20)

  return (
    <div className="space-y-6 w-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">风险监控</h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">安全事件与异常检测</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
          <ShieldAlert size={18} className="text-yellow-400" />
          {events.filter(e => e.severity === 'HIGH').length} 个高风险事件
        </div>
      </div>

      <Card className="flex gap-3 items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
          <Input placeholder="搜索风险事件..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </Card>

      <div className="space-y-3">
        {events.length === 0 ? (
          <Card className="text-center py-16">
            <ShieldAlert size={48} className="mx-auto mb-4 opacity-30" />
            <h3 className="text-lg font-semibold mb-2">暂无风险事件</h3>
            <p className="text-sm text-[var(--color-text-muted)]">未检测到安全事件</p>
          </Card>
        ) : (
          events.map(e => (
            <Card key={e.id} className="flex items-start gap-4">
              <div className={`p-2 rounded-lg ${severityColors[e.severity]?.split(' ')[1] || 'bg-gray-500/10'} flex-shrink-0`}>
                <AlertTriangle size={18} className={severityColors[e.severity]?.split(' ')[0] || 'text-gray-400'} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium border ${severityColors[e.severity] || ''}`}>{e.severity === 'HIGH' ? '高危' : e.severity === 'WARNING' ? '警告' : '信息'}</span>
                  <span className="px-2 py-0.5 rounded text-xs bg-[var(--color-bg-primary)] border border-[var(--color-border)]">
                    {eventTypeLabels[e.eventType] || e.eventType}
                  </span>
                </div>
                <p className="text-sm mb-1">{e.description}</p>
                <div className="flex items-center gap-4 text-xs text-[var(--color-text-muted)]">
                  <span>用户 ID：{e.userId}</span>
                  <span>IP：{e.ipAddress}</span>
                  <span>{formatDate(e.createdAt)}</span>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {total > 20 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-[var(--color-text-muted)]">第 {page + 1} 页 / 共 {totalPages} 页（共 {total} 个事件）</span>
          <div className="flex gap-1">
            <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}><ChevronLeft size={16} /></Button>
            <Button variant="secondary" size="sm" disabled={(page + 1) >= totalPages} onClick={() => setPage(p => p + 1)}><ChevronRight size={16} /></Button>
          </div>
        </div>
      )}
    </div>
  )
}
