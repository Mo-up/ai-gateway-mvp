import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Eye, EyeOff, Zap } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAppStore } from '@/stores/appStore'
import api from '@/lib/axios'

const schema = z.object({
  email: z.string().email('邮箱格式不正确'),
  password: z.string().min(6, '至少6个字符'),
  confirmPassword: z.string(),
  code: z.string().optional(),
}).refine(d => d.password === d.confirmPassword, { message: '两次密码不一致', path: ['confirmPassword'] })

type FormData = z.infer<typeof schema>

export default function Register() {
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [codeSent, setCodeSent] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) })
  const { addToast } = useAppStore()
  const navigate = useNavigate()

  const sendCode = async () => {
    try {
      const res = await api.post('/auth/send-code', { email: (document.getElementById('email') as HTMLInputElement)?.value })
      if (res.data?.code === 0) {
        setCodeSent(true)
        addToast('success', '验证码已发送')
      } else {
        addToast('error', res.data.message || '发送验证码失败')
      }
    } catch (e: any) {
      addToast('error', e.response?.data?.message || '发送验证码失败')
    }
  }

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      const res = await api.post('/auth/register', data)
      if (res.data.code === 0) {
        addToast('success', '账号创建成功！请登录')
        navigate('/login')
      } else {
        addToast('error', res.data.message || '注册失败')
      }
    } catch (e: any) {
      addToast('error', e.response?.data?.message || '网络错误，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg-primary)] px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center mx-auto mb-5">
            <Zap size={24} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold">创建账号</h1>
          <p className="text-[var(--color-text-secondary)] mt-3">几分钟内开始使用 AI 模型</p>
        </div>

        <div className="p-8 rounded-2xl bg-[var(--color-bg-card)] border border-[var(--color-border)]">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors mb-6">
            <ArrowLeft size={16} /> 返回首页
          </Link>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input id="email" label="邮箱" type="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
            <Input
              label="密码"
              type={showPw ? 'text' : 'password'}
              placeholder="至少6个字符"
              error={errors.password?.message}
              suffix={
                <button type="button" onClick={() => setShowPw(!showPw)} className="p-1 rounded hover:bg-[var(--color-bg-card-hover)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
              {...register('password')}
            />
            <Input label="确认密码" type="password" placeholder="请再次输入密码" error={errors.confirmPassword?.message} {...register('confirmPassword')} />

            <div className="flex gap-2">
              <Input placeholder="验证码" error={errors.code?.message} {...register('code')} className="flex-1" />
              <Button type="button" variant="secondary" onClick={sendCode} className="flex-shrink-0 mt-6">{codeSent ? '重新发送' : '发送验证码'}</Button>
            </div>

            <label className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] cursor-pointer">
              <input type="checkbox" className="custom-checkbox" required />
              我同意服务条款和隐私政策
            </label>

            <Button type="submit" className="w-full" loading={loading}>创建账号</Button>
          </form>
          <p className="text-center text-sm text-[var(--color-text-muted)] mt-8">
            已有账号？ <Link to="/login" className="text-indigo-400 hover:text-indigo-300">立即登录</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
