import { useEffect, useState } from 'react'
import { Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useAppStore } from '@/stores/appStore'
import api from '@/lib/axios'
import { formatCost, formatDate } from '@/lib/utils'
import { mockUsage } from '@/mock/data'

interface UsageItem {
  id: number
  modelName: string
  promptTokens: number
  completionTokens: number
  totalTokens: number
  cost: string
  status: string
  createdAt: string
}

export default function Usage() {
  const [records, setRecords] = useState<UsageItem[]>([])
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const pageSize = 20
  const [modelFilter, setModelFilter] = useState('')
  const [search, setSearch] = useState('')
  const { addToast } = useAppStore()

  const fetchUsage = () => {
    const params = `?page=${page}&pageSize=${pageSize}${modelFilter ? `&model=${modelFilter}` : ''}${search ? `&search=${search}` : ''}`
    api.get(`/usage${params}`)
      .then(r => {
        if (r.data?.code === 0) {
          setRecords(r.data.data.list)
          setTotal(r.data.data.total)
        }
      })
      .catch(() => {
        setRecords(mockUsage.data.list)
        setTotal(mockUsage.data.total)
        addToast('info', '正在使用模拟数据')
      })
  }

  useEffect(() => { fetchUsage() }, [page])

  const totalPages = Math.ceil(total / pageSize)
  const models = ['', 'gpt-4', 'gpt-3.5-turbo', 'gpt-4-turbo']

  return (
    <div className="space-y-6 w-full">
      <div>
        <h1 className="text-2xl font-bold">用量统计</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">监控 API 使用情况和 Token 消耗</p>
      </div>

      {/* Filters */}
      <Card className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
          <Input placeholder="按模型搜索..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select
          className="h-10 px-3 rounded-lg bg-[var(--color-bg-card)] border border-[var(--color-border)] text-sm text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          value={modelFilter}
          onChange={e => { setModelFilter(e.target.value); setPage(0) }}
        >
          {models.map(m => <option key={m} value={m}>{m || '全部模型'}</option>)}
        </select>
        <Button variant="secondary" onClick={() => { setPage(0); fetchUsage() }}>
          <Filter size={16} /> 应用
        </Button>
      </Card>

      {/* Table */}
      {records.length === 0 ? (
        <Card className="text-center py-16">
          <Search size={48} className="mx-auto mb-4 opacity-30" />
          <h3 className="text-lg font-semibold mb-2">暂无使用记录</h3>
          <p className="text-sm text-[var(--color-text-muted)]">开始使用 API 后将在此显示用量数据</p>
        </Card>
      ) : (
        <Card padding="sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)]">
                  <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">时间</th>
                  <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">模型</th>
                  <th className="text-right py-3 px-4 text-[var(--color-text-muted)] font-medium">输入 Token</th>
                  <th className="text-right py-3 px-4 text-[var(--color-text-muted)] font-medium">输出 Token</th>
                  <th className="text-right py-3 px-4 text-[var(--color-text-muted)] font-medium">总 Token</th>
                  <th className="text-right py-3 px-4 text-[var(--color-text-muted)] font-medium">费用</th>
                  <th className="text-right py-3 px-4 text-[var(--color-text-muted)] font-medium">状态</th>
                </tr>
              </thead>
              <tbody>
                {records.map(r => (
                  <tr key={r.id} className="border-b border-[var(--color-border)]/50 hover:bg-[var(--color-bg-card-hover)] transition-colors">
                    <td className="py-3 px-4 text-[var(--color-text-muted)] whitespace-nowrap">{formatDate(r.createdAt)}</td>
                    <td className="py-3 px-4 font-medium">{r.modelName}</td>
                    <td className="py-3 px-4 text-right">{r.promptTokens.toLocaleString()}</td>
                    <td className="py-3 px-4 text-right">{r.completionTokens.toLocaleString()}</td>
                    <td className="py-3 px-4 text-right font-medium">{r.totalTokens.toLocaleString()}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs">{formatCost(r.cost)}</td>
                    <td className="py-3 px-4 text-right">
                      <span className={`inline-flex items-center gap-1 text-xs ${r.status === 'SUCCESS' ? 'text-green-400' : 'text-red-400'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${r.status === 'SUCCESS' ? 'bg-green-400' : 'bg-red-400'}`} /> {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between pt-4 border-t border-[var(--color-border)] mt-4">
            <span className="text-sm text-[var(--color-text-muted)]">
              第 {page + 1} 页 / 共 {totalPages} 页（共 {total} 条）
            </span>
            <div className="flex gap-1">
              <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>
                <ChevronLeft size={16} />
              </Button>
              <Button variant="secondary" size="sm" disabled={(page + 1) >= totalPages} onClick={() => setPage(p => p + 1)}>
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
