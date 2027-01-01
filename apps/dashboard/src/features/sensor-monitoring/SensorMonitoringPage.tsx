import { useEffect, useState } from 'react'
import {
  limitToLast,
  onValue,
  query,
  ref,
  set,
} from 'firebase/database'

import { database } from '../../lib/firebase'
import { SectionCard } from '../../components/ui/SectionCard'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { dashboardRepository } from '../../services/dashboard/dashboardDataRepository'

import type {
  Device,
  DeviceOnlineStatus,
  SensorMeasurement,
} from '../../types/dashboard'

import { LiveSensorSummary } from '../overview/components/LiveSensorSummary'

const ROLE_LABELS: Record<Device['role'], string> = {
  flow_sensor: 'Flow Sensor',
  pressure_sensor: 'Pressure Sensor',
  acoustic_sensor: 'Additional Device',
  gateway: 'Field Gateway',
  valve_monitor: 'Valve Monitor',
}

interface FlowMonitoringData {
  sensor1?: unknown
  sensor2?: unknown
  sensor3?: unknown
  outletFlow?: unknown
  difference?: unknown
  status?: unknown
  uptimeMs?: unknown
}

interface FlowHistoryRecord {
  id: string
  timestamp?: unknown
  sensor1?: unknown
  sensor2?: unknown
  sensor3?: unknown
  outletFlow?: unknown
  difference?: unknown
  status?: unknown
  uptimeMs?: unknown
}

type FirebaseReadState =
  | 'connecting'
  | 'received'
  | 'empty'
  | 'error'
  | 'paused'

const HISTORY_LIMIT = 50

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

function formatFlow(value: unknown): string {
  const number = getNumericValue(value)
  return number === null ? '—' : number.toFixed(2)
}

function formatUptime(value: unknown): string {
  const milliseconds = getNumericValue(value)

  if (milliseconds === null || milliseconds < 0) return '—'

  const totalSeconds = Math.floor(milliseconds / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (days > 0) return `${days}d ${hours}h`
  if (hours > 0) return `${hours}h ${minutes}m`
  if (minutes > 0) return `${minutes}m ${seconds}s`

  return `${seconds}s`
}

function getTimestampMillis(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value
  }

  if (typeof value === 'string') {
    const parsed = new Date(value).getTime()
    return Number.isFinite(parsed) ? parsed : null
  }

  return null
}

function formatHistoryTimestamp(value: unknown): string {
  const milliseconds = getTimestampMillis(value)

  if (milliseconds === null) return 'Timestamp unavailable'

  return new Date(milliseconds).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function getFirebaseBadge(state: FirebaseReadState) {
  switch (state) {
    case 'received':
      return <StatusBadge tone="normal">Connected</StatusBadge>

    case 'connecting':
      return <StatusBadge tone="info">Connecting</StatusBadge>

    case 'empty':
      return <StatusBadge tone="warning">No Data</StatusBadge>

    case 'paused':
      return <StatusBadge tone="neutral">Live Upload Paused</StatusBadge>

    case 'error':
      return <StatusBadge tone="critical">Connection Error</StatusBadge>
  }
}

function getHistoryStatusTone(status: unknown) {
  if (typeof status !== 'string') return 'neutral' as const

  const value = status.toUpperCase()

  if (value.includes('LEAK')) return 'critical' as const
  if (value.includes('IMBALANCE')) return 'warning' as const
  if (value === 'NORMAL') return 'normal' as const
  if (value === 'NO FLOW') return 'neutral' as const

  return 'neutral' as const
}

function FlowMetric({
  label,
  value,
  unit,
}: {
  label: string
  value: string
  unit?: string
}) {
  return (
    <div
      style={{
        minWidth: 0,
        padding: 16,
        borderRadius: 12,
        border: '1px solid var(--color-border)',
        background: 'var(--color-bg-card)',
      }}
    >
      <div
        style={{
          color: 'var(--color-text-secondary)',
          fontSize: 12,
          fontWeight: 600,
          marginBottom: 10,
        }}
      >
        {label}
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'baseline',
          gap: 5,
        }}
      >
        <span
          style={{
            color: 'var(--color-text-primary)',
            fontSize: 25,
            fontWeight: 700,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {value}
        </span>

        {unit && (
          <span
            style={{
              color: 'var(--color-text-muted)',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {unit}
          </span>
        )}
      </div>
    </div>
  )
}

export function SensorMonitoringPage() {
  const [devices, setDevices] = useState<Device[]>([])
  const [measurements, setMeasurements] = useState<SensorMeasurement[]>([])

  const [statusFilter, setStatusFilter] = useState<
    'all' | DeviceOnlineStatus
  >('all')

  const [flowData, setFlowData] =
    useState<FlowMonitoringData | null>(null)

  const [firebaseReadState, setFirebaseReadState] =
    useState<FirebaseReadState>('connecting')

  const [firebaseError, setFirebaseError] = useState('')

  // ESP32 live-upload control.
  const [liveEnabled, setLiveEnabled] = useState(true)
  const [controlLoaded, setControlLoaded] = useState(false)
  const [controlSaving, setControlSaving] = useState(false)
  const [controlError, setControlError] = useState('')

  // Historical reading state.
  const [historyRecords, setHistoryRecords] =
    useState<FlowHistoryRecord[]>([])

  const [historyState, setHistoryState] =
    useState<FirebaseReadState>('connecting')

  const [historyError, setHistoryError] = useState('')

  // Load existing device configuration.
  useEffect(() => {
    let active = true

    dashboardRepository
      .getSnapshot()
      .then((snapshot) => {
        if (!active) return

        setDevices(snapshot.devices)
        setMeasurements(snapshot.sensorMeasurements)
      })
      .catch((error) => {
        console.error('Unable to load device registry:', error)
      })

    return () => {
      active = false
    }
  }, [])

  // Read the live-upload control setting from Firebase.
  useEffect(() => {
    const controlReference = ref(
      database,
      'deviceControl/liveEnabled',
    )

    const unsubscribe = onValue(
      controlReference,
      (snapshot) => {
        if (snapshot.exists()) {
          const value: unknown = snapshot.val()

          if (typeof value === 'boolean') {
            setLiveEnabled(value)
          } else {
            setControlError(
              'Invalid live-control value in Firebase. Expected true or false.',
            )
          }
        } else {
          // Default to ON until an operator changes the switch.
          setLiveEnabled(true)
        }

        setControlLoaded(true)
        setControlError('')
      },
      (error) => {
        console.error('Firebase live-control read error:', error)
        setControlError(error.message)
        setControlLoaded(true)
      },
    )

    return () => {
      unsubscribe()
    }
  }, [])

  // Change the ESP32 live-upload setting.
  async function handleLiveToggle() {
    if (!controlLoaded || controlSaving) return

    const nextValue = !liveEnabled

    setControlSaving(true)
    setControlError('')

    try {
      await set(
        ref(database, 'deviceControl/liveEnabled'),
        nextValue,
      )

      setLiveEnabled(nextValue)
    } catch (error) {
      console.error('Unable to update ESP32 live-upload setting:', error)

      setControlError(
        error instanceof Error
          ? error.message
          : 'Unable to update the live-upload setting.',
      )
    } finally {
      setControlSaving(false)
    }
  }

  // Listen to latest ESP32 readings only while live upload is ON.
  // When OFF, keep the last displayed values without receiving updates.
  useEffect(() => {
    if (!controlLoaded) return

    if (!liveEnabled) {
      setFirebaseReadState('paused')
      setFirebaseError('')
      return
    }

    let active = true

    setFirebaseReadState('connecting')

    const flowMonitoringRef = ref(database, 'flowMonitoring')

    const unsubscribe = onValue(
      flowMonitoringRef,
      (snapshot) => {
        if (!active) return

        if (!snapshot.exists()) {
          setFlowData(null)
          setFirebaseReadState('empty')
          setFirebaseError('')
          return
        }

        const value: unknown = snapshot.val()

        if (
          typeof value !== 'object' ||
          value === null ||
          Array.isArray(value)
        ) {
          setFlowData(null)
          setFirebaseReadState('error')
          setFirebaseError('Unexpected Firebase data format.')
          return
        }

        setFlowData(value as FlowMonitoringData)
        setFirebaseReadState('received')
        setFirebaseError('')
      },
      (error) => {
        if (!active) return

        console.error('Firebase monitoring error:', error)

        setFirebaseReadState('error')
        setFirebaseError(error.message)
      },
    )

    return () => {
      active = false
      unsubscribe()
    }
  }, [controlLoaded, liveEnabled])

  // History stays active whether live upload is ON or OFF.
  // Firebase receives a new history record every 10 seconds from the ESP32.
  useEffect(() => {
    let active = true

    const historyReference = ref(database, 'flowHistory')

    const recentHistoryQuery = query(
      historyReference,
      limitToLast(HISTORY_LIMIT),
    )

    const unsubscribe = onValue(
      recentHistoryQuery,
      (snapshot) => {
        if (!active) return

        if (!snapshot.exists()) {
          setHistoryRecords([])
          setHistoryState('empty')
          setHistoryError('')
          return
        }

        const records: FlowHistoryRecord[] = []

        snapshot.forEach((childSnapshot) => {
          const value: unknown = childSnapshot.val()

          if (
            childSnapshot.key &&
            typeof value === 'object' &&
            value !== null &&
            !Array.isArray(value)
          ) {
            records.push({
              id: childSnapshot.key,
              ...(value as Omit<FlowHistoryRecord, 'id'>),
            })
          }
        })

        records.sort((a, b) => {
          const timeA = getTimestampMillis(a.timestamp) ?? 0
          const timeB = getTimestampMillis(b.timestamp) ?? 0
          return timeB - timeA
        })

        setHistoryRecords(records)
        setHistoryState('received')
        setHistoryError('')
      },
      (error) => {
        if (!active) return

        console.error('Firebase history error:', error)

        setHistoryState('error')
        setHistoryError(error.message)
      },
    )

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  // Device inventory.
  const visibleDevices = devices.filter(
    (device) => device.role !== 'acoustic_sensor',
  )

  const filteredDevices =
    statusFilter === 'all'
      ? visibleDevices
      : visibleDevices.filter(
        (device) => device.status === statusFilter,
      )

  const esp32Status =
    typeof flowData?.status === 'string'
      ? flowData.status
      : '—'

  return (
    <>
      {/* LIVE HARDWARE MONITORING */}
      <SectionCard
        title="Live Hardware Flow Monitoring"
        subtitle="Real-time measurements received from the ESP32"
        badge={getFirebaseBadge(firebaseReadState)}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          {/* ESP32 LIVE-UPLOAD SWITCH */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 16,
              flexWrap: 'wrap',
              padding: 14,
              border: '1px solid var(--color-border)',
              borderRadius: 12,
              background: 'var(--color-bg-surface)',
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  color: 'var(--color-text-primary)',
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                ESP32 Real-Time Upload
              </div>

              <p
                style={{
                  color: 'var(--color-text-secondary)',
                  fontSize: 12,
                  margin: '5px 0 0',
                }}
              >
                {liveEnabled
                  ? 'ESP32 sends the latest readings every 10 seconds.'
                  : 'ESP32 live uploads are paused. History recording continues every 10 seconds.'}
              </p>

              {controlError && (
                <p
                  role="alert"
                  style={{
                    color: 'var(--color-critical)',
                    fontSize: 12,
                    margin: '6px 0 0',
                    overflowWrap: 'anywhere',
                  }}
                >
                  Control error: {controlError}
                </p>
              )}
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={liveEnabled}
              aria-label="Toggle ESP32 real-time upload"
              disabled={!controlLoaded || controlSaving}
              onClick={handleLiveToggle}
              style={{
                width: 64,
                height: 34,
                flexShrink: 0,
                border: `1px solid ${liveEnabled
                    ? 'var(--color-primary-dark)'
                    : 'var(--color-border)'
                  }`,
                borderRadius: 20,
                padding: 3,
                display: 'flex',
                alignItems: 'center',
                justifyContent: liveEnabled ? 'flex-end' : 'flex-start',
                background: liveEnabled
                  ? 'var(--color-primary)'
                  : 'var(--color-bg-muted, var(--color-border))',
                cursor:
                  !controlLoaded || controlSaving
                    ? 'not-allowed'
                    : 'pointer',
                opacity: !controlLoaded || controlSaving ? 0.6 : 1,
                transition: 'all 0.2s ease',
              }}
            >
              <span
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  background: '#FFFFFF',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
                }}
              />
            </button>

            <span
              style={{
                minWidth: 34,
                fontSize: 11,
                fontWeight: 800,
                color: liveEnabled
                  ? 'var(--color-success)'
                  : 'var(--color-text-muted)',
              }}
            >
              {!controlLoaded
                ? '...'
                : controlSaving
                  ? 'SAVING'
                  : liveEnabled
                    ? 'ON'
                    : 'OFF'}
            </span>
          </div>

          {!controlLoaded && (
            <p
              style={{
                color: 'var(--color-text-secondary)',
                fontSize: 12,
                margin: 0,
              }}
            >
              Connecting to Firebase live control...
            </p>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <span
              style={{
                color: 'var(--color-text-muted)',
                fontSize: 12,
              }}
            >
              Firebase Realtime Database · /flowMonitoring
            </span>

            <StatusBadge
              tone={
                !liveEnabled
                  ? 'neutral'
                  : esp32Status === 'NO FLOW'
                    ? 'warning'
                    : esp32Status === '—'
                      ? 'neutral'
                      : 'normal'
              }
            >
              {!liveEnabled
                ? 'LIVE UPLOAD OFF'
                : `ESP32: ${esp32Status}`}
            </StatusBadge>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: 12,
              opacity: liveEnabled ? 1 : 0.65,
            }}
          >
            <FlowMetric
              label="Flow Sensor 1"
              value={formatFlow(flowData?.sensor1)}
              unit="L/min"
            />

            <FlowMetric
              label="Flow Sensor 2"
              value={formatFlow(flowData?.sensor2)}
              unit="L/min"
            />

            <FlowMetric
              label="Flow Sensor 3"
              value={formatFlow(flowData?.sensor3)}
              unit="L/min"
            />

            <FlowMetric
              label="Outlet Flow"
              value={formatFlow(flowData?.outletFlow)}
              unit="L/min"
            />

            <FlowMetric
              label="Flow Difference"
              value={formatFlow(flowData?.difference)}
              unit="L/min"
            />

            <FlowMetric
              label="ESP32 Uptime"
              value={formatUptime(flowData?.uptimeMs)}
            />
          </div>

          {firebaseReadState === 'connecting' && (
            <p
              style={{
                color: 'var(--color-text-secondary)',
                fontSize: 12,
              }}
            >
              Connecting to the ESP32...
            </p>
          )}

          {firebaseReadState === 'paused' && (
            <p
              style={{
                color: 'var(--color-text-secondary)',
                fontSize: 12,
                margin: 0,
              }}
            >
              Live upload is OFF. The values above are the last received
              readings. Historical recording remains active.
            </p>
          )}

          {firebaseReadState === 'empty' && (
            <p
              style={{
                color: 'var(--color-warning-dark)',
                fontSize: 12,
              }}
            >
              No hardware readings are currently available.
            </p>
          )}

          {firebaseReadState === 'error' && (
            <p
              role="alert"
              style={{
                color: 'var(--color-critical)',
                fontSize: 12,
                overflowWrap: 'anywhere',
              }}
            >
              Firebase connection error: {firebaseError}
            </p>
          )}

          <p
            style={{
              color: 'var(--color-text-muted)',
              fontSize: 11,
              margin: 0,
            }}
          >
            New live readings are expected every 10 seconds when upload is ON.
          </p>
        </div>
      </SectionCard>

      {/* LIVE FLOW SENSORS AND SIMULATED PRESSURE */}
      <LiveSensorSummary
        measurements={measurements}
        liveEnabled={liveEnabled}
      />

      {/* SAVED FLOW HISTORY */}
      <SectionCard
        title="Saved Flow History"
        subtitle={`Latest ${HISTORY_LIMIT} timestamped ESP32 measurement records`}
        badge={getFirebaseBadge(historyState)}
        flush
      >
        {historyState === 'connecting' ? (
          <div className="empty-state">
            <p>Loading saved flow history...</p>
          </div>
        ) : historyState === 'error' ? (
          <div className="empty-state">
            <p style={{ color: 'var(--color-critical)' }}>
              Unable to read saved history: {historyError}
            </p>
            <p>
              Check Firebase read permissions for the flowHistory path.
            </p>
          </div>
        ) : historyState === 'empty' || historyRecords.length === 0 ? (
          <div className="empty-state">
            <p>No historical readings have been saved yet.</p>
            <p>
              New records will appear here when the ESP32 writes to Firebase.
            </p>
          </div>
        ) : (
          <>
            <div
              style={{
                padding: '12px 16px',
                color: 'var(--color-text-secondary)',
                fontSize: 12,
              }}
            >
              Showing {historyRecords.length} saved records · New records
              appear automatically.
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Sensor 1</th>
                    <th>Sensor 2</th>
                    <th>Sensor 3</th>
                    <th>Outlet Flow</th>
                    <th>Difference</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {historyRecords.map((record) => (
                    <tr key={record.id}>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {formatHistoryTimestamp(record.timestamp)}
                      </td>

                      <td>{formatFlow(record.sensor1)} L/min</td>
                      <td>{formatFlow(record.sensor2)} L/min</td>
                      <td>{formatFlow(record.sensor3)} L/min</td>
                      <td>{formatFlow(record.outletFlow)} L/min</td>
                      <td>{formatFlow(record.difference)} L/min</td>

                      <td>
                        <StatusBadge
                          tone={getHistoryStatusTone(record.status)}
                        >
                          {typeof record.status === 'string'
                            ? record.status
                            : 'Unknown'}
                        </StatusBadge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </SectionCard>

      {/* DEVICE INVENTORY */}
      <SectionCard
        title="Registered Device Inventory"
        subtitle="Device identifiers, hardware roles and configuration status"
        flush
        actions={
          <div
            className="segmented-control"
            role="group"
            aria-label="Filter devices by status"
          >
            {(['all', 'online', 'offline', 'unconfigured'] as const).map(
              (option) => (
                <button
                  key={option}
                  type="button"
                  className={`segment-btn${statusFilter === option ? ' active' : ''
                    }`}
                  onClick={() => setStatusFilter(option)}
                >
                  {option === 'all'
                    ? 'All'
                    : option.charAt(0).toUpperCase() + option.slice(1)}
                </button>
              ),
            )}
          </div>
        }
      >
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Device ID</th>
                <th>Name</th>
                <th>Role</th>
                <th>Model</th>
                <th>Battery</th>
                <th>Firmware</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredDevices.map((device) => (
                <tr key={device.id}>
                  <td>
                    <span className="mono-id">{device.id}</span>
                  </td>

                  <td>{device.name}</td>
                  <td>{ROLE_LABELS[device.role]}</td>
                  <td className="text-muted">{device.model}</td>

                  <td>
                    {device.batteryPercent !== null
                      ? `${device.batteryPercent}%`
                      : '—'}
                  </td>

                  <td className="mono-id" style={{ fontWeight: 500 }}>
                    {device.firmwareVersion}
                  </td>

                  <td>
                    <StatusBadge
                      tone={
                        device.status === 'online'
                          ? 'normal'
                          : device.status === 'offline'
                            ? 'critical'
                            : 'neutral'
                      }
                    >
                      {device.status === 'unconfigured'
                        ? 'Not configured'
                        : device.status.charAt(0).toUpperCase() +
                        device.status.slice(1)}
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