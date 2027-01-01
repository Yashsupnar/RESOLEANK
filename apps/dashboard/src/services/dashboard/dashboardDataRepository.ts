import { dashboardSnapshot } from '../../data/dashboard/dashboardData'
import type { DashboardRepository } from './dashboardRepository'

export const dashboardDataRepository: DashboardRepository = {
  async getSnapshot() {
    return dashboardSnapshot
  },
  async getZones() {
    return dashboardSnapshot.zones
  },
  async getSegments() {
    return dashboardSnapshot.segments
  },
  async getDevices() {
    return dashboardSnapshot.devices
  },
  async getSensorMeasurements() {
    return dashboardSnapshot.sensorMeasurements
  },
  async getAlerts() {
    return dashboardSnapshot.alerts
  },
  async getRoverStatus() {
    return dashboardSnapshot.roverStatus
  },
  async getInspections() {
    return dashboardSnapshot.inspections
  },
  async getMaintenanceRecords() {
    return dashboardSnapshot.maintenanceRecords
  },
  async getTrendSeries(range) {
    return dashboardSnapshot.trendSeries[range]
  },
}

/**
 * Active repository provider. Swap this export when Firebase is configured.
 */
export const dashboardRepository: DashboardRepository = dashboardDataRepository
