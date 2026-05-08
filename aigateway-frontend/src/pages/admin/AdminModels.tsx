import { useEffect, useState } from 'react'
import { Cpu, Plus, Save, X, Power } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { useAppStore } from '@/stores/appStore'
import api from '@/lib/axios'
import { formatCost } from '@/lib/utils'
import { mockModels } from '@/mock/data'

interface ModelPrice {
  id: number
  modelName: string
  pricePerInputToken: number
  pricePerOutputToken: number
  enabled?: boolean
}

export default function AdminModels() {
  const [models, setModels] = useState<ModelPrice[]>([])
  const [editing, setEditing] = useState<ModelPrice | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [newModel, setNewModel] = useState({ modelName: '', pricePerInputToken: '0.001', pricePerOutputToken: '0.002' })
  const { addToast } = useAppStore()

  useEffect(() => {
    api.get('/admin/models')
      .then(r => { if (r.data?.code === 0) setModels(r.data.data) })
      .catch(() => setModels(mockModels.data.map(m => ({ ...m, enabled: true }))))
  }, [])

  const toggleModel = (model: ModelPrice) => {
    setModels(models.map(m => m.id === model.id ? { ...m, enabled: !m.enabled } : m))
    addToast('success', `${model.modelName} ${model.enabled ? '已禁用' : '已启用'}（模拟）`)
  }

  const saveModel = () => {
    if (!editing) return
    setModels(models.map(m => m.id === editing.id ? editing : m))
    setEditing(null)
    addToast('success', '模型已更新（模拟）')
  }

  const addModel = () => {
    const newId = Math.max(...models.map(m => m.id), 0) + 1
    setModels([...models, { ...newModel, id: newId, pricePerInputToken: parseFloat(newModel.pricePerInputToken), pricePerOutputToken: parseFloat(newModel.pricePerOutputToken), enabled: true }])
    setShowAdd(false)
    setNewModel({ modelName: '', pricePerInputToken: '0.001', pricePerOutputToken: '0.002' })
    addToast('success', '模型已添加（模拟）')
  }

  return (
    <div className="space-y-6 w-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">模型配置</h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">管理模型定价和可用性</p>
        </div>
        <Button onClick={() => setShowAdd(true)}><Plus size={16} /> 添加模型</Button>
      </div>

      <Card padding="sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">模型</th>
                <th className="text-right py-3 px-4 text-[var(--color-text-muted)] font-medium">输入价格</th>
                <th className="text-right py-3 px-4 text-[var(--color-text-muted)] font-medium">输出价格</th>
                <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">状态</th>
                <th className="text-right py-3 px-4 text-[var(--color-text-muted)] font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {models.map(m => (
                <tr key={m.id} className="border-b border-[var(--color-border)]/50 hover:bg-[var(--color-bg-card-hover)] transition-colors">
                  {editing?.id === m.id ? (
                    <>
                      <td className="py-2 px-4"><Input value={editing.modelName} onChange={e => setEditing({ ...editing, modelName: e.target.value })} className="h-8 text-sm" /></td>
                      <td className="py-2 px-4"><Input value={editing.pricePerInputToken.toString()} onChange={e => setEditing({ ...editing, pricePerInputToken: parseFloat(e.target.value) || 0 })} className="h-8 text-sm" /></td>
                      <td className="py-2 px-4"><Input value={editing.pricePerOutputToken.toString()} onChange={e => setEditing({ ...editing, pricePerOutputToken: parseFloat(e.target.value) || 0 })} className="h-8 text-sm" /></td>
                      <td className="py-2 px-4">-</td>
                      <td className="py-2 px-4 text-right">
                        <div className="flex items-center gap-1 justify-end">
                          <button onClick={saveModel} className="p-1 rounded hover:bg-green-500/10 text-green-400 cursor-pointer"><Save size={16} /></button>
                          <button onClick={() => setEditing(null)} className="p-1 rounded hover:bg-red-500/10 text-red-400 cursor-pointer"><X size={16} /></button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                            <Cpu size={14} className="text-indigo-400" />
                          </div>
                          <span className="font-medium">{m.modelName}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono">{formatCost(m.pricePerInputToken)}</td>
                      <td className="py-3 px-4 text-right font-mono">{formatCost(m.pricePerOutputToken)}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1 text-xs ${m.enabled !== false ? 'text-green-400' : 'text-red-400'}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${m.enabled !== false ? 'bg-green-400' : 'bg-red-400'}`} /> {m.enabled !== false ? '已启用' : '已禁用'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center gap-1 justify-end">
                          <button onClick={() => toggleModel(m)} className={`p-1.5 rounded-lg hover:bg-[var(--color-bg-card-hover)] cursor-pointer ${m.enabled !== false ? 'text-green-400' : 'text-[var(--color-text-muted)]'}`} title="切换状态">
                            <Power size={15} />
                          </button>
                          <button onClick={() => setEditing({ ...m })} className="p-1.5 rounded-lg hover:bg-[var(--color-bg-card-hover)] text-[var(--color-text-muted)] hover:text-indigo-400 cursor-pointer">编辑</button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="添加模型">
        <div className="space-y-4">
          <Input label="模型名称" placeholder="例如：gpt-4o" value={newModel.modelName} onChange={e => setNewModel({ ...newModel, modelName: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="输入价格（每 Token）" type="number" step="0.000001" value={newModel.pricePerInputToken} onChange={e => setNewModel({ ...newModel, pricePerInputToken: e.target.value })} />
            <Input label="输出价格（每 Token）" type="number" step="0.000001" value={newModel.pricePerOutputToken} onChange={e => setNewModel({ ...newModel, pricePerOutputToken: e.target.value })} />
          </div>
          <Button className="w-full" onClick={addModel} disabled={!newModel.modelName.trim()}>添加模型</Button>
        </div>
      </Modal>
    </div>
  )
}
