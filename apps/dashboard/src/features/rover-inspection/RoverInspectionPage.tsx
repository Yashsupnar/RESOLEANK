
import { Wifi, Camera, CheckCircle2, Cpu } from 'lucide-react'
import { useEffect, useState } from 'react'
import { MetricCard } from '../../components/ui/MetricCard'
import { SectionCard } from '../../components/ui/SectionCard'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { dashboardRepository } from '../../services/dashboard/dashboardDataRepository'
import type { Inspection, RoverStatus } from '../../types/dashboard'
import './rover-inspection.css'

export function RoverInspectionPage() {
  const [rover, setRover] = useState<RoverStatus | null>(null)
  const [inspections, setInspections] = useState<Inspection[]>([])

  useEffect(() => {
    let active = true

    Promise.all([
      dashboardRepository.getRoverStatus(),
      dashboardRepository.getInspections(),
    ]).then(([roverData, inspectionData]) => {
      if (!active) return

      setRover(roverData)
      setInspections(inspectionData)
    })

    return () => {
      active = false
    }
  }, [])

  if (!rover) {
    return (
      <div className="empty-state">
        <p>Loading rover inspection state…</p>
      </div>
    )
  }

  return (
    <div className="rover-inspection-page">

      {/* PROTOTYPE METRICS */}
      <div className="three-col-grid">
        <MetricCard
          label="Prototype Architecture"
          value="Wireless Wi-Fi"
          metaLeft="Wireless rover communication"
          metaRight={
            <StatusBadge tone="info">
              Wi-Fi
            </StatusBadge>
          }
          icon={<Wifi size={18} />}
          accent="blue"
        />

        <MetricCard
          label="Wi-Fi Connection"
          value="Not Connected"
          metaLeft="Awaiting hardware integration"
          icon={<Cpu size={18} />}
          accent="teal"
        />

        <MetricCard
          label="Camera Module"
          value={
            rover.cameraStatus.charAt(0).toUpperCase() +
            rover.cameraStatus.slice(1)
          }
          metaLeft="Awaiting live stream connection"
          icon={<Camera size={18} />}
          accent="teal"
        />
      </div>

      {/* LARGE CAMERA + CHECKLIST */}
      <div className="rover-camera-layout">

        {/* CAMERA FEED */}
        <SectionCard
          title="Rover Camera Feed"
          subtitle={`${rover.name} — wireless inspection camera`}
          badge={
            <StatusBadge tone="warning">
              PRELOADED DATA
            </StatusBadge>
          }
        >
          <div className="rover-preview rover-preview--large">
            <div className="rover-camera-placeholder">
              <div className="rover-camera-icon">
                <Camera
                  size={44}
                  color="var(--color-text-muted)"
                  aria-hidden="true"
                />
              </div>

              <span className="rover-preview-title">
                No live video stream connected
              </span>

              <span className="rover-camera-description">
                {rover.latestImageLabel}
              </span>

              <StatusBadge tone="warning">
                CAMERA OFFLINE
              </StatusBadge>
            </div>
          </div>
        </SectionCard>

        {/* WI-FI PRE-DEPLOYMENT CHECKLIST */}
        <SectionCard
          title="Pre-Deployment Checklist"
          subtitle="Recommended checks for wireless rover inspection"
        >
          <div className="rover-checklist">
            {[
              'Connect the rover and ESP32-CAM to the designated Wi-Fi network',
              'Verify Wi-Fi signal strength throughout the inspection area',
              'Inspect LED ring illumination and camera lens clarity',
              'Test the camera stream and confirm stable video transmission',
              'Log target segment ID and operator name before recording',
            ].map((item) => (
              <div
                key={item}
                className="rover-checklist-item"
              >
                <CheckCircle2
                  size={16}
                  color="var(--color-primary-dark)"
                  className="rover-checklist-icon"
                  aria-hidden="true"
                />

                <span>{item}</span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* INSPECTION HISTORY */}
      <SectionCard
        title="Rover Inspection Runs"
        subtitle="Scheduled and historical wireless rover inspection sessions"
        flush
      >
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Run ID</th>
                <th>Segment</th>
                <th>Zone</th>
                <th>Operator</th>
                <th>Duration</th>
                <th>Findings</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {inspections.map((run) => (
                <tr key={run.id}>
                  <td>
                    <span className="mono-id">
                      {run.id}
                    </span>
                  </td>

                  <td>
                    <span className="mono-id">
                      {run.segmentCode}
                    </span>
                  </td>

                  <td>{run.zoneName}</td>

                  <td>{run.operator}</td>

                  <td>
                    {run.durationMinutes !== null
                      ? `${run.durationMinutes} min`
                      : '—'}
                  </td>

                  <td>{run.findingsCount}</td>

                  <td>
                    <StatusBadge
                      tone={
                        run.status === 'completed'
                          ? 'normal'
                          : run.status === 'in_review'
                            ? 'warning'
                            : 'info'
                      }
                    >
                      {run.status === 'in_review'
                        ? 'In Review'
                        : run.status.charAt(0).toUpperCase() +
                        run.status.slice(1)}
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

    </div>
  )
}
