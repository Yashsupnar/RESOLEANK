import { useState } from 'react'
import { SectionCard } from '../../../components/ui/SectionCard'
import { StatusBadge } from '../../../components/ui/StatusBadge'
import type {
  PipelineHealthStatus,
  PipelineSegment,
  Zone,
} from '../../../types/dashboard'
import './pipeline-schematic-3d.css'

interface PipelineSchematicProps {
  zones: Zone[]
  segments: PipelineSegment[]
  title?: string
  subtitle?: string
  onSelectSegment?: (segment: PipelineSegment) => void
}

const STATUS_COLOR: Record<PipelineHealthStatus, string> = {
  normal: '#16BFA5',
  suspected: '#F2B84B',
  critical: '#E95763',
}

interface SchematicEdge {
  segmentCode: string
  x1: number
  y1: number
  x2: number
  y2: number
  isMain?: boolean
}

// Keep the original pipeline schematic layout and coordinates unchanged.
const SCHEMATIC_EDGES: SchematicEdge[] = [
  { segmentCode: 'PL-A1', x1: 60, y1: 120, x2: 240, y2: 120, isMain: true },
  { segmentCode: 'PL-A2', x1: 120, y1: 120, x2: 120, y2: 62 },
  { segmentCode: 'PL-B1', x1: 240, y1: 120, x2: 430, y2: 120, isMain: true },
  { segmentCode: 'PL-B2', x1: 330, y1: 120, x2: 330, y2: 210 },
  { segmentCode: 'PL-C1', x1: 430, y1: 120, x2: 620, y2: 120, isMain: true },
  { segmentCode: 'PL-C2', x1: 520, y1: 120, x2: 520, y2: 215 },
  { segmentCode: 'PL-D1', x1: 620, y1: 120, x2: 700, y2: 70 },
  { segmentCode: 'PL-D2', x1: 620, y1: 120, x2: 710, y2: 185 },
]

const JUNCTIONS = [
  { x: 60, y: 120, label: 'IN' },
  { x: 240, y: 120, label: 'J1' },
  { x: 430, y: 120, label: 'J2' },
  { x: 620, y: 120, label: 'J3' },
]

const VALVES = [
  { x: 185, y: 120 },
  { x: 380, y: 120 },
  { x: 565, y: 120 },
  { x: 330, y: 170 },
]

const SENSOR_NODES = [
  { x: 145, y: 120, label: 'FL-A1', active: true },
  { x: 295, y: 120, label: 'FL-B1', active: true },
  { x: 480, y: 120, label: 'FL-C1', active: true },
  { x: 660, y: 95, label: 'VM-D1', active: false },
]

/**
 * Reusable 3D-styled SVG pipeline schematic.
 * This remains a pipeline schematic layout, not a geographically scaled GIS map.
 * Existing segment codes, coordinates, status colours and selection behavior
 * are intentionally preserved.
 */
export function PipelineSchematic({
  zones,
  segments,
  title = 'Pipeline Network Schematic',
  subtitle = 'Pipeline schematic layout (not a geographic map). Click any segment to inspect.',
  onSelectSegment,
}: PipelineSchematicProps) {
  const [selectedCode, setSelectedCode] = useState<string>('PL-C1')

  const segmentByCode = new Map(segments.map((seg) => [seg.code, seg]))
  const zoneById = new Map(zones.map((zone) => [zone.id, zone]))

  const selectedSegment = segmentByCode.get(selectedCode) ?? segments[0]
  const selectedZone = selectedSegment
    ? zoneById.get(selectedSegment.zoneId)
    : undefined

  const handleSelect = (code: string) => {
    setSelectedCode(code)
    const seg = segmentByCode.get(code)
    if (seg && onSelectSegment) onSelectSegment(seg)
  }

  return (
    <SectionCard
      title={title}
      subtitle={subtitle}
      badge={<StatusBadge tone="neutral">Network Schematic</StatusBadge>}
    >
      <div className="schematic-shell pipeline-3d-shell">
        <svg
          className="schematic-svg pipeline-3d-svg"
          viewBox="0 0 760 265"
          role="img"
          aria-label="Schematic diagram of underground pipeline network across Zones A, B, C, and D"
        >
          <defs>
            <linearGradient id="resoleank-pipeline-canvas" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--pipeline-canvas-top)" />
              <stop offset="100%" stopColor="var(--pipeline-canvas-bottom)" />
            </linearGradient>

            <pattern
              id="resoleank-pipeline-grid"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="var(--pipeline-grid)"
                strokeWidth="1"
              />
            </pattern>

            <linearGradient id="resoleank-pipe-metal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--pipeline-metal-top)" />
              <stop offset="38%" stopColor="var(--pipeline-metal-mid)" />
              <stop offset="100%" stopColor="var(--pipeline-metal-bottom)" />
            </linearGradient>

            <linearGradient id="resoleank-node-metal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--pipeline-node-top)" />
              <stop offset="100%" stopColor="var(--pipeline-node-bottom)" />
            </linearGradient>

            <filter id="resoleank-pipe-shadow" x="-30%" y="-50%" width="160%" height="220%">
              <feGaussianBlur stdDeviation="2.2" />
            </filter>
          </defs>

          {/* Themed engineering canvas and grid */}
          <rect
            className="pipeline-canvas-base"
            width="760"
            height="265"
            rx="9"
            fill="url(#resoleank-pipeline-canvas)"
          />
          <rect
            width="760"
            height="265"
            rx="9"
            fill="url(#resoleank-pipeline-grid)"
          />

          {/* Original zone boundaries and labels */}
          <g className="pipeline-zone-layer" fontSize="11" fontWeight="650">
            <rect className="pipeline-zone-card" x="36" y="26" width="192" height="214" rx="10" />
            <text x="50" y="45">ZONE A · Intake</text>

            <rect className="pipeline-zone-card" x="248" y="26" width="170" height="214" rx="10" />
            <text x="262" y="45">ZONE B · Central</text>

            <rect className="pipeline-zone-card" x="438" y="26" width="170" height="214" rx="10" />
            <text x="452" y="45">ZONE C · South</text>

            <rect className="pipeline-zone-card" x="626" y="26" width="112" height="214" rx="10" />
            <text x="638" y="45">ZONE D · East</text>
          </g>

          {/* Pipeline edges: shadow, metallic casing, status core and moving highlight */}
          {SCHEMATIC_EDGES.map((edge) => {
            const seg = segmentByCode.get(edge.segmentCode)
            const status: PipelineHealthStatus = seg?.status ?? 'normal'
            const strokeColor = STATUS_COLOR[status]
            const isSelected = edge.segmentCode === selectedCode
            const midX = (edge.x1 + edge.x2) / 2
            const midY = (edge.y1 + edge.y2) / 2
            const pipeWidth = edge.isMain ? 8.5 : 6.5

            return (
              <g
                key={edge.segmentCode}
                className={`pipeline-edge pipeline-edge-${status}${isSelected ? ' is-selected' : ''}`}
                data-status={status}
                onClick={() => handleSelect(edge.segmentCode)}
                role="button"
                tabIndex={0}
                aria-label={`Pipeline segment ${edge.segmentCode}, status ${status}`}
                aria-pressed={isSelected}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    handleSelect(edge.segmentCode)
                  }
                }}
              >
                {/* Soft shadow below the pipe gives it lift from the canvas. */}
                <line
                  className="pipeline-edge-shadow"
                  x1={edge.x1}
                  y1={edge.y1 + 3}
                  x2={edge.x2}
                  y2={edge.y2 + 3}
                  strokeWidth={pipeWidth + 5}
                />

                {/* Dark casing creates the cylindrical outer edge. */}
                <line
                  className="pipeline-edge-casing"
                  x1={edge.x1}
                  y1={edge.y1}
                  x2={edge.x2}
                  y2={edge.y2}
                  strokeWidth={pipeWidth + 3}
                />

                {/* Original status colour remains the centre of each pipe. */}
                <line
                  className="pipeline-edge-core"
                  x1={edge.x1}
                  y1={edge.y1}
                  x2={edge.x2}
                  y2={edge.y2}
                  stroke={strokeColor}
                  strokeWidth={pipeWidth}
                />

                {/* Narrow specular highlight suggests a rounded metal surface. */}
                <line
                  className="pipeline-edge-highlight"
                  x1={edge.x1}
                  y1={edge.y1 - 1.5}
                  x2={edge.x2}
                  y2={edge.y2 - 1.5}
                  strokeWidth={edge.isMain ? 2.1 : 1.6}
                />

                {/* Subtle moving glint is visual decoration, not live telemetry. */}
                <line
                  className="pipeline-edge-flow"
                  x1={edge.x1}
                  y1={edge.y1}
                  x2={edge.x2}
                  y2={edge.y2}
                  strokeWidth={edge.isMain ? 2.1 : 1.7}
                />

                {/* Selection halo */}
                {isSelected && (
                  <line
                    className="pipeline-edge-selection"
                    x1={edge.x1}
                    y1={edge.y1}
                    x2={edge.x2}
                    y2={edge.y2}
                    stroke={strokeColor}
                    strokeWidth={edge.isMain ? 19 : 15}
                  />
                )}

                {/* Wide transparent hit area preserves easy segment selection. */}
                <line
                  x1={edge.x1}
                  y1={edge.y1}
                  x2={edge.x2}
                  y2={edge.y2}
                  stroke="transparent"
                  strokeWidth="22"
                  pointerEvents="stroke"
                />

                <text
                  className="pipeline-segment-label"
                  x={midX + (edge.x1 === edge.x2 ? 12 : 0)}
                  y={midY + (edge.y1 === edge.y2 ? -14 : 4)}
                  textAnchor={edge.x1 === edge.x2 ? 'start' : 'middle'}
                  fontSize="10"
                  fontWeight="750"
                >
                  {edge.segmentCode}
                </text>
              </g>
            )
          })}

          {/* Original valve locations, now rendered as layered valve bodies. */}
          {VALVES.map((valve, index) => (
            <g
              key={`valve-${index}`}
              className="pipeline-valve"
              transform={`translate(${valve.x}, ${valve.y})`}
              aria-label={`Valve ${index + 1}`}
            >
              <ellipse className="pipeline-valve-shadow" cy="4" rx="8" ry="3.5" />
              <polygon points="-7,-7 7,7 7,-7 -7,7" className="pipeline-valve-body" />
              <polygon points="-4.5,-4.5 4.5,4.5 4.5,-4.5 -4.5,4.5" className="pipeline-valve-highlight" />
              <circle r="1.7" className="pipeline-valve-centre" />
            </g>
          ))}

          {/* Original sensor node positions and labels. */}
          {SENSOR_NODES.map((node) => (
            <g
              key={node.label}
              className={`pipeline-sensor-node${node.active ? ' is-active' : ' is-inactive'}`}
              transform={`translate(${node.x}, ${node.y})`}
            >
              {node.active && <circle className="pipeline-sensor-pulse" r="12" />}
              <circle
                className="pipeline-sensor-halo"
                r="10.5"
                fill={node.active ? '#38A9DA' : '#DCE6EC'}
              />
              <circle
                className="pipeline-sensor-core"
                r="7.5"
                fill={node.active ? '#38A9DA' : '#DCE6EC'}
              />
              <circle className="pipeline-sensor-glint" cx="-2.2" cy="-2.5" r="2" />
              <text className="pipeline-node-label" y="22" textAnchor="middle" fontSize="9.5" fontWeight="650">
                {node.label}
              </text>
            </g>
          ))}

          {/* Original junction positions and identifiers. */}
          {JUNCTIONS.map((junction) => (
            <g
              key={junction.label}
              className="pipeline-junction"
              transform={`translate(${junction.x}, ${junction.y})`}
            >
              <circle className="pipeline-junction-shadow" cy="3" r="11" />
              <circle className="pipeline-junction-outer" r="10.5" />
              <circle className="pipeline-junction-inner" r="8.1" />
              <text y="3.2" textAnchor="middle" fontSize="8.5" fontWeight="800">
                {junction.label}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {selectedSegment ? (
        <div className="schematic-detail-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="mono-id">{selectedSegment.code}</span>
            <strong>{selectedSegment.name}</strong>
            <span className="text-muted">
              {selectedZone?.name ?? '—'} · {selectedSegment.lengthMeters} m · Ø
              {selectedSegment.diameterMm} mm {selectedSegment.material}
            </span>
          </div>
          <StatusBadge
            tone={
              selectedSegment.status === 'critical'
                ? 'critical'
                : selectedSegment.status === 'suspected'
                  ? 'warning'
                  : 'normal'
            }
          >
            {selectedSegment.status === 'critical'
              ? 'Critical'
              : selectedSegment.status === 'suspected'
                ? 'Suspected'
                : 'Normal'}
          </StatusBadge>
        </div>
      ) : null}

      <div className="schematic-legend">
        <div className="legend-group">
          <span className="legend-item">
            <span className="legend-line" style={{ background: '#16BFA5' }} />
            Normal
          </span>
          <span className="legend-item">
            <span className="legend-line" style={{ background: '#F2B84B' }} />
            Suspected
          </span>
          <span className="legend-item">
            <span className="legend-line" style={{ background: '#E95763' }} />
            Critical
          </span>
          <span className="legend-item">
            <span className="legend-dot" style={{ background: '#38A9DA' }} />
            Sensor Node
          </span>
          <span className="legend-item">
            <span
              style={{
                width: 9,
                height: 9,
                borderRadius: '50%',
                border: '2px solid #122B3A',
                background: '#FFFFFF',
              }}
            />
            Junction / Valve
          </span>
        </div>
        <span style={{ fontWeight: 600, fontSize: 11 }}>PIPELINE SCHEMATIC</span>
      </div>
    </SectionCard>
  )
}

export default PipelineSchematic

