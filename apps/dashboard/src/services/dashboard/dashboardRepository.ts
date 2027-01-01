import type {
  Alert,
  DashboardSnapshot,
  Device,
  Inspection,
  MaintenanceRecord,
  PipelineSegment,
  RoverStatus,
  SensorMeasurement,
  SensorTrendSeries,
  TimeRangeKey,
  Zone,
} from '../../types/dashboard'

/**
 * Data access contract for RESOLEANK dashboard views.
 * Firebase or REST implementations can satisfy this interface later
 * without changing UI components.
 */
export interface DashboardRepository {
  getSnapshot(): Promise<DashboardSnapshot>
  getZones(): Promise<Zone[]>
  getSegments(): Promise<PipelineSegment[]>
  getDevices(): Promise<Device[]>
  getSensorMeasurements(): Promise<SensorMeasurement[]>
  getAlerts(): Promise<Alert[]>
  getRoverStatus(): Promise<RoverStatus>
  getInspections(): Promise<Inspection[]>
  getMaintenanceRecords(): Promise<MaintenanceRecord[]>
  getTrendSeries(range: TimeRangeKey): Promise<SensorTrendSeries>
}
