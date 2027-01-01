import { useEffect, useState } from 'react'
import { onValue, ref } from 'firebase/database'
import { Droplets, Gauge } from 'lucide-react'

import { database } from '../../../lib/firebase'
import { StatusBadge } from '../../../components/ui/StatusBadge'
import type { SensorMeasurement } from '../../../types/dashboard'

interface LiveSensorSummaryProps {
  measurements: SensorMeasurement[]
  liveEnabled: boolean
}

interface FlowMonitoringData {
  sensor1?: unknown
  sensor2?: unknown
  sensor3?: unknown
  status?: unknown
  difference?: unknown
}

type ConnectionState =
  | 'connecting'
  | 'live'
  | 'empty'
  | 'error'
  | 'paused'

const FLOW_SENSORS = [
  { key: 'sensor1' as const, label: 'Flow Sensor 1' },
  { key: 'sensor2' as const, label: 'Flow Sensor 2' },
  { key: 'sensor3' as const, label: 'Flow Sensor 3' },
]

function getNumericValue(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value
  }

  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
  }

  return null
}

function PressureSimulation({
  flowData,
  connectionState,
  measurements,
}: {
  flowData: FlowMonitoringData | null
  connectionState: ConnectionState
  measurements: SensorMeasurement[]
}) {
  const sensorValues = [
    getNumericValue(flowData?.sensor1),
    getNumericValue(flowData?.sensor2),
    getNumericValue(flowData?.sensor3),
  ]

  const availableValues = sensorValues.filter(
    (value): value is number => value !== null,
  )

  const averageFlow =
    availableValues.length > 0
      ? availableValues.reduce((sum, value) => sum + value, 0) /
      availableValues.length
      : 0

  const flowDetected = availableValues.some(
    (value) => value > 0,
  )

  const firebaseStatus =
    typeof flowData?.status === 'string'
      ? flowData.status.toUpperCase()
      : ''

  const suspectedLeak =
    /LEAK|SUSPECT|WARNING|CRITICAL/.test(firebaseStatus)

  // Illustrative pressure model only.
  // This is not a physical pressure sensor reading.
  const normalPressure = 1 + averageFlow * 0.008

  const difference = getNumericValue(flowData?.difference) ?? 0

  const pressureDrop = suspectedLeak
    ? 0.35 + Math.min(Math.abs(difference) * 0.01, 0.5)
    : 0

  const simulatedPressure = Math.max(
    0,
    normalPressure - pressureDrop,
  )

  const pressureMeasurement = measurements.find(
    (item) => item.sensorType === 'pressure',
  )

  const pressureUnit = pressureMeasurement?.unit ?? 'bar'

  let pressureLabel = 'Waiting for flow'
  let badgeTone: 'neutral' | 'info' | 'warning' | 'critical' = 'neutral'
  let badgeText = 'WAITING FOR FLOW'
  let footerText = 'Pressure simulation inactive'

  if (connectionState === 'connecting') {
    pressureLabel = 'Connecting...'
    badgeText = 'CONNECTING'
    badgeTone = 'neutral'
    footerText = 'Waiting for Firebase readings'
  } else if (connectionState === 'error') {
    pressureLabel = 'Unavailable'
    badgeText = 'CONNECTION ERROR'
    badgeTone = 'critical'
    footerText = 'Firebase readings unavailable'
  } else if (connectionState === 'empty') {
    pressureLabel = 'No data'
    badgeText = 'NO DATA'
    badgeTone = 'neutral'
    footerText = 'Waiting for ESP32 data'
  } else if (connectionState === 'paused') {
    pressureLabel = flowDetected
      ? simulatedPressure.toFixed(2)
      : 'Paused'
    badgeText = 'LIVE PAUSED'
    badgeTone = 'neutral'
    footerText = 'Last value retained; ESP32 upload paused'
  } else if (flowDetected && suspectedLeak) {
    pressureLabel = simulatedPressure.toFixed(2)
    badgeText = 'LEAK SCENARIO'
    badgeTone = 'warning'
    footerText = 'Simulated pressure reduction'
  } else if (flowDetected) {
    pressureLabel = simulatedPressure.toFixed(2)
    badgeText = 'SIMULATED'
    badgeTone = 'info'
    footerText = 'Derived from live flow readings'
  }

  return (
    <article className="sensor-reading-card">
      <div className="sensor-reading-header">
        <span className="sensor-reading-name">
          <Gauge
            size={16}
            color="var(--color-primary-dark)"
            aria-hidden="true"
          />
          Pressure
        </span>

        <StatusBadge tone={badgeTone}>
          {badgeText}
        </StatusBadge>
      </div>

      <div className="sensor-reading-value-row">
        {flowDetected &&
          (connectionState === 'live' ||
            connectionState === 'paused') ? (
          <>
            <span className="sensor-reading-value">
              {pressureLabel}
            </span>

            <span className="sensor-reading-unit">
              {pressureUnit}
            </span>
          </>
        ) : (
          <span className="sensor-reading-value is-muted">
            {pressureLabel}
          </span>
        )}
      </div>

      <div className="sensor-reading-foot">
        <span>{footerText}</span>

        <span
          style={{
            fontWeight: 700,
            fontSize: 10,
            color: 'var(--color-info)',
            whiteSpace: 'nowrap',
          }}
        >
          SIMULATED
        </span>
      </div>
    </article>
  )
}

export function LiveSensorSummary({
  measurements,
  liveEnabled,
}: LiveSensorSummaryProps) {
  const [flowData, setFlowData] =
    useState<FlowMonitoringData | null>(null)

  const [connectionState, setConnectionState] =
    useState<ConnectionState>('connecting')

  // Subscribe only while ESP32 live upload is enabled.
  // When OFF, unsubscribe and retain the last received values.
  useEffect(() => {
    if (!liveEnabled) {
      setConnectionState('paused')
      return
    }

    let active = true

    setConnectionState('connecting')

    const flowMonitoringRef = ref(database, 'flowMonitoring')

    const unsubscribe = onValue(
      flowMonitoringRef,
      (snapshot) => {
        if (!active) return

        if (!snapshot.exists()) {
          setFlowData(null)
          setConnectionState('empty')
          return
        }

        const raw: unknown = snapshot.val()

        if (
          typeof raw !== 'object' ||
          raw === null ||
          Array.isArray(raw)
        ) {
          setFlowData(null)
          setConnectionState('error')
          return
        }

        setFlowData(raw as FlowMonitoringData)
        setConnectionState('live')
      },
      (error) => {
        if (!active) return

        console.error('Flow sensor Firebase error:', error)

        setConnectionState('error')
      },
    )

    return () => {
      active = false
      unsubscribe()
    }
  }, [liveEnabled])

  return (
    <section
      className="sensor-strip-grid"
      aria-label="Sensor measurement summary"
    >
      {/* THREE ACTUAL FIREBASE FLOW SENSORS */}
      {FLOW_SENSORS.map((sensor) => {
        const rawValue = getNumericValue(
          flowData?.[sensor.key],
        )

        return (
          <article
            key={sensor.key}
            className="sensor-reading-card"
          >
            <div className="sensor-reading-header">
              <span className="sensor-reading-name">
                <Droplets
                  size={16}
                  color={
                    connectionState === 'live'
                      ? 'var(--color-primary-dark)'
                      : 'var(--color-text-muted)'
                  }
                  aria-hidden="true"
                />

                {sensor.label}
              </span>

              <StatusBadge
                tone={
                  connectionState === 'live'
                    ? 'normal'
                    : connectionState === 'error'
                      ? 'critical'
                      : connectionState === 'connecting'
                        ? 'info'
                        : 'neutral'
                }
              >
                {connectionState === 'live'
                  ? 'Live'
                  : connectionState === 'connecting'
                    ? 'Connecting'
                    : connectionState === 'error'
                      ? 'Unavailable'
                      : connectionState === 'paused'
                        ? 'Paused'
                        : 'No data'}
              </StatusBadge>
            </div>

            <div className="sensor-reading-value-row">
              {rawValue !== null ? (
                <>
                  <span className="sensor-reading-value">
                    {rawValue.toFixed(1)}
                  </span>

                  <span className="sensor-reading-unit">
                    L/min
                  </span>
                </>
              ) : (
                <span className="sensor-reading-value is-muted">
                  Unavailable
                </span>
              )}
            </div>

            <div className="sensor-reading-foot">
              <span>Firebase Realtime Database</span>

              <span
                style={{
                  fontWeight: 600,
                  fontSize: 11,
                }}
              >
                {connectionState === 'live'
                  ? 'LIVE DATA'
                  : connectionState === 'paused'
                    ? 'LIVE PAUSED'
                    : 'AWAITING DATA'}
              </span>
            </div>
          </article>
        )
      })}

      {/* SIMULATED PRESSURE LINKED TO LIVE FLOW */}
      <PressureSimulation
        flowData={flowData}
        connectionState={connectionState}
        measurements={measurements}
      />
    </section>
  )
}