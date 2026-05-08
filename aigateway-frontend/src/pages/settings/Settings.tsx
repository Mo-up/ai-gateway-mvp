import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Settings as SettingsIcon, Key, Monitor, Shield, Trash2, LogOut } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { useAuthStore } from '@/stores/authStore'
import { useAppStore } from '@/stores/appStore'
import api from '@/lib/axios'

const passwordSchema = z.object({
  currentPassword: z.string().min(1, '请输入当前密码'),
  newPassword: z.string().min(6, '至少6个字符'),
  confirmPassword: z.string(),
}).refine(d => d.newPassword === d.confirmPassword, { message: '两次密码不一致', path: ['confirmPassword'] })

type PasswordForm = z.infer<typeof passwordSchema>

export default function Settings() {
  const [loading, setLoading] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const { user, logout } = useAuthStore()
  const { addToast } = useAppStore()
  const { register, handleSubmit, formState: { errors }, reset } = useForm<PasswordForm>({ resolver: zodResolver(passwordSchema) })

  const changePassword = async (data: PasswordForm) => {
    setLoading(true)
    try {
      const res = await api.post('/auth/change-password', data)
      if (res.data?.code === 0) {
        addToast('success', '密码修改成功')
        reset()
      } else {
        addToast('error', res.data.message || '修改密码失败')
      }
    } catch (e: any) {
      addToast('error', e.response?.data?.message || '修改密码失败')
    } finally {
      setLoading(false)
    }
  }

  const logoutDevices = () => {
    addToast('success', '其他设备已全部注销（模拟）')
  }

  const deleteAccount = () => {
    logout()
    addToast('info', '账户删除已模拟')
  }

  return (
    <div className="space-y-6 w-full">
      <div>
        <h1 className="text-2xl font-bold">设置</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">管理账户和安全设置</p>
      </div>

      {/* Account Info */}
      <Card>
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Shield size={18} className="text-indigo-400" /> 账户信息
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between py-2 border-b border-[var(--color-border)]">
            <span className="text-[var(--color-text-muted)]">邮箱</span>
            <span>{user?.email || 'N/A'}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-[var(--color-border)]">
            <span className="text-[var(--color-text-muted)]">角色</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-indigo-500/10 text-indigo-400">{user?.role || 'USER'}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-[var(--color-text-muted)]">用户 ID</span>
            <span className="font-mono">{user?.id || '-'}</span>
          </div>
        </div>
      </Card>

      {/* Change Password */}
      <Card>
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Key size={18} className="text-indigo-400" /> 修改密码
        </h3>
        <form onSubmit={handleSubmit(changePassword)} className="space-y-4">
          <Input label="当前密码" type="password" placeholder="当前密码" error={errors.currentPassword?.message} {...register('currentPassword')} />
          <Input label="新密码" type="password" placeholder="至少6个字符" error={errors.newPassword?.message} {...register('newPassword')} />
          <Input label="确认新密码" type="password" placeholder="再次输入新密码" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
          <Button type="submit" loading={loading}>更新密码</Button>
        </form>
      </Card>

      {/* Session */}
      <Card>
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Monitor size={18} className="text-indigo-400" /> 会话管理
        </h3>
        <p className="text-sm text-[var(--color-text-secondary)] mb-4">
          您当前在此设备上登录。注销其他设备以保护账户安全。
        </p>
        <Button variant="secondary" onClick={logoutDevices}>
          <LogOut size={16} /> 注销其他设备
        </Button>
      </Card>

      {/* Danger Zone */}
      <Card className="border-red-500/30">
        <h3 className="font-semibold mb-4 text-red-400">危险操作</h3>
        <p className="text-sm text-[var(--color-text-secondary)] mb-4">
          删除账户后无法恢复，请谨慎操作。
        </p>
        <Button variant="danger" onClick={() => setShowDelete(true)}>
          <Trash2 size={16} /> 删除账户
        </Button>
      </Card>

      <Modal open={showDelete} onClose={() => setShowDelete(false)} title="删除账户">
        <div className="space-y-4">
          <p className="text-sm text-[var(--color-text-secondary)]">
            确定要删除吗？此操作不可撤销。所有数据包括 API 密钥、使用记录和账单信息将被永久删除。
          </p>
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => setShowDelete(false)}>取消</Button>
            <Button variant="danger" onClick={deleteAccount}>确认删除</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
