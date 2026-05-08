import { useAppStore } from '@/stores/appStore'
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react'

const icons = {
  success: <CheckCircle size={18} className="text-green-400" />,
  error: <AlertCircle size={18} className="text-red-400" />,
  info: <Info size={18} className="text-blue-400" />,
}

export function ToastContainer() {
  const { toasts, removeToast } = useAppStore()
  if (toasts.length === 0) return null

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2">
      {toasts.map((t) => (
        <div key={t.id} className="flex items-center gap-3 px-4 py-3 bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-xl shadow-xl animate-in slide-in-from-right min-w-[300px]">
          {icons[t.type]}
          <span className="flex-1 text-sm text-[var(--color-text-primary)]">{t.message}</span>
          <button onClick={() => removeToast(t.id)} className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] cursor-pointer">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
