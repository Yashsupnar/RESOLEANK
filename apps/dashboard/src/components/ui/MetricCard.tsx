import type { ReactNode } from 'react'

export type MetricAccent = 'teal' | 'blue' | 'amber' | 'red'

interface MetricCardProps {
  label: string
  value: string
  metaLeft: string
  metaRight?: ReactNode
  icon: ReactNode
  accent?: MetricAccent
}

export function MetricCard({
  label,
  value,
  metaLeft,
  metaRight,
  icon,
  accent = 'teal',
}: MetricCardProps) {
  return (
    <article className="metric-card">
      <div className="metric-card-top">
        <span className="metric-label">{label}</span>
        <span className={`metric-icon-box ${accent}`} aria-hidden="true">
          {icon}
        </span>
      </div>
      <div className="metric-value">{value}</div>
      <div className="metric-meta">
        <span>{metaLeft}</span>
        {metaRight}
      </div>
    </article>
  )
}
