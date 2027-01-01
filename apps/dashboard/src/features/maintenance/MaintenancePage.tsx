import { useEffect, useState } from 'react'
import { SectionCard } from '../../components/ui/SectionCard'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { dashboardRepository } from '../../services/dashboard/dashboardDataRepository'
import type { MaintenanceRecord } from '../../types/dashboard'

const CATEGORY_LABELS: Record<MaintenanceRecord['category'], string> = {
  valve_service: 'Valve Service',
  sensor_calibration: 'Sensor Calibration',
  pipe_repair: 'Pipe Repair',
  rover_check: 'Rover Check',
}

function formatScheduled(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function MaintenancePage() {
  const [records, setRecords] = useState<MaintenanceRecord[]>([])
  const [statusFilter, setStatusFilter] = useState<
    'all' | MaintenanceRecord['status']
  >('all')

  useEffect(() => {
    let active = true
    dashboardRepository.getMaintenanceRecords().then((data) => {
      if (active) setRecords(data)
    })
    return () => {
      active = false
    }
  }, [])

  const visibleRecords =
    statusFilter === 'all'
      ? records
      : records.filter((rec) => rec.status === statusFilter)

  return (
    <SectionCard
      title="Maintenance Work Orders"
      subtitle="Planned repairs, sensor installations, and tethered rover readiness checks"
      badge={<StatusBadge tone="warning">PRELOADED DATA</StatusBadge>}
      actions={
        <select
          aria-label="Filter maintenance tasks by status"
          className="select-input"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(
              event.target.value as 'all' | MaintenanceRecord['status'],
            )
          }
        >
          <option value="all">All Statuses ({records.length})</option>
          <option value="in_progress">In Progress</option>
          <option value="scheduled">Scheduled</option>
          <option value="pending_review">Pending Review</option>
          <option value="completed">Completed</option>
        </select>
      }
      flush
    >
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Ticket</th>
              <th>Task</th>
              <th>Zone / Segment</th>
              <th>Category</th>
              <th>Assigned To</th>
              <th>Scheduled</th>
              <th>Priority</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {visibleRecords.map((rec) => (
              <tr key={rec.id}>
                <td>
                  <span className="mono-id">{rec.id}</span>
                </td>
                <td>
                  <div style={{ fontWeight: 600 }}>{rec.title}</div>
                  <div className="text-muted" style={{ fontSize: 12 }}>
                    {rec.notes}
                  </div>
                </td>
                <td>
                  {rec.zoneName.split(' — ')[0]} ·{' '}
                  <span className="mono-id">{rec.segmentCode}</span>
                </td>
                <td>{CATEGORY_LABELS[rec.category]}</td>
                <td>{rec.assignedTo}</td>
                <td className="text-muted">
                  {formatScheduled(rec.scheduledFor)}
                </td>
                <td>
                  <StatusBadge
                    tone={
                      rec.priority === 'critical'
                        ? 'critical'
                        : rec.priority === 'warning'
                          ? 'warning'
                          : 'info'
                    }
                  >
                    {rec.priority.charAt(0).toUpperCase() +
                      rec.priority.slice(1)}
                  </StatusBadge>
                </td>
                <td>
                  <StatusBadge
                    tone={
                      rec.status === 'completed'
                        ? 'normal'
                        : rec.status === 'in_progress'
                          ? 'info'
                          : rec.status === 'pending_review'
                            ? 'warning'
                            : 'neutral'
                    }
                    dot={false}
                  >
                    {rec.status === 'in_progress'
                      ? 'In Progress'
                      : rec.status === 'pending_review'
                        ? 'Pending Review'
                        : rec.status.charAt(0).toUpperCase() +
                          rec.status.slice(1)}
                  </StatusBadge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  )
}
