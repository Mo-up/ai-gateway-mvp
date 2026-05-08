import { useState } from 'react'
import { Server, Plus, Power, Edit3, Save, X, Key, Globe } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { useAppStore } from '@/stores/appStore'

interface Provider {
  id: number
  provider: string
  baseUrl: string
  apiKey: string
  enabled: boolean
  models: string[]
}

const initialProviders: Provider[] = [
  { id: 1, provider: 'OPENAI', baseUrl: 'https://api.openai.com/v1', apiKey: 'sk-••••••••', enabled: true, models: ['gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo'] },
  { id: 2, provider: 'CLAUDE', baseUrl: 'https://api.anthropic.com/v1', apiKey: 'sk-ant-••••••••', enabled: false, models: ['claude-3-opus', 'claude-3-sonnet'] },
  { id: 3, provider: 'GEMINI', baseUrl: 'https://generativelanguage.googleapis.com/v1', apiKey: '••••••••', enabled: false, models: ['gemini-pro', 'gemini-ultra'] },
]

export default function AdminProviders() {
  const [providers, setProviders] = useState<Provider[]>(initialProviders)
  const [editing, setEditing] = useState<Provider | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [newProvider, setNewProvider] = useState({ provider: '', baseUrl: '', apiKey: '' })
  const { addToast } = useAppStore()

  const toggleProvider = (p: Provider) => {
    setProviders(providers.map(pr => pr.id === p.id ? { ...pr, enabled: !pr.enabled } : pr))
    addToast('success', `${p.provider} ${p.enabled ? '已禁用' : '已启用'}`)
  }

  const saveProvider = () => {
    if (!editing) return
    setProviders(providers.map(p => p.id === editing.id ? editing : p))
    setEditing(null)
    addToast('success', '提供商已更新')
  }

  const addNewProvider = () => {
    const newId = Math.max(...providers.map(p => p.id), 0) + 1
    setProviders([...providers, { ...newProvider, id: newId, enabled: false, models: [] }])
    setShowAdd(false)
    setNewProvider({ provider: '', baseUrl: '', apiKey: '' })
    addToast('success', '提供商已添加')
  }

  const providerColors: Record<string, string> = {
    OPENAI: 'text-green-400 bg-green-500/10',
    CLAUDE: 'text-orange-400 bg-orange-500/10',
    GEMINI: 'text-blue-400 bg-blue-500/10',
  }

  return (
    <div className="space-y-6 w-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">提供商配置</h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">管理上游 AI 提供商连接</p>
        </div>
        <Button onClick={() => setShowAdd(true)}><Plus size={16} /> 添加提供商</Button>
      </div>

      <div className="space-y-4">
        {providers.map(p => (
          <Card key={p.id}>
            {editing?.id === p.id ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${providerColors[p.provider] || 'text-gray-400 bg-gray-500/10'}`}>{editing.provider}</span>
                  <div className="flex gap-1">
                    <button onClick={saveProvider} className="p-1 rounded hover:bg-green-500/10 text-green-400 cursor-pointer"><Save size={16} /></button>
                    <button onClick={() => setEditing(null)} className="p-1 rounded hover:bg-red-500/10 text-red-400 cursor-pointer"><X size={16} /></button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Input label="基础 URL" value={editing.baseUrl} onChange={e => setEditing({ ...editing, baseUrl: e.target.value })} />
                  <Input label="API 密钥" type="password" value={editing.apiKey} onChange={e => setEditing({ ...editing, apiKey: e.target.value })} />
                  <Input label="模型列表（逗号分隔）" value={editing.models.join(', ')} onChange={e => setEditing({ ...editing, models: e.target.value.split(',').map(m => m.trim()).filter(Boolean) })} />
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[var(--color-bg-primary)] flex items-center justify-center">
                      <Server size={18} className={p.provider === 'OPENAI' ? 'text-green-400' : p.provider === 'CLAUDE' ? 'text-orange-400' : 'text-blue-400'} />
                    </div>
                    <div>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${providerColors[p.provider] || 'text-gray-400 bg-gray-500/10'}`}>{p.provider}</span>
                      <p className="text-xs text-[var(--color-text-muted)] mt-1">{p.baseUrl}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1 text-xs ${p.enabled ? 'text-green-400' : 'text-red-400'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${p.enabled ? 'bg-green-400' : 'bg-red-400'}`} /> {p.enabled ? '已启用' : '已禁用'}
                    </span>
                    <button onClick={() => toggleProvider(p)} className={`p-1.5 rounded-lg hover:bg-[var(--color-bg-card-hover)] cursor-pointer ${p.enabled ? 'text-green-400' : 'text-[var(--color-text-muted)]'}`} title="切换状态">
                      <Power size={16} />
                    </button>
                    <button onClick={() => setEditing({ ...p })} className="p-1.5 rounded-lg hover:bg-[var(--color-bg-card-hover)] text-[var(--color-text-muted)] hover:text-indigo-400 cursor-pointer">
                      <Edit3 size={16} />
                    </button>
                  </div>
                </div>
                {p.models.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {p.models.map(m => (
                      <span key={m} className="px-2 py-0.5 rounded bg-[var(--color-bg-primary)] border border-[var(--color-border)] text-xs text-[var(--color-text-muted)]">{m}</span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </Card>
        ))}
      </div>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="添加提供商">
        <div className="space-y-4">
          <Input label="提供商名称" placeholder="例如：OPENAI、AZURE" value={newProvider.provider} onChange={e => setNewProvider({ ...newProvider, provider: e.target.value.toUpperCase() })} />
          <Input label="基础 URL" placeholder="https://api.example.com/v1" value={newProvider.baseUrl} onChange={e => setNewProvider({ ...newProvider, baseUrl: e.target.value })} />
          <Input label="API 密钥" type="password" placeholder="sk-..." value={newProvider.apiKey} onChange={e => setNewProvider({ ...newProvider, apiKey: e.target.value })} />
          <Button className="w-full" onClick={addNewProvider} disabled={!newProvider.provider.trim() || !newProvider.baseUrl.trim()}>添加提供商</Button>
        </div>
      </Modal>
    </div>
  )
}
