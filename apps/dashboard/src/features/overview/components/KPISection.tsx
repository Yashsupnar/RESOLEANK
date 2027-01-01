
import type { ReactNode } from 'react'
import { Activity, Wifi, Route, ShieldAlert } from 'lucide-react'
import { MetricCard } from '../../../components/ui/MetricCard'
import { StatusBadge } from '../../../components/ui/StatusBadge'
import type {
  Alert,
  Device,
  PipelineSegment,
  RoverStatus,
} from '../../../types/dashboard'

interface KPISectionProps {
  segments: PipelineSegment[]
  devices: Device[]
  alerts: Alert[]
  roverStatus: RoverStatus
}

function formatTimestampShort(iso: string | null): string {
  if (!iso) return '—'

  const date = new Date(iso)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Plain text label without a decorative status dot.
function StaticMetaLabel({ children }: { children: ReactNode }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        fontSize: 11,
        fontWeight: 600,
        color: 'var(--color-text-secondary)',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  )
}

export function KPISection({
  segments,
  devices,
  alerts,
  roverStatus,
}: KPISectionProps) {
  const totalLengthMeters = segments.reduce(
    (sum, segment) => sum + segment.lengthMeters,
    0,
  )

  const onlineDevices = devices.filter(
    (device) => device.status === 'online',
  ).length

  const totalDevices = devices.length

  const activeAlerts = alerts.filter(
    (alert) => alert.investigationStatus !== 'resolved',
  )

  const criticalAlerts = activeAlerts.filter(
    (alert) => alert.severity === 'critical',
  )

  const roverStatusLabel =
    roverStatus.availability === 'available'
      ? 'Available'
      : roverStatus.availability === 'deployed'
        ? 'Deployed'
        : roverStatus.availability === 'standby'
          ? 'Standby'
          : 'Offline'

  return (
    <section
      className="kpi-grid"
      aria-label="Key performance indicators"
    >
      {/* MAPPED PIPELINE NETWORK */}
      <MetricCard
        label="Mapped Network"
        value={
          totalLengthMeters > 0
            ? `${(totalLengthMeters / 1000).toFixed(2)} km`
            : '—'
        }
        metaLeft={`${segments.length} mapped segments`}
        metaRight={
          <StaticMetaLabel>
            Configured Layout
          </StaticMetaLabel>
        }
        icon={<Route size={18} />}
        accent="teal"
      />

      {/* SENSOR CONNECTIVITY */}
      <MetricCard
        label="Sensors Online"
        value={`${onlineDevices} / ${totalDevices}`}
        metaLeft={`${devices.filter((device) => !device.configured).length
          } pending config`}
        metaRight={
          <StatusBadge
            tone={onlineDevices > 0 ? 'normal' : 'warning'}
          >
            {onlineDevices > 0 ? 'Reporting' : 'Offline'}
          </StatusBadge>
        }
        icon={<Activity size={18} />}
        accent="blue"
      />

      {/* ACTIVE LEAK ALERTS */}
      <MetricCard
        label="Active Leak Alerts"
        value={`${activeAlerts.length}`}
        metaLeft={`${criticalAlerts.length
          } critical alert${criticalAlerts.length === 1 ? '' : 's'}`}
        metaRight={
          <StatusBadge
            tone={criticalAlerts.length > 0 ? 'critical' : 'warning'}
          >
            {criticalAlerts.length > 0 ? 'Critical' : 'Monitoring'}
          </StatusBadge>
        }
        icon={<ShieldAlert size={18} />}
        accent={criticalAlerts.length > 0 ? 'red' : 'amber'}
      />

      {/* WIRELESS ROVER */}
      <MetricCard
        label="Rover Status"
        value={roverStatusLabel}
        metaLeft={`Last: ${formatTimestampShort(
          roverStatus.lastInspectionAt,
        )}`}
        metaRight={
          <StaticMetaLabel>
            <Wifi size={12} style={{ marginRight: 5 }} />
            Wi-Fi Architecture
          </StaticMetaLabel>
        }
        icon={<Wifi size={18} />}
        accent="teal"
      />
    </section>
  )
}
