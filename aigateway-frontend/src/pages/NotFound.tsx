import { Link } from 'react-router-dom'
import { Home, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg-primary)] px-4">
      <div className="text-center max-w-md">
        <div className="text-8xl font-bold gradient-text mb-4">404</div>
        <h1 className="text-xl font-semibold mb-2">页面未找到</h1>
        <p className="text-sm text-[var(--color-text-secondary)] mb-8">
          您访问的页面不存在或已被移动。
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link to="/"><Button variant="secondary"><ArrowLeft size={16} /> 返回首页</Button></Link>
          <Link to="/dashboard"><Button><Home size={16} /> 仪表盘</Button></Link>
        </div>
      </div>
    </div>
  )
}
