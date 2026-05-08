import { useState } from 'react'
import { ShoppingCart, Search, CheckCircle, Clock, XCircle, DollarSign } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useAppStore } from '@/stores/appStore'
import { formatCost, formatDate } from '@/lib/utils'

interface Order {
  id: number
  userId: number
  email: string
  amount: string
  paymentMethod: string
  status: 'PENDING' | 'PAID' | 'CANCELLED'
  createdAt: string
}

const mockOrders: Order[] = [
  { id: 1, userId: 1, email: 'test@example.com', amount: '10.00', paymentMethod: 'Stripe', status: 'PAID', createdAt: new Date(Date.now() - 7200000).toISOString() },
  { id: 2, userId: 2, email: 'user2@example.com', amount: '50.00', paymentMethod: 'USDT', status: 'PENDING', createdAt: new Date(Date.now() - 86400000).toISOString() },
  { id: 3, userId: 3, email: 'user3@example.com', amount: '100.00', paymentMethod: 'Bank Transfer', status: 'PENDING', createdAt: new Date(Date.now() - 172800000).toISOString() },
  { id: 4, userId: 1, email: 'test@example.com', amount: '20.00', paymentMethod: 'Stripe', status: 'CANCELLED', createdAt: new Date(Date.now() - 259200000).toISOString() },
]

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>(mockOrders)
  const [search, setSearch] = useState('')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const { addToast } = useAppStore()

  const markAsPaid = (order: Order) => {
    setOrders(orders.map(o => o.id === order.id ? { ...o, status: 'PAID' } : o))
    addToast('success', `订单 #${order.id} 已标记为已支付（模拟）`)
    setSelectedOrder(null)
  }

  const cancelOrder = (order: Order) => {
    setOrders(orders.map(o => o.id === order.id ? { ...o, status: 'CANCELLED' } : o))
    addToast('success', `订单 #${order.id} 已取消（模拟）`)
  }

  const filtered = orders.filter(o => !search || o.email.includes(search) || o.paymentMethod.toLowerCase().includes(search.toLowerCase()))

  const statusIcon = (status: string) => {
    if (status === 'PAID') return <CheckCircle size={14} className="text-green-400" />
    if (status === 'PENDING') return <Clock size={14} className="text-yellow-400" />
    return <XCircle size={14} className="text-red-400" />
  }

  return (
    <div className="space-y-6 w-full">
      <div>
        <h1 className="text-2xl font-bold">订单管理</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">查看和管理充值订单</p>
      </div>

      <Card className="flex gap-3 items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
          <Input placeholder="按邮箱或支付方式搜索..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </Card>

      <Card padding="sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">订单号</th>
                <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">用户</th>
                <th className="text-right py-3 px-4 text-[var(--color-text-muted)] font-medium">金额</th>
                <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">支付方式</th>
                <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">状态</th>
                <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">日期</th>
                <th className="text-right py-3 px-4 text-[var(--color-text-muted)] font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(o => (
                <tr key={o.id} className="border-b border-[var(--color-border)]/50 hover:bg-[var(--color-bg-card-hover)] transition-colors">
                  <td className="py-3 px-4 font-mono text-xs">#{o.id}</td>
                  <td className="py-3 px-4 font-medium">{o.email}</td>
                  <td className="py-3 px-4 text-right font-mono">{formatCost(o.amount)}</td>
                  <td className="py-3 px-4 text-[var(--color-text-muted)]">{o.paymentMethod}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center gap-1 text-xs ${o.status === 'PAID' ? 'text-green-400' : o.status === 'PENDING' ? 'text-yellow-400' : 'text-red-400'}`}>
                      {statusIcon(o.status)} {o.status === 'PAID' ? '已支付' : o.status === 'PENDING' ? '待支付' : '已取消'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[var(--color-text-muted)] whitespace-nowrap">{formatDate(o.createdAt)}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center gap-1 justify-end">
                      {o.status === 'PENDING' && (
                        <>
                          <button onClick={() => setSelectedOrder(o)} className="p-1.5 rounded-lg hover:bg-green-500/10 text-[var(--color-text-muted)] hover:text-green-400 cursor-pointer" title="标记为已支付">
                            <CheckCircle size={15} />
                          </button>
                          <button onClick={() => cancelOrder(o)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-[var(--color-text-muted)] hover:text-red-400 cursor-pointer" title="取消">
                            <XCircle size={15} />
                          </button>
                        </>
                      )}
                      <button className="p-1.5 rounded-lg hover:bg-[var(--color-bg-card-hover)] text-[var(--color-text-muted)] hover:text-indigo-400 cursor-pointer">
                        <DollarSign size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={!!selectedOrder} onClose={() => setSelectedOrder(null)} title="确认支付">
        {selectedOrder && (
          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border)] space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-[var(--color-text-muted)]">订单</span><span className="font-mono">#{selectedOrder.id}</span></div>
              <div className="flex justify-between"><span className="text-[var(--color-text-muted)]">用户</span><span>{selectedOrder.email}</span></div>
              <div className="flex justify-between"><span className="text-[var(--color-text-muted)]">金额</span><span className="font-semibold">{formatCost(selectedOrder.amount)}</span></div>
              <div className="flex justify-between"><span className="text-[var(--color-text-muted)]">方式</span><span>{selectedOrder.paymentMethod}</span></div>
            </div>
            <p className="text-sm text-[var(--color-text-secondary)]">标记为已支付将为用户余额充值 {formatCost(selectedOrder.amount)}。</p>
            <div className="flex gap-2 justify-end">
              <Button variant="secondary" onClick={() => setSelectedOrder(null)}>取消</Button>
              <Button onClick={() => markAsPaid(selectedOrder)}>确认支付</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
