import { SectionCard } from '../../../components/ui/SectionCard'
import { StatusBadge } from '../../../components/ui/StatusBadge'
import type { Alert } from '../../../types/dashboard'
import './alert-panel.css'

interface AlertPanelProps {
  alerts: Alert[]
}

function formatTime(iso: string): string {
  const date = new Date(iso)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

const STATUS_LABEL = {
  open: 'Open',
  triage: 'Triage',
  in_progress: 'In Progress',
  resolved: 'Resolved',
} as const

export function AlertPanel({ alerts }: AlertPanelProps) {
  return (
    <SectionCard
      title="Live Alerts"
      subtitle="Recent anomaly alerts from dashboard repository"
      badge={<StatusBadge tone="warning">PRELOADED DATA</StatusBadge>}
      flush
    >
      {alerts.length === 0 ? (
        <div className="empty-state">
          <p>No active alerts match the current filter.</p>
        </div>
      ) : (
        <div className="table-wrap live-alerts-table-wrap">
          <table className="data-table live-alerts-table">
            <colgroup>
              <col style={{ width: '21%' }} />
              <col style={{ width: '12%' }} />
              <col style={{ width: '17%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '12%' }} />
              <col style={{ width: '23%' }} />
            </colgroup>

            <thead>
              <tr>
                <th>Alert ID</th>
                <th>Zone</th>
                <th>Signal</th>
                <th>Severity</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {alerts.map((alert) => (
                <tr key={alert.id}>
                  <td className="live-alert-id-cell">
                    <span className="mono-id">
                      {alert.id}
                    </span>
                  </td>

                  <td className="live-alert-text-cell">
                    {alert.zoneName.split(' — ')[0]}
                  </td>

                  <td className="live-alert-text-cell">
                    {alert.signalType}
                  </td>

                  <td className="live-alert-badge-cell">
                    <StatusBadge
                      tone={
                        alert.severity === 'critical'
                          ? 'critical'
                          : alert.severity === 'warning'
                            ? 'warning'
                            : 'info'
                      }
                    >
                      {alert.severity.charAt(0).toUpperCase() +
                        alert.severity.slice(1)}
                    </StatusBadge>
                  </td>

                  <td className="live-alert-time-cell">
                    {formatTime(alert.timestamp)}
                  </td>

                  <td className="live-alert-status-cell">
                    <StatusBadge
                      tone={
                        alert.investigationStatus === 'resolved'
                          ? 'normal'
                          : alert.investigationStatus === 'in_progress'
                            ? 'info'
                            : 'neutral'
                      }
                      dot={false}
                    >
                      {STATUS_LABEL[alert.investigationStatus]}
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  )
}

export default AlertPanel