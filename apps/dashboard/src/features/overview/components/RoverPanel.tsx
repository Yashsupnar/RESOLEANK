import { Camera, Cable } from 'lucide-react'
import { SectionCard } from '../../../components/ui/SectionCard'
import { StatusBadge } from '../../../components/ui/StatusBadge'
import type { RoverStatus } from '../../../types/dashboard'

interface RoverPanelProps {
  rover: RoverStatus
}

function formatDate(iso: string | null): string {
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

export function RoverPanel({ rover }: RoverPanelProps) {
  const availabilityLabel =
    rover.availability.charAt(0).toUpperCase() + rover.availability.slice(1)

  const connectionLabel =
    rover.connectionStatus === 'connected'
      ? 'Connected'
      : rover.connectionStatus === 'bench_ready'
        ? 'Bench Ready'
        : 'Disconnected'

  return (
    <SectionCard
      title="Rover Inspection"
      subtitle={rover.name}
      badge={
        <StatusBadge tone="info" dot={false}>
          <Cable size={12} aria-hidden="true" /> Tethered Prototype
        </StatusBadge>
      }
    >
      <div className="rover-preview" role="img" aria-label="Rover camera image placeholder">
        <Camera size={26} color="var(--color-text-muted)" aria-hidden="true" />
        <span className="rover-preview-title">Latest Image Placeholder</span>
        <span style={{ fontSize: 12, maxWidth: 260 }}>
          {rover.latestImageLabel ?? 'No inspection image captured yet.'}
        </span>
      </div>

      <div className="rover-kv-grid">
        <div className="kv-item">
          <div className="kv-label">Availability</div>
          <div className="kv-value">{availabilityLabel}</div>
        </div>
        <div className="kv-item">
          <div className="kv-label">Connection</div>
          <div className="kv-value">{connectionLabel}</div>
        </div>
        <div className="kv-item">
          <div className="kv-label">Last Inspection</div>
          <div className="kv-value">{formatDate(rover.lastInspectionAt)}</div>
        </div>
        <div className="kv-item">
          <div className="kv-label">Tether Config</div>
          <div className="kv-value">
            {rover.tetherLengthMeters ? `${rover.tetherLengthMeters} m reel` : '—'}
          </div>
        </div>
      </div>
    </SectionCard>
  )
}
