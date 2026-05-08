import { useEffect, useState } from 'react'
import { Wallet, ArrowDownRight, ArrowUpRight, CreditCard, DollarSign } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { useAppStore } from '@/stores/appStore'
import api from '@/lib/axios'
import { formatCost, formatDate } from '@/lib/utils'
import { mockBilling } from '@/mock/data'

interface LedgerItem {
  id: number
  amount: string
  type: string
  description: string
  balanceBefore: string
  balanceAfter: string
  createdAt: string
}

export default function Billing() {
  const [balance, setBalance] = useState(0)
  const [ledger, setLedger] = useState<LedgerItem[]>([])
  const [showRecharge, setShowRecharge] = useState(false)
  const [rechargeAmount, setRechargeAmount] = useState('')
  const { addToast } = useAppStore()

  const fetchBilling = () => {
    api.get('/billing')
      .then(r => {
        if (r.data?.code === 0) {
          setBalance(r.data.data.balance)
          setLedger(r.data.data.ledger)
        }
      })
      .catch(() => {
        setBalance(mockBilling.data.balance)
        setLedger(mockBilling.data.ledger)
      })
  }

  useEffect(() => { fetchBilling() }, [])

  const handleRecharge = () => {
    addToast('success', `已模拟充值 $${rechargeAmount}`)
    setBalance(b => b + parseFloat(rechargeAmount))
    setShowRecharge(false)
    setRechargeAmount('')
  }

  return (
    <div className="space-y-6 w-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">账单</h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">管理余额并查看交易记录</p>
        </div>
        <Button onClick={() => setShowRecharge(true)}>
          <CreditCard size={16} /> 充值
        </Button>
      </div>

      {/* Balance Card */}
      <Card className="relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-green-500/10 flex items-center justify-center flex-shrink-0">
            <Wallet size={28} className="text-green-400" />
          </div>
          <div>
            <p className="text-sm text-[var(--color-text-muted)]">当前余额</p>
            <p className="text-4xl font-bold tracking-tight">{formatCost(balance)}</p>
          </div>
        </div>
      </Card>

      {/* Transaction History */}
      <Card>
        <h3 className="font-semibold mb-4">交易记录</h3>
        {ledger.length === 0 ? (
          <div className="text-center py-12 text-[var(--color-text-muted)]">
            <Wallet size={40} className="mx-auto mb-3 opacity-40" />
            <p>暂无交易记录</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)]">
                  <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">时间</th>
                  <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">描述</th>
                  <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">类型</th>
                  <th className="text-right py-3 px-4 text-[var(--color-text-muted)] font-medium">金额</th>
                  <th className="text-right py-3 px-4 text-[var(--color-text-muted)] font-medium">操作后余额</th>
                </tr>
              </thead>
              <tbody>
                {ledger.map(item => (
                  <tr key={item.id} className="border-b border-[var(--color-border)]/50 hover:bg-[var(--color-bg-card-hover)] transition-colors">
                    <td className="py-3 px-4 text-[var(--color-text-muted)] whitespace-nowrap">{formatDate(item.createdAt)}</td>
                    <td className="py-3 px-4">{item.description}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 text-xs ${item.type === 'CONSUME' ? 'text-red-400' : 'text-green-400'}`}>
                        {item.type === 'CONSUME' ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />}
                        {item.type === 'CONSUME' ? '消费' : '充值'}
                      </span>
                    </td>
                    <td className={`py-3 px-4 text-right font-mono text-xs ${parseFloat(item.amount) < 0 ? 'text-red-400' : 'text-green-400'}`}>
                      {parseFloat(item.amount) < 0 ? '-' : '+'}{formatCost(Math.abs(parseFloat(item.amount)))}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs">{formatCost(item.balanceAfter)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Recharge Modal */}
      <Modal open={showRecharge} onClose={() => setShowRecharge(false)} title="账户充值">
        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border)] text-sm text-[var(--color-text-secondary)]">
            <p className="mb-2">这是模拟支付流程，生产环境中将集成 Stripe 或加密货币支付</p>
            <p className="font-medium text-[var(--color-text-primary)]">可用模拟方式：</p>
            <ul className="list-disc list-inside space-y-1 mt-1 text-[var(--color-text-muted)]">
              <li>Stripe（模拟）</li>
              <li>USDT / USDC（模拟）</li>
              <li>银行转账（模拟）</li>
            </ul>
          </div>
          <Input label="金额（美元）" type="number" placeholder="10.00" value={rechargeAmount} onChange={e => setRechargeAmount(e.target.value)} />
          <Button className="w-full" onClick={handleRecharge} disabled={!rechargeAmount || parseFloat(rechargeAmount) <= 0}>
            <DollarSign size={16} /> 充值 ${rechargeAmount || '0'}
          </Button>
        </div>
      </Modal>
    </div>
  )
}
