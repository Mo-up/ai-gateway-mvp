import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Eye, EyeOff, Shield } from 'lucide-react'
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

export default function AdminLogin() {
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
      if (res.data?.code === 0) {
        const user = res.data.data.user
        if (user.role !== 'ADMIN') {
          addToast('error', '权限不足，仅限管理员访问')
          return
        }
        login(res.data.data.accessToken, res.data.data.refreshToken, user)
        addToast('success', '管理员登录成功')
        navigate('/admin/dashboard')
      } else {
        addToast('error', res.data.message || '登录失败')
      }
    } catch (e: any) {
      addToast('error', e.response?.data?.message || '网络错误，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg-primary)] px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="w-12 h-12 rounded-xl bg-red-500/80 flex items-center justify-center mx-auto mb-5">
            <Shield size={24} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold">管理后台</h1>
          <p className="text-[var(--color-text-secondary)] mt-3">管理员专用入口</p>
        </div>

        <div className="p-8 rounded-2xl bg-[var(--color-bg-card)] border border-[var(--color-border)]">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors mb-6">
            <ArrowLeft size={16} /> 返回首页
          </Link>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input label="邮箱" type="email" placeholder="admin@example.com" error={errors.email?.message} {...register('email')} />
            <div className="relative">
              <Input label="密码" type={showPw ? 'text' : 'password'} placeholder="请输入密码" error={errors.password?.message} {...register('password')} />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-[38px] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] cursor-pointer">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <Button type="submit" className="w-full" loading={loading}>登录</Button>
          </form>
        </div>
      </div>
    </div>
  )
}
