import { MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SectionCard } from '../../components/ui/SectionCard'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { dashboardRepository } from '../../services/dashboard/dashboardDataRepository'
import type { PipelineSegment, Zone } from '../../types/dashboard'
import { PipelineSchematic } from '../overview/components/PipelineSchematic'

export function GISMapPage() {
  const [zones, setZones] = useState<Zone[]>([])
  const [segments, setSegments] = useState<PipelineSegment[]>([])
  const [selectedZoneId, setSelectedZoneId] = useState<string>('all')

  useEffect(() => {
    let active = true
    Promise.all([
      dashboardRepository.getZones(),
      dashboardRepository.getSegments(),
    ]).then(([zoneList, segmentList]) => {
      if (!active) return
      setZones(zoneList)
      setSegments(segmentList)
    })
    return () => {
      active = false
    }
  }, [])

  const visibleSegments =
    selectedZoneId === 'all'
      ? segments
      : segments.filter((seg) => seg.zoneId === selectedZoneId)

  const zoneById = new Map(zones.map((z) => [z.id, z]))

  return (
    <>
      <div className="info-banner" role="note">
        <MapPin size={16} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
        <span>
          <strong>Leaflet GIS ready:</strong> This view uses the reusable{' '}
          <code>PipelineSchematic</code> component with pipeline schematic layout.
          Geographic coordinates and tile layers can be mounted later without
          changing zone or segment state logic.
        </span>
      </div>

      <PipelineSchematic
        zones={zones}
        segments={segments}
        title="Network Topology Canvas"
        subtitle="Select any segment node on the schematic to inspect its physical parameters"
      />

      <div className="kpi-grid">
        {zones.map((zone) => (
          <button
            key={zone.id}
            type="button"
            onClick={() =>
              setSelectedZoneId((prev) => (prev === zone.id ? 'all' : zone.id))
            }
            className="metric-card"
            style={{
              textAlign: 'left',
              borderColor:
                selectedZoneId === zone.id
                  ? 'var(--color-primary)'
                  : 'var(--color-border)',
            }}
          >
            <div className="metric-card-top">
              <span className="metric-label">{zone.sectorCode}</span>
              <StatusBadge
                tone={
                  zone.status === 'critical'
                    ? 'critical'
                    : zone.status === 'suspected'
                      ? 'warning'
                      : 'normal'
                }
              >
                {zone.status.charAt(0).toUpperCase() + zone.status.slice(1)}
              </StatusBadge>
            </div>
            <div style={{ fontWeight: 600, fontSize: 14.5 }}>
              {zone.name.split(' — ')[1] ?? zone.name}
            </div>
            <div className="metric-meta">
              <span>{zone.lengthMeters} m</span>
              <span>{zone.segmentCount} segments</span>
            </div>
          </button>
        ))}
      </div>

      <SectionCard
        title="Pipeline Segments Directory"
        subtitle="Physical pipe attributes and health status across mapped zones"
        actions={
          <select
            aria-label="Filter segments by zone"
            className="select-input"
            value={selectedZoneId}
            onChange={(event) => setSelectedZoneId(event.target.value)}
          >
            <option value="all">All Zones ({segments.length})</option>
            {zones.map((zone) => (
              <option key={zone.id} value={zone.id}>
                {zone.name}
              </option>
            ))}
          </select>
        }
        flush
      >
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Segment</th>
                <th>Name</th>
                <th>Zone</th>
                <th>Length</th>
                <th>Diameter</th>
                <th>Material</th>
                <th>Valves</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {visibleSegments.map((seg) => (
                <tr key={seg.id}>
                  <td>
                    <span className="mono-id">{seg.code}</span>
                  </td>
                  <td>{seg.name}</td>
                  <td>{zoneById.get(seg.zoneId)?.sectorCode ?? '—'}</td>
                  <td>{seg.lengthMeters} m</td>
                  <td>Ø{seg.diameterMm} mm</td>
                  <td>{seg.material}</td>
                  <td>{seg.valveCount}</td>
                  <td>
                    <StatusBadge
                      tone={
                        seg.status === 'critical'
                          ? 'critical'
                          : seg.status === 'suspected'
                            ? 'warning'
                            : 'normal'
                      }
                    >
                      {seg.status.charAt(0).toUpperCase() + seg.status.slice(1)}
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </>
  )
}
