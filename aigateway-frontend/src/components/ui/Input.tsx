import { cn } from '@/lib/utils'
import { type InputHTMLAttributes, type ReactNode, forwardRef } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  suffix?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, Props>(({ label, error, suffix, className, ...props }, ref) => (
  <div className="w-full">
    {label && <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5">{label}</label>}
    <div className="relative">
      <input
        ref={ref}
        className={cn(
          'w-full h-10 px-3 rounded-lg bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-colors text-sm',
          suffix && 'pr-10',
          error && 'border-red-500 focus:ring-red-500/50',
          className
        )}
        {...props}
      />
      {suffix && (
        <div className="absolute right-0 top-0 h-10 w-10 flex items-center justify-center text-[var(--color-text-muted)]">
          {suffix}
        </div>
      )}
    </div>
    {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
  </div>
))
