import type { ReactNode } from 'react'

export type StatusTone = 'normal' | 'info' | 'warning' | 'critical' | 'neutral'

interface StatusBadgeProps {
  tone: StatusTone
  children: ReactNode
  dot?: boolean
}

export function StatusBadge({ tone, children, dot = true }: StatusBadgeProps) {
  return (
    <span className={`status-badge ${tone}`}>
      {dot ? <span className="status-badge-dot" aria-hidden="true" /> : null}
      <span>{children}</span>
    </span>
  )
}
