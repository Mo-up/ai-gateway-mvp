import { useEffect, useState } from 'react'
import { Cpu, Zap } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { useAppStore } from '@/stores/appStore'
import api from '@/lib/axios'
import { formatCost } from '@/lib/utils'
import { mockModels } from '@/mock/data'

interface ModelPrice {
  id: number
  modelName: string
  pricePerInputToken: number
  pricePerOutputToken: number
}

export default function Pricing() {
  const [models, setModels] = useState<ModelPrice[]>([])
  const { addToast } = useAppStore()

  useEffect(() => {
    api.get('/models')
      .then(r => { if (r.data?.code === 0) setModels(r.data.data) })
      .catch(() => { setModels(mockModels.data); addToast('info', '正在使用模拟数据') })
  }, [])

  return (
    <div className="space-y-6 w-full">
      <div>
        <h1 className="text-2xl font-bold">定价</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">所有支持模型的透明按 Token 定价</p>
      </div>

      {/* Pricing Table */}
      <Card padding="sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">模型</th>
                <th className="text-right py-3 px-4 text-[var(--color-text-muted)] font-medium">输入 / 1K Token</th>
                <th className="text-right py-3 px-4 text-[var(--color-text-muted)] font-medium">输出 / 1K Token</th>
                <th className="text-right py-3 px-4 text-[var(--color-text-muted)] font-medium">示例（1K 输入 + 500 输出）</th>
              </tr>
            </thead>
            <tbody>
              {models.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-12 text-[var(--color-text-muted)]">
                    <Cpu size={40} className="mx-auto mb-3 opacity-40" />
                    <p>暂无可用模型</p>
                  </td>
                </tr>
              ) : (
                models.map(m => (
                  <tr key={m.id} className="border-b border-[var(--color-border)]/50 hover:bg-[var(--color-bg-card-hover)] transition-colors">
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
                    <td className="py-3 px-4 text-right font-mono">{formatCost(m.pricePerInputToken * 1000 + m.pricePerOutputToken * 500)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-500/10 flex items-center justify-center flex-shrink-0">
              <Zap size={18} className="text-indigo-400" />
            </div>
            <div>
              <h3 className="font-semibold mb-1">计费方式</h3>
              <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                按 Token 计费：<code className="px-1 py-0.5 rounded bg-[var(--color-bg-primary)] text-xs">输入 Token × 输入价格</code> + <code className="px-1 py-0.5 rounded bg-[var(--color-bg-primary)] text-xs">输出 Token × 输出价格</code>。费用从余额中实时扣除。
              </p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-green-500/10 flex items-center justify-center flex-shrink-0">
              <Zap size={18} className="text-green-400" />
            </div>
            <div>
              <h3 className="font-semibold mb-1">免费开始使用</h3>
              <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                新账户赠送 100 Token 免费额度。可随时通过 Stripe、USDT 或银行转账充值。
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
