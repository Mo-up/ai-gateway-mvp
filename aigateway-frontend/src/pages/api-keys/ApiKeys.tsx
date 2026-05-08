import { useEffect, useState } from 'react'
import { Key, Plus, Copy, Trash2, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { useAppStore } from '@/stores/appStore'
import api from '@/lib/axios'
import { timeAgo } from '@/lib/utils'
import { mockApiKeys } from '@/mock/data'

interface ApiKeyData {
  id: number
  prefix: string
  name: string
  status: string
  lastUsedAt: string
  createdAt: string
}

export default function ApiKeys() {
  const [keys, setKeys] = useState<ApiKeyData[]>([])
  const [showCreate, setShowCreate] = useState(false)
  const [newKeyName, setNewKeyName] = useState('')
  const [newKeyPlain, setNewKeyPlain] = useState('')
  const [creating, setCreating] = useState(false)
  const [showDelete, setShowDelete] = useState<ApiKeyData | null>(null)
  const [copied, setCopied] = useState(false)
  const { addToast } = useAppStore()

  const fetchKeys = () => {
    api.get('/api-keys')
      .then(r => { if (r.data?.code === 0) setKeys(r.data.data) })
      .catch(() => setKeys(mockApiKeys.data))
  }

  useEffect(() => { fetchKeys() }, [])

  const handleCreate = async () => {
    setCreating(true)
    try {
      const res = await api.post('/api-keys', { name: newKeyName })
      if (res.data?.code === 0) {
        setNewKeyPlain(res.data.data.key)
        addToast('success', 'API 密钥已创建')
        fetchKeys()
      }
    } catch {
      addToast('error', '创建密钥失败')
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async () => {
    if (!showDelete) return
    try {
      const res = await api.delete(`/api-keys/${showDelete.id}`)
      if (res.data?.code === 0) {
        addToast('success', '密钥已撤销')
        setShowDelete(null)
        fetchKeys()
      } else {
        addToast('error', res.data.message || '撤销密钥失败')
      }
    } catch {
      addToast('error', '撤销密钥失败')
    }
  }

  const copyKey = () => {
    navigator.clipboard.writeText(newKeyPlain)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    addToast('success', '已复制到剪贴板')
  }

  return (
    <div className="space-y-6 w-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">API 密钥</h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">管理您的 API 认证密钥</p>
        </div>
        <Button onClick={() => { setNewKeyName(''); setNewKeyPlain(''); setShowCreate(true) }}>
          <Plus size={16} /> 创建密钥
        </Button>
      </div>

      {keys.length === 0 ? (
        <Card className="text-center py-16">
          <Key size={48} className="mx-auto mb-4 opacity-30" />
          <h3 className="text-lg font-semibold mb-2">暂无 API 密钥</h3>
          <p className="text-sm text-[var(--color-text-muted)] mb-4">创建第一个 API 密钥以开始使用</p>
          <Button onClick={() => setShowCreate(true)}><Plus size={16} /> 创建 API 密钥</Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {keys.map(key => (
            <Card key={key.id} className="flex items-center justify-between">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-indigo-500/10 flex items-center justify-center flex-shrink-0">
                  <Key size={18} className="text-indigo-400" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium">{key.name}</p>
                  <p className="text-xs text-[var(--color-text-muted)] font-mono">{key.prefix}••••••••</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <span className={`inline-flex items-center gap-1 ${key.status === 'ACTIVE' ? 'text-green-400' : 'text-red-400'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${key.status === 'ACTIVE' ? 'bg-green-400' : 'bg-red-400'}`} />
                  {key.status}
                </span>
                <span className="text-[var(--color-text-muted)] hidden md:inline">{key.lastUsedAt ? timeAgo(key.lastUsedAt) : '从未使用'}</span>
                <button onClick={() => setShowDelete(key)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-[var(--color-text-muted)] hover:text-red-400 transition-colors cursor-pointer">
                  <Trash2 size={16} />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title={newKeyPlain ? '密钥已创建' : '创建 API 密钥'}>
        {newKeyPlain ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-yellow-400 text-sm">
              <AlertTriangle size={16} />
              <span>此密钥仅显示一次，请立即保存</span>
            </div>
            <div className="flex items-center gap-2">
              <Input value={newKeyPlain} readOnly className="font-mono text-sm" />
              <Button variant="secondary" onClick={copyKey}>
                {copied ? <CheckCircle2 size={16} /> : <Copy size={16} />}
              </Button>
            </div>
            <Button className="w-full" onClick={() => setShowCreate(false)}>完成</Button>
          </div>
        ) : (
          <div className="space-y-4">
            <Input label="密钥名称" placeholder="例如：生产环境、开发环境" value={newKeyName} onChange={e => setNewKeyName(e.target.value)} />
            <Button className="w-full" onClick={handleCreate} loading={creating} disabled={!newKeyName.trim()}>创建</Button>
          </div>
        )}
      </Modal>

      {/* Delete Confirm */}
      <Modal open={!!showDelete} onClose={() => setShowDelete(null)} title="撤销 API 密钥">
        <div className="space-y-4">
          <p className="text-sm text-[var(--color-text-secondary)]">
            确定要撤销密钥 <span className="font-medium text-[var(--color-text-primary)]">{showDelete?.name}</span> ？此操作不可撤销，使用该密钥的所有请求都将失败
          </p>
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => setShowDelete(null)}>取消</Button>
            <Button variant="danger" onClick={handleDelete}>撤销</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
