import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Zap, Shield, BarChart3, Code, Star } from 'lucide-react'
import { Button } from '@/components/ui/Button'

const features = [
  { icon: Zap, title: '兼容 OpenAI', desc: '完全兼容 OpenAI API 格式，无需修改代码即可接入。' },
  { icon: Shield, title: '安全可靠', desc: 'API 密钥使用 BCrypt 哈希存储，JWT 认证支持刷新令牌。' },
  { icon: BarChart3, title: '用量分析', desc: '实时 Token 追踪、费用监控和使用量仪表盘。' },
]

const models = ['GPT-4', 'GPT-4 Turbo', 'GPT-3.5 Turbo', 'Claude（即将上线）', 'Gemini（即将上线）']

const plans = [
  { name: '免费版', price: '¥0', features: ['每月 10 万 Token', '1 个 API 密钥', '社区支持', '模拟提供商'] },
  { name: '专业版', price: '¥199/月', features: ['含 100 万 Token', '10 个 API 密钥', '优先支持', '所有模型'], highlight: true },
  { name: '企业版', price: '定制', features: ['无限 Token', '无限密钥', '专属支持', 'SLA 保障'] },
]

const animStyles = `
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes float {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-20px) scale(1.05); }
}
@keyframes glow {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 0.6; }
}
@keyframes shimmer {
  0% { background-position: -200% center; }
  100% { background-position: 200% center; }
}
@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.9); }
  to { opacity: 1; transform: scale(1); }
}
.animate-fade-in-up {
  animation: fadeInUp 0.7s ease-out both;
}
.animate-float {
  animation: float 6s ease-in-out infinite;
}
.animate-glow {
  animation: glow 3s ease-in-out infinite;
}
.animate-shimmer {
  background-size: 200% auto;
  animation: shimmer 3s linear infinite;
}
.animate-scale-in {
  animation: scaleIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
}
.animate-delay-1 { animation-delay: 0.15s; }
.animate-delay-2 { animation-delay: 0.3s; }
.animate-delay-3 { animation-delay: 0.45s; }
.animate-delay-4 { animation-delay: 0.6s; }
`

function useInView(ref: React.RefObject<HTMLElement | null>, rootMargin = '0px') {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect() } }, { rootMargin })
    obs.observe(el)
    return () => obs.disconnect()
  }, [ref, rootMargin])
  return inView
}

export default function Landing() {
  const featuresRef = useRef<HTMLElement>(null)
  const modelsRef = useRef<HTMLElement>(null)
  const pricingRef = useRef<HTMLElement>(null)
  const featuresInView = useInView(featuresRef, '-50px')
  const modelsInView = useInView(modelsRef, '-50px')
  const pricingInView = useInView(pricingRef, '-50px')

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] overflow-hidden">
      <style>{animStyles}</style>

      {/* Animated background blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl animate-glow" />
        <div className="absolute top-1/3 -left-32 w-96 h-96 rounded-full bg-purple-500/8 blur-3xl animate-glow" style={{ animationDelay: '1.5s' }} />
        <div className="absolute -bottom-20 right-1/4 w-72 h-72 rounded-full bg-indigo-400/8 blur-3xl animate-glow" style={{ animationDelay: '0.8s' }} />
      </div>

      {/* Nav */}
      <nav className="relative flex items-center justify-between h-16 px-6 border-b border-[var(--color-border)] bg-[var(--color-bg-primary)]/80 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
            <Zap size={18} className="text-white" />
          </div>
          <span className="font-bold">AI 网关</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/register"><Button size="lg" className="gradient-bg text-white shadow-lg shadow-indigo-500/25 px-8 py-3 text-base">注册</Button></Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative w-full px-6 flex flex-col items-center justify-center text-center" style={{ minHeight: 'calc(100vh - 64px)' }}>
        <div className="animate-fade-in-up inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs mb-6 md:mb-8">
          <Star size={14} /> 公开测试中
        </div>
        <h1 className="animate-scale-in text-4xl md:text-7xl font-bold tracking-tight mb-6 md:mb-8 leading-tight">
          面向<span className="gradient-text animate-shimmer">现代开发者</span>的
          <br />AI API 网关
        </h1>
        <p className="animate-fade-in-up animate-delay-2 text-base md:text-xl text-[var(--color-text-secondary)] max-w-3xl mx-auto mb-10 md:mb-14 leading-loose">
          一个 API 接入所有 AI 模型。内置计费、限流和数据分析。
          几分钟内即可开始使用您喜欢的模型。
        </p>
        <div className="animate-fade-in-up animate-delay-3 flex items-center justify-center gap-6 mb-8">
          <Link to="/login">
            <Button size="lg" className="gradient-bg text-white shadow-xl shadow-indigo-500/30 px-16 py-5 text-xl font-semibold tracking-wide">
              登录 <Zap size={24} />
            </Button>
          </Link>
          <Link to="/register">
            <Button size="lg" className="gradient-bg text-white shadow-xl shadow-indigo-500/30 px-16 py-5 text-xl font-semibold tracking-wide">
              注册 <Zap size={24} />
            </Button>
          </Link>
        </div>
        <div className="animate-fade-in-up animate-delay-4 text-sm text-[var(--color-text-muted)]">
          <code className="px-2 py-1 rounded bg-[var(--color-bg-card)] text-xs">curl -X POST /v1/chat/completions</code>
        </div>
      </section>

      {/* Features */}
      <section ref={featuresRef} className="w-full px-6 py-20 md:py-28">
        <div className="grid md:grid-cols-3 gap-8">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <div
              key={title}
              className="p-6 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] hover:border-indigo-500/30 hover:shadow-lg hover:shadow-indigo-500/5 hover:-translate-y-1 transition-all duration-300"
              style={featuresInView ? { animation: `fadeInUp 0.5s ease-out ${i * 0.12}s both` } : { opacity: 0 }}
            >
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center mb-4">
                <Icon size={20} className="text-indigo-400" />
              </div>
              <h3 className="font-semibold mb-3">{title}</h3>
              <p className="text-sm text-[var(--color-text-secondary)] leading-loose">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Models */}
      <section ref={modelsRef} className="w-full px-6 py-20 md:py-28 text-center">
        <h2 className="text-3xl font-bold mb-6" style={modelsInView ? { animation: 'fadeInUp 0.5s ease-out both' } : { opacity: 0 }}>支持的模型</h2>
        <p className="text-[var(--color-text-secondary)] mb-10 leading-relaxed" style={modelsInView ? { animation: 'fadeInUp 0.5s ease-out 0.1s both' } : { opacity: 0 }}>通过一个 API 访问全球最强大的 AI 模型。</p>
        <div className="flex flex-wrap justify-center gap-4">
          {models.map((m, i) => (
            <span
              key={m}
              className="px-4 py-2 rounded-lg bg-[var(--color-bg-card)] border border-[var(--color-border)] text-sm hover:border-indigo-500/30 hover:scale-105 transition-all duration-200"
              style={modelsInView ? { animation: `fadeInUp 0.4s ease-out ${0.15 + i * 0.08}s both` } : { opacity: 0 }}
            >{m}</span>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section ref={pricingRef} className="w-full px-6 py-20 md:py-28">
        <h2 className="text-3xl font-bold text-center mb-6" style={pricingInView ? { animation: 'fadeInUp 0.5s ease-out both' } : { opacity: 0 }}>简单定价</h2>
        <p className="text-[var(--color-text-secondary)] text-center mb-14 leading-relaxed" style={pricingInView ? { animation: 'fadeInUp 0.5s ease-out 0.1s both' } : { opacity: 0 }}>按使用量付费，从免费开始，随着业务增长灵活扩展。</p>
        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan, i) => (
            <div
              key={plan.name}
              className={`p-6 rounded-xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${plan.highlight ? 'border-indigo-500/50 bg-indigo-500/5 hover:shadow-indigo-500/10' : 'border-[var(--color-border)] bg-[var(--color-bg-card)] hover:border-indigo-500/20'}`}
              style={pricingInView ? { animation: `fadeInUp 0.5s ease-out ${0.15 + i * 0.12}s both` } : { opacity: 0 }}
            >
              <h3 className="text-lg font-semibold mb-2">{plan.name}</h3>
              <p className="text-3xl font-bold mb-6">{plan.price}</p>
              <ul className="space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] leading-relaxed">
                    <span className="w-1 h-1 rounded-full bg-indigo-400" /> {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--color-border)] py-8 px-6 text-center text-sm text-[var(--color-text-muted)]">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Code size={16} /> 为开发者而生
        </div>
        <p>AI 网关 MVP &copy; 2026</p>
      </footer>
    </div>
  )
}
