import { useState } from 'react'
import { Send, Cpu, Thermometer, Hash, Trash2, Copy, CheckCircle2, Play } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAppStore } from '@/stores/appStore'
import api from '@/lib/axios'

const models = ['gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo']

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface ResponseData {
  id: string
  choices: { message: { role: string; content: string } }[]
  usage: { prompt_tokens: number; completion_tokens: number; total_tokens: number }
}

const examplePrompts = [
  '用简单的语言解释量子计算',
  '写一首关于人工智能的俳句',
  '设计博客的 REST API 接口',
  'JWT 认证的最佳实践是什么？',
]

export default function Playground() {
  const [model, setModel] = useState(models[0])
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [temperature, setTemperature] = useState(0.7)
  const [maxTokens, setMaxTokens] = useState(1024)
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState<ResponseData | null>(null)
  const [copied, setCopied] = useState(false)
  const { addToast } = useAppStore()

  const sendMessage = async () => {
    if (!input.trim()) return
    const userMsg: Message = { role: 'user', content: input }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    setLoading(true)
    setResponse(null)

    try {
      const res = await api.post('/v1/chat/completions', {
        model,
        messages: newMessages,
        temperature,
        max_tokens: maxTokens,
      })
      if (res.data) {
        const data = res.data as ResponseData
        setResponse(data)
        const assistantMsg: Message = { role: 'assistant', content: data.choices?.[0]?.message?.content || '(no response)' }
        setMessages([...newMessages, assistantMsg])
        addToast('success', `已收到响应 — 消耗 ${data.usage?.total_tokens || 0} Token`)
      }
    } catch {
      // Mock response on error
      const mockContent = [
        'Hello! This is a mock response from the AI Gateway.',
        'The backend is not available, so this is a simulated response.',
        '',
        'You said: "' + input.slice(0, 100) + '"',
        '',
        'Model: ' + model,
        'Temperature: ' + temperature,
        'Max tokens: ' + maxTokens,
      ].join('\n')
      const mockResp: ResponseData = {
        id: 'chatcmpl-mock-' + Date.now(),
        choices: [{ message: { role: 'assistant', content: mockContent } }],
        usage: { prompt_tokens: Math.floor(input.length / 4), completion_tokens: 50, total_tokens: Math.floor(input.length / 4) + 50 },
      }
      setResponse(mockResp)
      setMessages([...newMessages, { role: 'assistant', content: mockResp.choices[0].message.content }])
      addToast('info', '已生成模拟响应')
    } finally {
      setLoading(false)
    }
  }

  const copyResponse = () => {
    const text = messages.filter(m => m.role === 'assistant').map(m => m.content).join('\n')
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">调试台</h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">实时体验 AI 模型</p>
        </div>
        <select
          className="h-10 px-3 rounded-lg bg-[var(--color-bg-card)] border border-[var(--color-border)] text-sm text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          value={model}
          onChange={e => setModel(e.target.value)}
        >
          {models.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chat Area */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="min-h-[400px] max-h-[500px] overflow-y-auto">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <Play size={48} className="mb-4 opacity-30" />
                <h3 className="text-lg font-semibold mb-2">AI 调试台</h3>
                <p className="text-sm text-[var(--color-text-muted)] mb-4">发送消息开始体验，或点击下方示例</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {examplePrompts.map(p => (
                    <button key={p} onClick={() => setInput(p)} className="px-3 py-2 rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border)] text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-border-light)] transition-colors cursor-pointer">
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] rounded-xl px-4 py-3 text-sm ${m.role === 'user' ? 'bg-indigo-500/20 border border-indigo-500/30' : 'bg-[var(--color-bg-primary)] border border-[var(--color-border)]'}`}>
                      <p className="text-xs text-[var(--color-text-muted)] mb-1">{m.role === 'user' ? '你' : model}</p>
                      <p className="whitespace-pre-wrap">{m.content}</p>
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-xl px-4 py-3 text-sm">
                      <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
                        <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
                        生成中...
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </Card>

          {/* Input */}
          <div className="flex gap-2">
            <Input
              placeholder="输入消息..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }}
            />
            <Button onClick={sendMessage} loading={loading} disabled={!input.trim()}>
              <Send size={16} />
            </Button>
            <Button variant="secondary" onClick={() => { setMessages([]); setResponse(null) }} disabled={messages.length === 0}>
              <Trash2 size={16} />
            </Button>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Parameters */}
          <Card>
            <h3 className="font-semibold mb-4">参数设置</h3>
            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] mb-1.5">
                  <Thermometer size={14} /> 温度: {temperature}
                </label>
                <input type="range" min="0" max="2" step="0.1" value={temperature} onChange={e => setTemperature(parseFloat(e.target.value))} className="w-full accent-indigo-500" />
                <div className="flex justify-between text-xs text-[var(--color-text-muted)]">
                  <span>精确</span><span>创意</span>
                </div>
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] mb-1.5">
                  <Hash size={14} /> 最大 Token
                </label>
                <Input type="number" value={maxTokens} onChange={e => setMaxTokens(parseInt(e.target.value) || 256)} />
              </div>
            </div>
          </Card>

          {/* Usage */}
          {response && (
            <Card>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">用量</h3>
                <button onClick={copyResponse} className="p-1 rounded hover:bg-[var(--color-bg-card-hover)] cursor-pointer" title="Copy response">
                  {copied ? <CheckCircle2 size={14} className="text-green-400" /> : <Copy size={14} className="text-[var(--color-text-muted)]" />}
                </button>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[var(--color-text-muted)]">输入 Token</span>
                  <span>{response.usage.prompt_tokens.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--color-text-muted)]">输出 Token</span>
                  <span>{response.usage.completion_tokens.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-semibold border-t border-[var(--color-border)] pt-2">
                  <span>总 Token</span>
                  <span>{response.usage.total_tokens.toLocaleString()}</span>
                </div>
              </div>
            </Card>
          )}

          {/* Model Info */}
          <Card>
            <div className="flex items-center gap-2 mb-2">
              <Cpu size={16} className="text-indigo-400" />
              <span className="font-medium text-sm">{model}</span>
            </div>
            <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
              调试台可用于实时测试不同模型和参数。模型请求通过 AI 网关进行路由，自动完成计费和用量追踪。
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}
