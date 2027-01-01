import { FileText } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SectionCard } from '../../components/ui/SectionCard'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { dashboardRepository } from '../../services/dashboard/dashboardDataRepository'
import type { Inspection } from '../../types/dashboard'

function formatDateLong(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function InspectionReportsPage() {
  const [inspections, setInspections] = useState<Inspection[]>([])
  const [filter, setFilter] = useState<'all' | Inspection['status']>('all')

  useEffect(() => {
    let active = true
    dashboardRepository.getInspections().then((data) => {
      if (active) setInspections(data)
    })
    return () => {
      active = false
    }
  }, [])

  const visible =
    filter === 'all'
      ? inspections
      : inspections.filter((item) => item.status === filter)

  return (
    <>
      <SectionCard
        title="Inspection Report Archive"
        subtitle="Structured summaries generated from rover field runs (preloaded dataset)"
        badge={<StatusBadge tone="warning">PRELOADED DATA</StatusBadge>}
        actions={
          <div
            className="segmented-control"
            role="group"
            aria-label="Filter reports by status"
          >
            {(['all', 'completed', 'in_review', 'scheduled'] as const).map(
              (option) => (
                <button
                  key={option}
                  type="button"
                  className={`segment-btn${filter === option ? ' active' : ''}`}
                  onClick={() => setFilter(option)}
                >
                  {option === 'all'
                    ? 'All'
                    : option === 'in_review'
                      ? 'In Review'
                      : option.charAt(0).toUpperCase() + option.slice(1)}
                </button>
              ),
            )}
          </div>
        }
      >
        {visible.length === 0 ? (
          <div className="empty-state">
            <FileText size={24} aria-hidden="true" />
            <p>No inspection reports match this status filter.</p>
          </div>
        ) : (
          <div className="three-col-grid">
            {visible.map((report) => (
              <article
                key={report.id}
                className="metric-card"
                style={{ justifyContent: 'space-between' }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="metric-card-top">
                    <span className="mono-id">{report.id}</span>
                    <StatusBadge
                      tone={
                        report.status === 'completed'
                          ? 'normal'
                          : report.status === 'in_review'
                            ? 'warning'
                            : 'info'
                      }
                    >
                      {report.status === 'in_review'
                        ? 'In Review'
                        : report.status.charAt(0).toUpperCase() +
                          report.status.slice(1)}
                    </StatusBadge>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 14.5 }}>
                    {report.zoneName} ({report.segmentCode})
                  </div>
                  <p style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
                    {report.summary}
                  </p>
                </div>

                <div
                  className="metric-meta"
                  style={{
                    paddingTop: 10,
                    borderTop: '1px solid var(--color-border)',
                  }}
                >
                  <span>{formatDateLong(report.startedAt)}</span>
                  <span>
                    {report.findingsCount} finding
                    {report.findingsCount === 1 ? '' : 's'}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </SectionCard>
    </>
  )
}
