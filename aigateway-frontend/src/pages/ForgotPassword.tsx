import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Zap, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAppStore } from '@/stores/appStore'
import api from '@/lib/axios'

const schema = z.object({ email: z.string().email('邮箱格式不正确') })

export default function ForgotPassword() {
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) })
  const { addToast } = useAppStore()

  const onSubmit = async (data: any) => {
    setLoading(true)
    try {
      const res = await api.post('/auth/send-code', data)
      if (res.data.code === 0) {
        setSent(true)
        addToast('success', '重置说明已发送')
      } else {
        addToast('error', res.data.message || '发送重置邮件失败')
      }
    } catch (e: any) {
      addToast('error', e.response?.data?.message || '网络错误，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg-primary)] px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center mx-auto mb-4">
            <Zap size={24} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold">重置密码</h1>
          <p className="text-[var(--color-text-secondary)] mt-2">
            {sent ? '请查看邮箱获取重置说明' : '输入邮箱以接收重置链接'}
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-[var(--color-bg-card)] border border-[var(--color-border)]">
          {!sent ? (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input label="邮箱" type="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
              <Button type="submit" className="w-full" loading={loading}>发送重置链接</Button>
            </form>
          ) : (
            <div className="text-center space-y-4">
              <p className="text-sm text-[var(--color-text-secondary)]">模拟模式：不会真实发送邮件，任意验证码均可继续</p>
              <Button onClick={() => setSent(false)} variant="secondary" className="w-full">重新发送</Button>
            </div>
          )}
          <div className="mt-6">
            <Link to="/login" className="flex items-center justify-center gap-2 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors">
              <ArrowLeft size={14} /> 返回登录
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
