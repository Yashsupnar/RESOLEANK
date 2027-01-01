import { useState } from 'react'
import { SectionCard } from '../../components/ui/SectionCard'
import { StatusBadge } from '../../components/ui/StatusBadge'

export function SettingsPage() {
  const [flowThreshold, setFlowThreshold] = useState('12.0')
  const [siteName, setSiteName] = useState('RESOLEANK Field Pilot — Sector 1')
  const [emailAlerts, setEmailAlerts] = useState(true)
  const [showUnconfigured, setShowUnconfigured] = useState(true)
  const [autoExpandAlerts, setAutoExpandAlerts] = useState(false)

  return (
    <div className="two-col-grid">
      <SectionCard
        title="Workspace Profile"
        subtitle="General pilot metadata and alert threshold defaults"
      >
        <div className="settings-grid" style={{ gridTemplateColumns: '1fr' }}>
          <label className="field-group">
            <span className="field-label">Pilot Site Name</span>
            <input
              type="text"
              className="field-input"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
            />
          </label>

          <label className="field-group">
            <span className="field-label">
              Flow Variance Alert Threshold (L/min)
            </span>
            <input
              type="number"
              className="field-input"
              min="1"
              step="0.5"
              value={flowThreshold}
              onChange={(e) => setFlowThreshold(e.target.value)}
            />
          </label>

          <div className="field-group">
            <span className="field-label">Repository Adapter</span>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 12px',
                borderRadius: 10,
                border: '1px solid var(--color-border)',
                background: 'var(--color-bg-page)',
              }}
            >
              <span className="mono-id">dashboardDataRepository</span>
              <StatusBadge tone="warning">PRELOADED DATA</StatusBadge>
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Display & Notifications"
        subtitle="Operator console preferences"
      >
        <div>
          <div className="toggle-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: 13 }}>
                Alert Digest Notifications
              </div>
              <div className="text-muted" style={{ fontSize: 12 }}>
                Prepare critical anomaly notifications for connected channels
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={emailAlerts}
              aria-label="Toggle alert digest notifications"
              className={`toggle-switch${emailAlerts ? ' is-on' : ''}`}
              onClick={() => setEmailAlerts((prev) => !prev)}
            >
              <span className="toggle-knob" />
            </button>
          </div>

          <div className="toggle-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: 13 }}>
                Show Unconfigured Sensor Slots
              </div>
              <div className="text-muted" style={{ fontSize: 12 }}>
                Display pending pressure and acoustic slots as “Not configured”
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={showUnconfigured}
              aria-label="Toggle unconfigured sensor slots"
              className={`toggle-switch${showUnconfigured ? ' is-on' : ''}`}
              onClick={() => setShowUnconfigured((prev) => !prev)}
            >
              <span className="toggle-knob" />
            </button>
          </div>

          <div className="toggle-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: 13 }}>
                Auto-Focus Critical Alerts
              </div>
              <div className="text-muted" style={{ fontSize: 12 }}>
                Prioritize critical anomalies at the top of operator queues
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={autoExpandAlerts}
              aria-label="Toggle auto-focus critical alerts"
              className={`toggle-switch${autoExpandAlerts ? ' is-on' : ''}`}
              onClick={() => setAutoExpandAlerts((prev) => !prev)}
            >
              <span className="toggle-knob" />
            </button>
          </div>
        </div>
      </SectionCard>
    </div>
  )
}

export default SettingsPage