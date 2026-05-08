import { useState } from 'react'
import { Gift, Copy, CheckCircle2, Users, TrendingUp } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useAppStore } from '@/stores/appStore'

export default function Referral() {
  const [copied, setCopied] = useState(false)
  const { addToast } = useAppStore()

  const referralCode = 'REF-' + Math.random().toString(36).substring(2, 8).toUpperCase()
  const referralLink = `https://aigateway.io/register?ref=${referralCode}`

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    addToast('success', '推荐链接已复制')
  }

  const referrals = [
    { email: 'friend1@example.com', date: '2026-05-05', reward: '$5.00', status: '已确认' },
    { email: 'colleague@company.com', date: '2026-05-03', reward: '$5.00', status: '已确认' },
    { email: 'dev@startup.io', date: '2026-05-01', reward: '$5.00', status: '待确认' },
  ]

  return (
    <div className="space-y-6 w-full">
      <div>
        <h1 className="text-2xl font-bold">推荐计划</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">邀请好友注册并获取奖励</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center">
            <Users size={20} className="text-indigo-400" />
          </div>
          <div>
            <p className="text-xs text-[var(--color-text-muted)]">累计推荐</p>
            <p className="text-xl font-bold">3</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
            <TrendingUp size={20} className="text-green-400" />
          </div>
          <div>
            <p className="text-xs text-[var(--color-text-muted)]">累计奖励</p>
            <p className="text-xl font-bold">$15.00</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
            <Gift size={20} className="text-purple-400" />
          </div>
          <div>
            <p className="text-xs text-[var(--color-text-muted)]">单次奖励</p>
            <p className="text-xl font-bold">$5.00</p>
          </div>
        </Card>
      </div>

      {/* Referral Link */}
      <Card>
        <h3 className="font-semibold mb-3">您的推荐链接</h3>
        <p className="text-sm text-[var(--color-text-secondary)] mb-4">
          分享此链接给好友，双方均可获得 $5.00 余额奖励。
        </p>
        <div className="flex gap-2">
          <div className="flex-1 h-10 px-3 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border)] text-sm font-mono flex items-center text-[var(--color-text-secondary)] overflow-hidden">
            {referralLink}
          </div>
          <Button onClick={copyLink}>
            {copied ? <CheckCircle2 size={16} /> : <Copy size={16} />}
            {copied ? '已复制' : '复制'}
          </Button>
        </div>
      </Card>

      {/* Referral History */}
      <Card>
        <h3 className="font-semibold mb-4">推荐记录</h3>
        {referrals.length === 0 ? (
          <div className="text-center py-12 text-[var(--color-text-muted)]">
            <Gift size={40} className="mx-auto mb-3 opacity-40" />
            <p>暂无推荐记录，分享链接开始获取奖励！</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)]">
                  <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">用户</th>
                  <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">日期</th>
                  <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">奖励</th>
                  <th className="text-left py-3 px-4 text-[var(--color-text-muted)] font-medium">状态</th>
                </tr>
              </thead>
              <tbody>
                {referrals.map((r, i) => (
                  <tr key={i} className="border-b border-[var(--color-border)]/50">
                    <td className="py-3 px-4 font-medium">{r.email}</td>
                    <td className="py-3 px-4 text-[var(--color-text-muted)]">{r.date}</td>
                    <td className="py-3 px-4 text-green-400">{r.reward}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${r.status === '已确认' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
