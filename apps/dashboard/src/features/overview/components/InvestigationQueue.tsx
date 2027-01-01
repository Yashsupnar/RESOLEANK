
import { SectionCard } from '../../../components/ui/SectionCard'
import { StatusBadge } from '../../../components/ui/StatusBadge'
import type { Alert } from '../../../types/dashboard'

interface InvestigationQueueProps {
  alerts: Alert[]
}

const STATUS_LABELS = {
  open: 'Open',
  triage: 'Triage',
  in_progress: 'In Progress',
  resolved: 'Resolved',
} as const

// Match the GIS pipeline health colour coordination.
function getLossColors(severity: Alert['severity']) {
  switch (severity) {
    case 'critical':
      return {
        text: 'var(--color-critical)',
        background: 'var(--color-critical-soft)',
        border: 'var(--color-critical-border)',
      }

    case 'warning':
      return {
        text: 'var(--color-warning-dark)',
        background: 'var(--color-warning-soft)',
        border: 'var(--color-warning-border)',
      }

    default:
      return {
        text: 'var(--color-success)',
        background: 'var(--color-neutral-soft)',
        border: 'var(--color-border)',
      }
  }
}

// Extract a water-loss estimate only when negative
// outflow divergence is explicitly recorded in the evidence.
function getEstimatedWaterLoss(evidence: string): number | null {
  const match = evidence.match(
    /(-?\d+(?:\.\d+)?)\s*L\/min\s+outflow\s+divergence/i,
  )

  if (!match) return null

  const divergence = Number(match[1])

  if (!Number.isFinite(divergence) || divergence >= 0) {
    return null
  }

  return Math.abs(divergence)
}

export function InvestigationQueue({
  alerts,
}: InvestigationQueueProps) {
  return (
    <SectionCard
      title="Investigation Queue"
      subtitle="Prioritized pipeline anomalies awaiting verification or field confirmation"
      badge={
        <StatusBadge tone="neutral">
          {alerts.length} items
        </StatusBadge>
      }
      flush
    >
      {alerts.length === 0 ? (
        <div className="empty-state">
          <p>No investigations match your current search.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Alert ID</th>
                <th>Pipeline Segment</th>
                <th>Zone</th>
                <th>Detection Evidence</th>
                <th>Confidence</th>
                <th>Status</th>
                <th>Estimated Water Loss</th>
              </tr>
            </thead>

            <tbody>
              {alerts.map((alert) => {
                const barColor =
                  alert.confidencePercent >= 75
                    ? 'var(--color-critical)'
                    : alert.confidencePercent >= 55
                      ? 'var(--color-warning)'
                      : 'var(--color-info)'

                const estimatedLoss =
                  getEstimatedWaterLoss(alert.evidence)

                const lossColors = getLossColors(alert.severity)

                return (
                  <tr key={alert.id}>
                    <td>
                      <span className="mono-id">
                        {alert.id}
                      </span>
                    </td>

                    <td>
                      <span className="mono-id">
                        {alert.segmentCode}
                      </span>
                    </td>

                    <td>{alert.zoneName}</td>

                    <td style={{ maxWidth: 340 }}>
                      {alert.evidence}
                    </td>

                    <td>
                      <div className="confidence-cell">
                        <div
                          className="confidence-track"
                          aria-hidden="true"
                        >
                          <div
                            className="confidence-fill"
                            style={{
                              width: `${alert.confidencePercent}%`,
                              background: barColor,
                            }}
                          />
                        </div>

                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        >
                          {alert.confidencePercent}%
                        </span>
                      </div>
                    </td>

                    <td>
                      <StatusBadge
                        tone={
                          alert.investigationStatus === 'resolved'
                            ? 'normal'
                            : alert.investigationStatus === 'in_progress'
                              ? 'info'
                              : alert.investigationStatus === 'triage'
                                ? 'warning'
                                : 'neutral'
                        }
                      >
                        {STATUS_LABELS[alert.investigationStatus]}
                      </StatusBadge>
                    </td>

                    {/* ESTIMATED WATER LOSS */}
                    <td>
                      {estimatedLoss !== null ? (
                        <div
                          title="Estimated from the recorded negative outflow divergence"
                          style={{
                            display: 'inline-flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            gap: 3,
                            padding: '7px 10px',
                            borderRadius: 8,
                            background: lossColors.background,
                            border: `1px solid ${lossColors.border}`,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <span
                            style={{
                              color: lossColors.text,
                              fontSize: 15,
                              fontWeight: 700,
                              fontVariantNumeric: 'tabular-nums',
                            }}
                          >
                            {estimatedLoss.toFixed(1)}
                            <span
                              style={{
                                marginLeft: 4,
                                fontSize: 11,
                                fontWeight: 600,
                              }}
                            >
                              L/min
                            </span>
                          </span>

                          <span
                            style={{
                              color: lossColors.text,
                              fontSize: 10,
                              fontWeight: 600,
                            }}
                          >
                            ESTIMATED
                          </span>
                        </div>
                      ) : (
                        <span
                          title="No measured negative outflow divergence available"
                          style={{
                            color: 'var(--color-text-muted)',
                            fontSize: 12,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          Not estimated
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  )
}
