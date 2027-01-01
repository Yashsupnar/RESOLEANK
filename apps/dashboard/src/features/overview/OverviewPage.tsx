import { useEffect, useMemo, useState } from 'react'
import { onValue, ref } from 'firebase/database'
import { useOutletContext } from 'react-router'
import { dashboardRepository } from '../../services/dashboard/dashboardDataRepository'
import { database } from '../../lib/firebase'
import type { DashboardSnapshot } from '../../types/dashboard'
import { AlertPanel } from './components/AlertPanel'
import { InvestigationQueue } from './components/InvestigationQueue'
import { KPISection } from './components/KPISection'
import { LiveSensorSummary } from './components/LiveSensorSummary'
import { PipelineSchematic } from './components/PipelineSchematic'
import { RoverPanel } from './components/RoverPanel'
import { SensorTrends } from './components/SensorTrends'

interface OutletContextValue {
  searchQuery?: string
}

export function OverviewPage() {
  const { searchQuery = '' } = useOutletContext<OutletContextValue>()
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null)
  const [liveEnabled, setLiveEnabled] = useState(true)

  useEffect(() => {
    let active = true

    dashboardRepository.getSnapshot().then((data) => {
      if (active) setSnapshot(data)
    })

    return () => {
      active = false
    }
  }, [])

  // Read the same ESP32 live-upload setting used by Sensor Monitoring.
  // If the setting has not been created in Firebase yet, default to ON.
  useEffect(() => {
    const controlReference = ref(database, 'deviceControl/liveEnabled')

    const unsubscribe = onValue(
      controlReference,
      (controlSnapshot) => {
        if (!controlSnapshot.exists()) {
          setLiveEnabled(true)
          return
        }

        const value: unknown = controlSnapshot.val()
        if (typeof value === 'boolean') {
          setLiveEnabled(value)
        } else {
          console.error(
            'Invalid Firebase deviceControl/liveEnabled value. Expected true or false.',
          )
          setLiveEnabled(true)
        }
      },
      (error) => {
        console.error('Unable to read ESP32 live-upload setting:', error)
      },
    )

    return () => unsubscribe()
  }, [])

  const filteredAlerts = useMemo(() => {
    if (!snapshot) return []

    const q = searchQuery.trim().toLowerCase()

    if (!q) return snapshot.alerts

    return snapshot.alerts.filter(
      (alert) =>
        alert.id.toLowerCase().includes(q) ||
        alert.zoneName.toLowerCase().includes(q) ||
        alert.segmentCode.toLowerCase().includes(q) ||
        alert.signalType.toLowerCase().includes(q) ||
        alert.evidence.toLowerCase().includes(q),
    )
  }, [snapshot, searchQuery])

  if (!snapshot) {
    return (
      <div className="empty-state">
        <p>Loading RESOLEANK dashboard…</p>
      </div>
    )
  }

  return (
    <>
      <KPISection
        segments={snapshot.segments}
        devices={snapshot.devices}
        alerts={snapshot.alerts}
        roverStatus={snapshot.roverStatus}
      />

      <LiveSensorSummary
        measurements={snapshot.sensorMeasurements}
        liveEnabled={liveEnabled}
      />

      <div className="overview-main-grid">
        <PipelineSchematic
          zones={snapshot.zones}
          segments={snapshot.segments}
        />
        <AlertPanel alerts={filteredAlerts} />
      </div>

      <div className="overview-secondary-grid">
        <SensorTrends seriesByRange={snapshot.trendSeries} />
        <RoverPanel rover={snapshot.roverStatus} />
      </div>

      <InvestigationQueue alerts={filteredAlerts} />
    </>
  )
}

export default OverviewPage
