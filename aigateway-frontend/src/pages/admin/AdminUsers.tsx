import { useEffect, useState } from 'react'
import { Search, Ban, CheckCircle, Eye, DollarSign, ChevronLeft, ChevronRight } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useAppStore } from '@/stores/appStore'
import api from '@/lib/axios'
import { formatCost, formatDate } from '@/lib/utils'
import { mockAdminUsers } from '@/mock/data'

interface User {
  id: number
  email: string
  nickname: string
  balance: string
  status: string
  createdAt: string
}

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([])
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [balanceInput, setBalanceInput] = useState('')
  const { addToast } = useAppStore()
  const pageSize = 20

  const fetchUsers = () => {
    api.get(`/admin/users?page=${page}&pageSize=${pageSize}${search ? `&search=${search}` : ''}`)
      .then(r => {
        if (r.data?.code === 0) { setUsers(r.data.data.list); setTotal(r.data.data.total) }
      })
      .catch(() => { setUsers(mockAdminUsers.data.list); setTotal(mockAdminUsers.data.total) })
  }

  useEffect(() => { fetchUsers() }, [page])

  const toggleUser = async (user: User) => {
    try {
      const res = await api.put(`/admin/users/${user.id}/status`, { status: user.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE' })
      if (res.data?.code === 0) {
        addToast('success', `用户已${user.status === 'ACTIVE' ? '禁用' : '启用'}`)
        fetchUsers()
      } else {
        addToast('error', res.data.message || '更新用户状态失败')
      }
    } catch {
      addToast('error', '更新用户状态失败')
    }
  }

  const updateBalance = async () => {
    if (!selectedUser) return
    try {
      const res = await api.put(`/admin/users/${selectedUser.id}/balance`, { balance: parseFloat(balanceInput) })
      if (res.data?.code === 0) {
        addToast('success', '余额已更新')
        setSelectedUser(null)
        fetchUsers()
      } else {
        addToast('error', res.data.message || '更新余额失败')
      }
    } catch {
      addToast('error', '更新余额失败')
    }
  }

  const totalPages = Math.ceil(total / pageSize)

  return (
    <div className="space-y-6 w-full">
      <div>
        <h1 className="text-2xl font-bold">用户管理</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">管理所有注册用户</p>
      </div>

      <Card className="flex gap-3 items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
          <Input placeholder="搜索用户..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Button variant="secondary" onClick={() => { setPage(0); fetchUsers() }}>搜索</Button>
      </Card>

      <Card padding="sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">ID</th>
                <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">邮箱</th>
                <th className="text-right py-3 px-4 text-[var(--color-text-muted)] font-medium">余额</th>
                <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">状态</th>
                <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">注册时间</th>
                <th className="text-right py-3 px-4 text-[var(--color-text-muted)] font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="border-b border-[var(--color-border)]/50 hover:bg-[var(--color-bg-card-hover)] transition-colors">
                  <td className="py-3 px-4 font-mono text-xs">{u.id}</td>
                  <td className="py-3 px-4 font-medium">{u.email}</td>
                  <td className="py-3 px-4 text-right font-mono text-xs">{formatCost(u.balance)}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center gap-1 text-xs ${u.status === 'ACTIVE' ? 'text-green-400' : 'text-red-400'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${u.status === 'ACTIVE' ? 'bg-green-400' : 'bg-red-400'}`} /> {u.status === 'ACTIVE' ? '正常' : '已禁用'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[var(--color-text-muted)] whitespace-nowrap">{formatDate(u.createdAt)}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => toggleUser(u)} className={`p-1.5 rounded-lg hover:bg-[var(--color-bg-card-hover)] cursor-pointer ${u.status === 'ACTIVE' ? 'text-[var(--color-text-muted)] hover:text-red-400' : 'text-[var(--color-text-muted)] hover:text-green-400'}`} title={u.status === 'ACTIVE' ? '禁用' : '启用'}>
                        {u.status === 'ACTIVE' ? <Ban size={15} /> : <CheckCircle size={15} />}
                      </button>
                      <button onClick={() => { setSelectedUser(u); setBalanceInput(u.balance) }} className="p-1.5 rounded-lg hover:bg-[var(--color-bg-card-hover)] text-[var(--color-text-muted)] hover:text-yellow-400 cursor-pointer" title="编辑余额">
                        <DollarSign size={15} />
                      </button>
                      <button className="p-1.5 rounded-lg hover:bg-[var(--color-bg-card-hover)] text-[var(--color-text-muted)] hover:text-indigo-400 cursor-pointer" title="查看详情">
                        <Eye size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-[var(--color-border)] mt-4">
          <span className="text-sm text-[var(--color-text-muted)]">第 {page + 1} 页 / 共 {totalPages} 页（共 {total} 个用户）</span>
          <div className="flex gap-1">
            <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}><ChevronLeft size={16} /></Button>
            <Button variant="secondary" size="sm" disabled={(page + 1) >= totalPages} onClick={() => setPage(p => p + 1)}><ChevronRight size={16} /></Button>
          </div>
        </div>
      </Card>

      <Modal open={!!selectedUser} onClose={() => setSelectedUser(null)} title={`编辑余额 — ${selectedUser?.email}`}>
        <div className="space-y-4">
          <div className="text-sm text-[var(--color-text-secondary)]">
            <p>当前余额：<span className="font-mono font-medium text-[var(--color-text-primary)]">{formatCost(selectedUser?.balance || '0')}</span></p>
          </div>
          <Input label="新余额" type="number" step="0.000001" value={balanceInput} onChange={e => setBalanceInput(e.target.value)} />
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => setSelectedUser(null)}>取消</Button>
            <Button onClick={updateBalance}>保存</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
