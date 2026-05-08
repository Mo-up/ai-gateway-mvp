import { useEffect, useState } from 'react'
import { Key, Ban, CheckCircle, Search } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useAppStore } from '@/stores/appStore'
import api from '@/lib/axios'
import { timeAgo } from '@/lib/utils'

interface ApiKeyData {
  id: number
  userId: number
  email: string
  prefix: string
  name: string
  status: string
  lastUsedAt: string | null
  createdAt: string
}

const mockKeys = [
  { id: 1, userId: 1, email: 'test@example.com', prefix: 'sk-aigateway', name: 'Default Key', status: 'ACTIVE', lastUsedAt: new Date().toISOString(), createdAt: new Date(Date.now() - 7 * 86400000).toISOString() },
  { id: 2, userId: 1, email: 'test@example.com', prefix: 'sk-aigateway', name: 'Prod Key', status: 'ACTIVE', lastUsedAt: new Date(Date.now() - 3600000).toISOString(), createdAt: new Date(Date.now() - 5 * 86400000).toISOString() },
  { id: 3, userId: 2, email: 'user2@example.com', prefix: 'sk-aigateway', name: 'Test Key', status: 'DISABLED', lastUsedAt: null, createdAt: new Date(Date.now() - 3 * 86400000).toISOString() },
]

export default function AdminApiKeys() {
  const [keys, setKeys] = useState<ApiKeyData[]>([])
  const [search, setSearch] = useState('')
  const { addToast } = useAppStore()

  useEffect(() => {
    api.get('/admin/api-keys')
      .then(r => { if (r.data?.code === 0) setKeys(r.data.data) })
      .catch(() => setKeys(mockKeys))
  }, [])

  const toggleKey = async (key: ApiKeyData) => {
    try {
      const res = await api.put(`/admin/api-keys/${key.id}/status`, { status: key.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE' })
      if (res.data?.code === 0) {
        addToast('success', `密钥${key.status === 'ACTIVE' ? '已禁用' : '已启用'}`)
        setKeys(keys.map(k => k.id === key.id ? { ...k, status: k.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE' } : k))
      } else {
        addToast('error', res.data.message || '更新密钥状态失败')
      }
    } catch {
      addToast('error', '更新密钥状态失败')
    }
  }

  const filtered = keys.filter(k => !search || k.email.includes(search) || k.name.includes(search))

  return (
    <div className="space-y-6 w-full">
      <div>
        <h1 className="text-2xl font-bold">API 密钥管理</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">查看和管理所有 API 密钥</p>
      </div>

      <Card className="flex gap-3 items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
          <Input placeholder="按邮箱或密钥名称搜索..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </Card>

      <Card padding="sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">用户</th>
                <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">名称</th>
                <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">前缀</th>
                <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">状态</th>
                <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">最后使用</th>
                <th className="text-right py-3 px-4 text-[var(--color-text-muted)] font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(k => (
                <tr key={k.id} className="border-b border-[var(--color-border)]/50 hover:bg-[var(--color-bg-card-hover)] transition-colors">
                  <td className="py-3 px-4 font-medium">{k.email}</td>
                  <td className="py-3 px-4">{k.name}</td>
                  <td className="py-3 px-4 font-mono text-xs text-[var(--color-text-muted)]">{k.prefix}••••</td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center gap-1 text-xs ${k.status === 'ACTIVE' ? 'text-green-400' : 'text-red-400'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${k.status === 'ACTIVE' ? 'bg-green-400' : 'bg-red-400'}`} /> {k.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[var(--color-text-muted)]">{k.lastUsedAt ? timeAgo(k.lastUsedAt) : '从未使用'}</td>
                  <td className="py-3 px-4 text-right">
                    <button onClick={() => toggleKey(k)} className={`p-1.5 rounded-lg hover:bg-[var(--color-bg-card-hover)] cursor-pointer ${k.status === 'ACTIVE' ? 'text-[var(--color-text-muted)] hover:text-red-400' : 'text-[var(--color-text-muted)] hover:text-green-400'}`} title={k.status === 'ACTIVE' ? '禁用' : '启用'}>
                      {k.status === 'ACTIVE' ? <Ban size={15} /> : <CheckCircle size={15} />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
