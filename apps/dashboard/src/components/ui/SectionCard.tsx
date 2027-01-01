import type { ReactNode } from 'react'

interface SectionCardProps {
  title: string
  subtitle?: string
  badge?: ReactNode
  actions?: ReactNode
  flush?: boolean
  children: ReactNode
}

export function SectionCard({
  title,
  subtitle,
  badge,
  actions,
  flush = false,
  children,
}: SectionCardProps) {
  return (
    <section className="section-card">
      <header className="section-card-header">
        <div className="section-card-title-group">
          <h2 className="section-card-title">
            <span>{title}</span>
            {badge}
          </h2>
          {subtitle ? <p className="section-card-subtitle">{subtitle}</p> : null}
        </div>
        {actions ? <div className="filter-row">{actions}</div> : null}
      </header>
      <div className={`section-card-body${flush ? ' flush' : ''}`}>{children}</div>
    </section>
  )
}
