import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Eye, EyeOff, Zap } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuthStore } from '@/stores/authStore'
import { useAppStore } from '@/stores/appStore'
import api from '@/lib/axios'

const schema = z.object({
  email: z.string().email('邮箱格式不正确'),
  password: z.string().min(1, '请输入密码'),
})

type FormData = z.infer<typeof schema>

export default function Login() {
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) })
  const { login } = useAuthStore()
  const { addToast } = useAppStore()
  const navigate = useNavigate()

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      const res = await api.post('/auth/login', data)
      if (res.data.code === 0) {
        login(res.data.data.accessToken, res.data.data.refreshToken, res.data.data.user)
        addToast('success', '登录成功')
        navigate('/dashboard')
      } else {
        addToast('error', res.data.message || '登录失败')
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
        <div className="text-center mb-10">
          <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center mx-auto mb-5">
            <Zap size={24} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold">欢迎回来</h1>
          <p className="text-[var(--color-text-secondary)] mt-3">登录您的 AI 网关账号</p>
        </div>

        <div className="p-8 rounded-2xl bg-[var(--color-bg-card)] border border-[var(--color-border)]">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors mb-6">
            <ArrowLeft size={16} /> 返回首页
          </Link>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input label="邮箱" type="email" placeholder="test@example.com" error={errors.email?.message} {...register('email')} />
            <Input
              label="密码"
              type={showPw ? 'text' : 'password'}
              placeholder="请输入密码"
              error={errors.password?.message}
              suffix={
                <button type="button" onClick={() => setShowPw(!showPw)} className="p-1 rounded hover:bg-[var(--color-bg-card-hover)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
              {...register('password')}
            />
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-[var(--color-text-secondary)] cursor-pointer">
                <input type="checkbox" className="custom-checkbox" /> 记住我
              </label>
              <Link to="/forgot-password" className="text-indigo-400 hover:text-indigo-300">忘记密码？</Link>
            </div>
            <Button type="submit" className="w-full" loading={loading}>登录</Button>
          </form>
          <p className="text-center text-sm text-[var(--color-text-muted)] mt-8">
            还没有账号？ <Link to="/register" className="text-indigo-400 hover:text-indigo-300">立即注册</Link>
          </p>
          <p className="text-center text-sm text-[var(--color-text-muted)] mt-4">
            <Link to="/admin/login" className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors">管理后台</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
