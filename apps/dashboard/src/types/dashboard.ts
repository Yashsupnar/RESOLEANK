export type DataSourceTag = 'PRELOADED_DATA'

export type PipelineHealthStatus = 'normal' | 'suspected' | 'critical'

export type SeverityLevel = 'info' | 'warning' | 'critical'

export type InvestigationStatus =
  | 'open'
  | 'triage'
  | 'in_progress'
  | 'resolved'

export type DeviceOnlineStatus = 'online' | 'offline' | 'unconfigured'

export type SensorType = 'flow_rate' | 'pressure' | 'acoustic'

export type TimeRangeKey = 'Live' | '1H' | '6H' | '24H'

export interface Zone {
  id: string
  name: string
  sectorCode: string
  description: string
  status: PipelineHealthStatus
  segmentCount: number
  lengthMeters: number
  dataSource: DataSourceTag
}

export interface PipelineSegment {
  id: string
  code: string
  name: string
  zoneId: string
  lengthMeters: number
  diameterMm: number
  material: string
  status: PipelineHealthStatus
  lastAssessedAt: string | null
  valveCount: number
  sensorNodeIds: string[]
  dataSource: DataSourceTag
}

export interface Device {
  id: string
  name: string
  model: string
  role: 'flow_sensor' | 'pressure_sensor' | 'acoustic_sensor' | 'gateway' | 'valve_monitor'
  zoneId: string
  segmentId: string | null
  status: DeviceOnlineStatus
  configured: boolean
  lastSeenAt: string | null
  batteryPercent: number | null
  firmwareVersion: string
  dataSource: DataSourceTag
}

export interface SensorMeasurement {
  id: string
  sensorType: SensorType
  label: string
  unit: string
  configured: boolean
  deviceId: string | null
  zoneId: string | null
  value: number | null
  baselineValue: number | null
  deltaPercent: number | null
  status: PipelineHealthStatus | 'unconfigured'
  timestamp: string | null
  dataSource: DataSourceTag
}

export interface SensorTrendPoint {
  time: string
  flowRate: number | null
  pressure: number | null
  acoustic: number | null
}

export interface SensorTrendSeries {
  range: TimeRangeKey
  configuredSensors: Record<SensorType, boolean>
  units: Record<SensorType, string>
  points: SensorTrendPoint[]
  dataSource: DataSourceTag
}

export interface Alert {
  id: string
  zoneId: string
  zoneName: string
  segmentId: string
  segmentCode: string
  signalType: string
  severity: SeverityLevel
  timestamp: string
  investigationStatus: InvestigationStatus
  evidence: string
  confidencePercent: number
  notes: string
  dataSource: DataSourceTag
}

export interface RoverStatus {
  id: string
  name: string
  prototypeType: 'tethered'
  availability: 'available' | 'deployed' | 'standby' | 'offline'
  connectionStatus: 'connected' | 'disconnected' | 'bench_ready'
  tetherLengthMeters: number | null
  lastInspectionAt: string | null
  lastInspectionZone: string | null
  batteryOrPowerSource: string
  cameraStatus: 'standby' | 'ready' | 'offline'
  latestImageLabel: string | null
  dataSource: DataSourceTag
}

export interface Inspection {
  id: string
  roverId: string
  zoneId: string
  zoneName: string
  segmentCode: string
  startedAt: string
  durationMinutes: number | null
  status: 'scheduled' | 'completed' | 'in_review'
  operator: string
  summary: string
  findingsCount: number
  dataSource: DataSourceTag
}

export interface MaintenanceRecord {
  id: string
  title: string
  zoneId: string
  zoneName: string
  segmentCode: string
  priority: SeverityLevel
  status: 'scheduled' | 'in_progress' | 'completed' | 'pending_review'
  assignedTo: string
  scheduledFor: string
  category: 'valve_service' | 'sensor_calibration' | 'pipe_repair' | 'rover_check'
  notes: string
  dataSource: DataSourceTag
}

export interface DashboardSnapshot {
  isPreloadedData: true
  generatedAt: string
  zones: Zone[]
  segments: PipelineSegment[]
  devices: Device[]
  sensorMeasurements: SensorMeasurement[]
  alerts: Alert[]
  roverStatus: RoverStatus
  inspections: Inspection[]
  maintenanceRecords: MaintenanceRecord[]
  trendSeries: Record<TimeRangeKey, SensorTrendSeries>
}
