import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'react'

interface Props extends HTMLAttributes<HTMLDivElement> {
  padding?: 'sm' | 'md' | 'lg'
}

export function Card({ padding = 'md', className, children, ...props }: Props) {
  const paddings = { sm: 'p-4', md: 'p-6', lg: 'p-8' }
  return (
    <div
      className={cn(
        'rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)]',
        paddings[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
