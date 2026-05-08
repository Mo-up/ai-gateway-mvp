import { useState } from 'react'
import { Settings, Key, UserPlus, Mail, Bell, Globe } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAppStore } from '@/stores/appStore'

export default function AdminSettings() {
  const [jwtSecret, setJwtSecret] = useState('••••••••••••••••••••••••••••••••')
  const [accessExpiry, setAccessExpiry] = useState('3600000')
  const [refreshExpiry, setRefreshExpiry] = useState('604800000')
  const [registrationOpen, setRegistrationOpen] = useState(true)
  const [referralRequired, setReferralRequired] = useState(false)
  const [smtpHost, setSmtpHost] = useState('smtp.example.com')
  const [smtpPort, setSmtpPort] = useState('587')
  const [announcement, setAnnouncement] = useState('')
  const { addToast } = useAppStore()

  const saveSettings = (section: string) => {
    addToast('success', `${section} 设置已保存（模拟）`)
  }

  return (
    <div className="space-y-6 w-full">
      <div>
        <h1 className="text-2xl font-bold">系统设置</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">配置平台全局设置</p>
      </div>

      {/* JWT Configuration */}
      <Card>
        <h3 className="font-semibold mb-4 flex items-center gap-2"><Key size={18} className="text-indigo-400" /> JWT 配置</h3>
        <div className="space-y-4">
          <Input label="JWT 密钥" type="password" value={jwtSecret} onChange={e => setJwtSecret(e.target.value)} placeholder="JWT 签名密钥" />
          <div className="grid grid-cols-2 gap-3">
            <Input label="访问令牌过期时间（毫秒）" value={accessExpiry} onChange={e => setAccessExpiry(e.target.value)} />
            <Input label="刷新令牌过期时间（毫秒）" value={refreshExpiry} onChange={e => setRefreshExpiry(e.target.value)} />
          </div>
          <Button onClick={() => saveSettings('JWT')}>保存 JWT 设置</Button>
        </div>
      </Card>

      {/* Registration */}
      <Card>
        <h3 className="font-semibold mb-4 flex items-center gap-2"><UserPlus size={18} className="text-indigo-400" /> 注册设置</h3>
        <div className="space-y-4">
          <label className="flex items-center justify-between py-2 cursor-pointer">
            <div>
              <p className="text-sm font-medium">开放注册</p>
              <p className="text-xs text-[var(--color-text-muted)]">允许新用户注册</p>
            </div>
            <button onClick={() => setRegistrationOpen(!registrationOpen)} className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${registrationOpen ? 'bg-indigo-500' : 'bg-[var(--color-border)]'}`}>
              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${registrationOpen ? 'translate-x-5.5' : 'translate-x-0.5'}`} />
            </button>
          </label>
          <label className="flex items-center justify-between py-2 cursor-pointer">
            <div>
              <p className="text-sm font-medium">需要推荐码</p>
              <p className="text-xs text-[var(--color-text-muted)]">用户需要邀请码才能注册</p>
            </div>
            <button onClick={() => setReferralRequired(!referralRequired)} className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${referralRequired ? 'bg-indigo-500' : 'bg-[var(--color-border)]'}`}>
              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${referralRequired ? 'translate-x-5.5' : 'translate-x-0.5'}`} />
            </button>
          </label>
          <Button onClick={() => saveSettings('注册')}>保存注册设置</Button>
        </div>
      </Card>

      {/* Email Configuration */}
      <Card>
        <h3 className="font-semibold mb-4 flex items-center gap-2"><Mail size={18} className="text-indigo-400" /> 邮件配置（SMTP）</h3>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="SMTP 主机" value={smtpHost} onChange={e => setSmtpHost(e.target.value)} />
            <Input label="SMTP 端口" value={smtpPort} onChange={e => setSmtpPort(e.target.value)} />
          </div>
          <Button onClick={() => saveSettings('邮件')} variant="secondary">保存邮件设置</Button>
        </div>
      </Card>

      {/* Announcement */}
      <Card>
        <h3 className="font-semibold mb-4 flex items-center gap-2"><Bell size={18} className="text-indigo-400" /> 系统公告</h3>
        <div className="space-y-4">
          <textarea
            value={announcement}
            onChange={e => setAnnouncement(e.target.value)}
            placeholder="输入系统公告内容..."
            rows={3}
            className="w-full px-3 py-2 rounded-lg bg-[var(--color-bg-card)] border border-[var(--color-border)] text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none"
          />
          <Button onClick={() => saveSettings('公告')}>发布公告</Button>
        </div>
      </Card>

      <p className="text-xs text-[var(--color-text-muted)] text-center pb-8">
        注意：当前为模拟设置，仅本地保存。
      </p>
    </div>
  )
}
