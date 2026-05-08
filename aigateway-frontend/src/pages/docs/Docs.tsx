import { useState } from 'react'
import { Copy, CheckCircle2, BookOpen } from 'lucide-react'
import { Card } from '@/components/ui/Card'

const tabs = ['curl', 'python', 'javascript']

const codeSamples: Record<string, string> = {
  curl: `curl -X POST http://localhost:8080/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -d '{
    "model": "gpt-3.5-turbo",
    "messages": [
      {"role": "user", "content": "Hello!"}
    ],
    "temperature": 0.7,
    "max_tokens": 1024
  }'`,
  python: `import requests

url = "http://localhost:8080/v1/chat/completions"
headers = {
    "Content-Type": "application/json",
    "Authorization": "Bearer YOUR_API_KEY"
}
data = {
    "model": "gpt-3.5-turbo",
    "messages": [
        {"role": "user", "content": "Hello!"}
    ],
    "temperature": 0.7,
    "max_tokens": 1024
}

response = requests.post(url, json=data, headers=headers)
print(response.json())`,
  javascript: `const url = 'http://localhost:8080/v1/chat/completions';

const response = await fetch(url, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_API_KEY'
  },
  body: JSON.stringify({
    model: 'gpt-3.5-turbo',
    messages: [
      { role: 'user', content: 'Hello!' }
    ],
    temperature: 0.7,
    max_tokens: 1024
  })
});

const data = await response.json();
console.log(data);`,
}

export default function Docs() {
  const [tab, setTab] = useState('curl')
  const [copied, setCopied] = useState(false)

  const copyCode = () => {
    navigator.clipboard.writeText(codeSamples[tab])
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-6 w-full">
      <div>
        <h1 className="text-2xl font-bold">API 文档</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">了解如何将 AI 网关集成到您的应用中</p>
      </div>

      {/* Quick Start */}
      <Card>
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <BookOpen size={20} className="text-indigo-400" /> 快速开始
        </h2>
        <div className="space-y-3 text-sm text-[var(--color-text-secondary)] leading-relaxed">
          <p><strong className="text-[var(--color-text-primary)]">1. 创建 API 密钥</strong> — 前往 <a href="/api-keys" className="text-indigo-400 hover:text-indigo-300">API 密钥</a> 页面创建新密钥。</p>
          <p><strong className="text-[var(--color-text-primary)]">2. 发起请求</strong> — 参考下方示例。API 完全兼容 OpenAI Chat Completions 格式。</p>
          <p><strong className="text-[var(--color-text-primary)]">3. 查看用量</strong> — 在 <a href="/dashboard" className="text-indigo-400 hover:text-indigo-300">仪表盘</a> 页面监控使用情况和账单。</p>
        </div>
      </Card>

      {/* Code Examples */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">代码示例</h2>
          <button onClick={copyCode} className="flex items-center gap-1 text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer">
            {copied ? <CheckCircle2 size={14} className="text-green-400" /> : <Copy size={14} />}
            {copied ? '已复制' : '复制'}
          </button>
        </div>

        <div className="flex gap-1 mb-4 border-b border-[var(--color-border)]">
          {tabs.map(t => (
            <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors cursor-pointer ${tab === t ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'}`}>
              {t}
            </button>
          ))}
        </div>

        <pre className="bg-[var(--color-bg-primary)] rounded-lg p-4 overflow-x-auto text-sm font-mono leading-relaxed">
          <code>{codeSamples[tab]}</code>
        </pre>
      </Card>

      {/* Endpoints */}
      <Card>
        <h2 className="text-lg font-semibold mb-4">API 接口</h2>
        <div className="space-y-3">
          <Endpoint method="POST" path="/v1/chat/completions" desc="OpenAI 兼容的聊天补全接口" auth="API 密钥" />
          <Endpoint method="POST" path="/auth/register" desc="注册新用户" auth="无" />
          <Endpoint method="POST" path="/auth/login" desc="登录并获取 JWT Token" auth="无" />
          <Endpoint method="POST" path="/auth/refresh" desc="刷新访问 Token" auth="无" />
          <Endpoint method="GET" path="/models" desc="列出可用模型和定价" auth="无" />
          <Endpoint method="GET" path="/api-keys" desc="列出您的 API 密钥" auth="JWT" />
          <Endpoint method="POST" path="/api-keys" desc="创建新的 API 密钥" auth="JWT" />
          <Endpoint method="DELETE" path="/api-keys/:id" desc="撤销 API 密钥" auth="JWT" />
        </div>
      </Card>

      {/* Response Format */}
      <Card>
        <h2 className="text-lg font-semibold mb-4">响应格式</h2>
        <p className="text-sm text-[var(--color-text-secondary)] mb-4">
          所有 API 响应遵循统一格式。<code className="px-1.5 py-0.5 rounded bg-[var(--color-bg-primary)] text-xs">code</code> 为 <code className="px-1.5 py-0.5 rounded bg-[var(--color-bg-primary)] text-xs">0</code> 表示成功。
        </p>
        <pre className="bg-[var(--color-bg-primary)] rounded-lg p-4 text-sm font-mono overflow-x-auto">{`{
  "code": 0,
  "message": "success",
  "data": {
    "id": "chatcmpl-xxx",
    "choices": [
      {
        "message": {
          "role": "assistant",
          "content": "Hello! How can I help?"
        }
      }
    ],
    "usage": {
      "prompt_tokens": 10,
      "completion_tokens": 20,
      "total_tokens": 30
    }
  }
}`}</pre>
      </Card>
    </div>
  )
}

function Endpoint({ method, path, desc, auth }: { method: string; path: string; desc: string; auth: string }) {
  const colors: Record<string, string> = { GET: 'text-green-400 bg-green-500/10', POST: 'text-blue-400 bg-blue-500/10', DELETE: 'text-red-400 bg-red-500/10' }
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-[var(--color-border)]/50 last:border-0">
      <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold ${colors[method] || 'text-gray-400 bg-gray-500/10'}`}>{method}</span>
      <code className="text-sm font-mono flex-1">{path}</code>
      <span className="text-xs text-[var(--color-text-muted)]">{desc}</span>
      <span className="text-xs text-[var(--color-text-muted)] border border-[var(--color-border)] rounded px-1.5 py-0.5">{auth}</span>
    </div>
  )
}
