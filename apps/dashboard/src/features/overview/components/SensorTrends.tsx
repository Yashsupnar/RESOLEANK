import { AudioLines, Gauge, Activity } from 'lucide-react'
import { useState } from 'react'

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { SectionCard } from '../../../components/ui/SectionCard'
import { StatusBadge } from '../../../components/ui/StatusBadge'

import type {
  SensorTrendSeries,
  SensorType,
  TimeRangeKey,
} from '../../../types/dashboard'

interface SensorTrendsProps {
  seriesByRange: Record<TimeRangeKey, SensorTrendSeries>
}

const TIME_RANGES: TimeRangeKey[] = ['Live', '1H', '6H', '24H']

const SENSOR_META: Array<{
  key: SensorType
  label: string
  dataKey: 'flowRate' | 'pressure' | 'acoustic'
  color: string
}> = [
    {
      key: 'flow_rate',
      label: 'Flow Rate',
      dataKey: 'flowRate',
      color: '#16BFA5',
    },
    {
      key: 'pressure',
      label: 'Pressure',
      dataKey: 'pressure',
      color: '#38A9DA',
    },
    {
      key: 'acoustic',
      label: 'Acoustic',
      dataKey: 'acoustic',
      color: '#F2B84B',
    },
  ]

export function SensorTrends({ seriesByRange }: SensorTrendsProps) {
  const [range, setRange] = useState<TimeRangeKey>('6H')
  const [activeMetric, setActiveMetric] =
    useState<SensorType>('flow_rate')

  const activeSeries = seriesByRange[range]

  const meta = SENSOR_META.find(
    (item) => item.key === activeMetric,
  )!

  const isConfigured =
    activeSeries.configuredSensors[activeMetric]

  const unit = activeSeries.units[activeMetric]

  const gradientId = `sensor-area-${activeMetric}-${range}`

  return (
    <SectionCard
      title="Sensor Trends"
      subtitle="Historical readings shown only for configured sensors"
      badge={
        <StatusBadge tone="warning">
          PRELOADED DATA
        </StatusBadge>
      }
      actions={
        <div
          className="segmented-control"
          role="group"
          aria-label="Select time range"
        >
          {TIME_RANGES.map((option) => (
            <button
              key={option}
              type="button"
              className={`segment-btn${range === option ? ' active' : ''
                }`}
              onClick={() => setRange(option)}
              aria-pressed={range === option}
            >
              {option}
            </button>
          ))}
        </div>
      }
    >
      {/* SENSOR SELECTION */}
      <div
        className="chart-tabs sensor-chart-tabs"
        style={{ marginBottom: 14 }}
      >
        {SENSOR_META.map((sensor) => {
          const configured =
            activeSeries.configuredSensors[sensor.key]

          return (
            <button
              key={sensor.key}
              type="button"
              className={`btn btn-sm ${activeMetric === sensor.key
                  ? 'btn-primary'
                  : 'btn-secondary'
                }`}
              onClick={() => setActiveMetric(sensor.key)}
              aria-pressed={activeMetric === sensor.key}
            >
              <span>{sensor.label}</span>

              {!configured && (
                <span
                  style={{
                    opacity: 0.75,
                    fontSize: 11,
                  }}
                >
                  (Not configured)
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* CONFIGURED SENSOR GRAPH */}
      {isConfigured ? (
        activeSeries.points.length > 0 ? (
          <div className="sensor-analytics">
            {/* GRAPH HEADER */}
            <div className="sensor-analytics-heading">
              <div className="sensor-analytics-heading-left">
                <span
                  className="sensor-analytics-icon"
                  style={{ color: meta.color }}
                >
                  <Activity size={17} />
                </span>

                <div>
                  <div className="sensor-analytics-title">
                    {meta.label} Telemetry
                  </div>

                  <div className="sensor-analytics-subtitle">
                    Historical sensor signal · {unit}
                  </div>
                </div>
              </div>

              <div className="sensor-analytics-count">
                <span
                  className="sensor-analytics-count-dot"
                  style={{ background: meta.color }}
                />
                {activeSeries.points.length} readings
              </div>
            </div>

            {/* PREMIUM RECHARTS GRAPH */}
            <div className="chart-container sensor-analytics-chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={activeSeries.points}
                  margin={{
                    top: 18,
                    right: 18,
                    left: 2,
                    bottom: 5,
                  }}
                >
                  <defs>
                    {/* Gradient below the sensor curve */}
                    <linearGradient
                      id={gradientId}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor={meta.color}
                        stopOpacity={0.38}
                      />

                      <stop
                        offset="55%"
                        stopColor={meta.color}
                        stopOpacity={0.15}
                      />

                      <stop
                        offset="100%"
                        stopColor={meta.color}
                        stopOpacity={0.015}
                      />
                    </linearGradient>
                  </defs>

                  {/* ENGINEERING GRID */}
                  <CartesianGrid
                    stroke="var(--color-border)"
                    strokeDasharray="3 5"
                    vertical
                    horizontal
                  />

                  {/* TIME AXIS */}
                  <XAxis
                    dataKey="time"
                    tick={{
                      fontSize: 11,
                      fill: 'var(--color-text-secondary)',
                    }}
                    axisLine={{
                      stroke: 'var(--color-border)',
                    }}
                    tickLine={false}
                    tickMargin={10}
                    minTickGap={24}
                  />

                  {/* SENSOR VALUE AXIS */}
                  <YAxis
                    tick={{
                      fontSize: 11,
                      fill: 'var(--color-text-secondary)',
                    }}
                    axisLine={false}
                    tickLine={false}
                    tickMargin={8}
                    unit={` ${unit}`}
                    width={76}
                  />

                  {/* INTERACTIVE TOOLTIP */}
                  <Tooltip
                    cursor={{
                      stroke: meta.color,
                      strokeWidth: 1.5,
                      strokeDasharray: '5 5',
                    }}
                    contentStyle={{
                      backgroundColor: 'var(--color-bg-card)',
                      border: `1px solid ${meta.color}`,
                      borderRadius: 12,
                      padding: '11px 14px',
                      fontSize: 12,
                      color: 'var(--color-text-primary)',
                      boxShadow:
                        '0 8px 25px rgba(0,0,0,0.16)',
                    }}
                    labelStyle={{
                      color: 'var(--color-text-primary)',
                      fontWeight: 700,
                      marginBottom: 7,
                    }}
                    itemStyle={{
                      color: meta.color,
                      fontWeight: 700,
                    }}
                    formatter={(value) => [
                      `${value} ${unit}`,
                      meta.label,
                    ]}
                  />

                  {/* FLOWING GRADIENT AREA */}
                  <Area
                    type="monotone"
                    dataKey={meta.dataKey}
                    name={meta.label}
                    stroke={meta.color}
                    strokeWidth={3}
                    fill={`url(#${gradientId})`}
                    fillOpacity={1}
                    connectNulls={false}
                    isAnimationActive
                    animationDuration={1100}
                    animationEasing="ease-out"
                    dot={{
                      r: 3.8,
                      fill: meta.color,
                      stroke: 'var(--color-bg-card)',
                      strokeWidth: 2,
                    }}
                    activeDot={{
                      r: 7,
                      fill: meta.color,
                      stroke: '#FFFFFF',
                      strokeWidth: 2.5,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* GRAPH LEGEND */}
            <div className="sensor-analytics-footer">
              <div className="sensor-analytics-legend">
                <span
                  className="sensor-analytics-legend-line"
                  style={{
                    background: meta.color,
                    boxShadow: `0 0 9px ${meta.color}`,
                  }}
                />

                <span>
                  {meta.label} ({unit})
                </span>
              </div>

              <span className="sensor-analytics-hint">
                Hover over the graph to inspect readings
              </span>
            </div>
          </div>
        ) : (
          <div className="unconfigured-notice">
            <Activity
              size={26}
              color="var(--color-text-muted)"
              aria-hidden="true"
            />

            <span className="unconfigured-notice-title">
              No historical readings available
            </span>

            <span style={{ fontSize: 12.5 }}>
              No readings are available for this sensor
              in the selected time range.
            </span>
          </div>
        )
      ) : (
        /* UNCONFIGURED SENSOR STATE */
        <div className="unconfigured-notice">
          {activeMetric === 'pressure' ? (
            <Gauge
              size={26}
              color="var(--color-text-muted)"
              aria-hidden="true"
            />
          ) : (
            <AudioLines
              size={26}
              color="var(--color-text-muted)"
              aria-hidden="true"
            />
          )}

          <span className="unconfigured-notice-title">
            {meta.label} history is not configured yet
          </span>

          <span
            style={{
              fontSize: 12.5,
              maxWidth: 420,
            }}
          >
            Hardware for {meta.label.toLowerCase()} sensing
            ({unit}) is not installed on the current prototype.
            RESOLEANK omits unconfigured series rather than
            substituting zeros or synthetic placeholders.
          </span>
        </div>
      )}
    </SectionCard>
  )
}

export default SensorTrends