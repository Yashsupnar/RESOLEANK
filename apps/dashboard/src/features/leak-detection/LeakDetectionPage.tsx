import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react'
import { useEffect, useState } from 'react'
import { MetricCard } from '../../components/ui/MetricCard'
import { SectionCard } from '../../components/ui/SectionCard'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { dashboardRepository } from '../../services/dashboard/dashboardDataRepository'
import type { Alert, SeverityLevel } from '../../types/dashboard'
import { InvestigationQueue } from '../overview/components/InvestigationQueue'

export function LeakDetectionPage() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [severityFilter, setSeverityFilter] = useState<'all' | SeverityLevel>(
    'all',
  )

  useEffect(() => {
    let active = true
    dashboardRepository.getAlerts().then((data) => {
      if (active) setAlerts(data)
    })
    return () => {
      active = false
    }
  }, [])

  const filteredAlerts =
    severityFilter === 'all'
      ? alerts
      : alerts.filter((alert) => alert.severity === severityFilter)

  const criticalCount = alerts.filter((a) => a.severity === 'critical').length
  const warningCount = alerts.filter((a) => a.severity === 'warning').length
  const resolvedCount = alerts.filter(
    (a) => a.investigationStatus === 'resolved',
  ).length

  return (
    <>
      <div className="three-col-grid">
        <MetricCard
          label="Critical Anomalies"
          value={`${criticalCount}`}
          metaLeft="Immediate rover verification recommended"
          icon={<ShieldAlert size={18} />}
          accent="red"
        />
        <MetricCard
          label="Suspected Warnings"
          value={`${warningCount}`}
          metaLeft="Under flow variance monitoring"
          icon={<AlertTriangle size={18} />}
          accent="amber"
        />
        <MetricCard
          label="Resolved Events"
          value={`${resolvedCount}`}
          metaLeft="Closed after operator confirmation"
          icon={<CheckCircle2 size={18} />}
          accent="teal"
        />
      </div>

      <SectionCard
        title="Detection Filter Controls"
        subtitle="Filter recorded leak alerts by severity level"
        badge={<StatusBadge tone="warning">PRELOADED DATA</StatusBadge>}
        actions={
          <div
            className="segmented-control"
            role="group"
            aria-label="Filter alerts by severity"
          >
            {(['all', 'critical', 'warning', 'info'] as const).map((level) => (
              <button
                key={level}
                type="button"
                className={`segment-btn${severityFilter === level ? ' active' : ''}`}
                onClick={() => setSeverityFilter(level)}
              >
                {level === 'all'
                  ? 'All'
                  : level.charAt(0).toUpperCase() + level.slice(1)}
              </button>
            ))}
          </div>
        }
      >
        <p className="page-subtitle">
          Showing <strong>{filteredAlerts.length}</strong> of{' '}
          <strong>{alerts.length}</strong> recorded alerts. Confidence
          scores reflect single-modality flow analysis until pressure and
          acoustic nodes are installed.
        </p>
      </SectionCard>

      <InvestigationQueue alerts={filteredAlerts} />

      <SectionCard
        title="Operator Assessment Notes"
        subtitle="Latest triage commentary attached to each alert"
        flush
      >
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Alert ID</th>
                <th>Segment</th>
                <th>Signal Type</th>
                <th>Assessment Notes</th>
              </tr>
            </thead>
            <tbody>
              {filteredAlerts.map((alert) => (
                <tr key={alert.id}>
                  <td>
                    <span className="mono-id">{alert.id}</span>
                  </td>
                  <td>
                    <span className="mono-id">{alert.segmentCode}</span>
                  </td>
                  <td>{alert.signalType}</td>
                  <td className="text-muted">{alert.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </>
  )
}
