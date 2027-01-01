import {
  Activity,
  Bot,
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutDashboard,
  Map,
  Settings,
  ShieldAlert,
  Wrench,
} from 'lucide-react'

import { NavLink } from 'react-router'

export const SIDEBAR_NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/gis-map', label: 'GIS Pipeline Map', icon: Map, end: false },
  { to: '/sensors', label: 'Sensor Monitoring', icon: Activity, end: false },
  { to: '/leak-detection', label: 'Leak Detection', icon: ShieldAlert, end: false },
  { to: '/rover', label: 'Rover Inspection', icon: Bot, end: false },
  { to: '/reports', label: 'Inspection Reports', icon: FileText, end: false },
  { to: '/maintenance', label: 'Maintenance', icon: Wrench, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
] as const

interface SidebarProps {
  collapsed: boolean
  mobileOpen: boolean
  onToggleCollapse: () => void
  onCloseMobile: () => void
}

export function Sidebar({
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
}: SidebarProps) {
  const sidebarClassName = [
    'sidebar',
    collapsed ? 'is-collapsed' : '',
    mobileOpen ? 'is-mobile-open' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <>
      {/* Mobile navigation backdrop */}
      <div
        className={`sidebar-backdrop${mobileOpen ? ' is-mobile-open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside
        className={sidebarClassName}
        aria-label="Primary navigation"
      >
        {/* RESOLEANK BRANDING */}
        <div className="sidebar-header">
          <NavLink
            to="/"
            className="brand-link"
            onClick={onCloseMobile}
            aria-label="RESOLEANK Home"
          >
            {/* Actual transparent logo image */}
            <span
              className="brand-mark"
              style={{
                width: 44,
                height: 49,
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'transparent',
                border: 'none',
                outline: 'none',
                boxShadow: 'none',
                padding: 0,
              }}
            >
              <img
                src="/brand/resoleank-symbol.png"
                alt=""
                aria-hidden="true"
                style={{
                  display: 'block',
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  boxShadow: 'none',
                }}
              />
            </span>

            {/* RESOLEANK WORDMARK AND TAGLINE */}
            <span className="brand-text">
              <span
                className="brand-name"
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  whiteSpace: 'nowrap',
                  fontFamily: 'var(--font-display)',
                  fontSize: 17,
                  fontWeight: 700,
                  letterSpacing: '-0.7px',
                  lineHeight: 1,
                  color: 'var(--color-text-primary)',
                }}
              >
                <span>RESO</span>

                <span style={{ color: '#16BFA5' }}>
                  LEANK
                </span>
              </span>

              <span
                className="brand-tagline"
                style={{
                  display: 'block',
                  marginTop: 4,
                  fontFamily: 'var(--font-sans)',
                  fontSize: 7,
                  fontWeight: 600,
                  letterSpacing: '0.35px',
                  lineHeight: 1.45,
                  whiteSpace: 'nowrap',
                  color: 'var(--color-text-secondary)',
                }}
              >
                INTELLIGENT UNDERGROUND
                <br />
                PIPELINE MONITORING
              </span>
            </span>
          </NavLink>

          {/* Sidebar collapse button */}
          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={onToggleCollapse}
            aria-label={
              collapsed ? 'Expand sidebar' : 'Collapse sidebar'
            }
            title={
              collapsed ? 'Expand sidebar' : 'Collapse sidebar'
            }
          >
            <ChevronLeft size={16} />
          </button>
        </div>

        {/* SIDEBAR NAVIGATION */}
        <nav className="sidebar-nav">
          <span className="sidebar-section-label">
            Operations
          </span>

          {SIDEBAR_NAV_ITEMS.map(
            ({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onCloseMobile}
                title={collapsed ? label : undefined}
                className={({ isActive }) =>
                  `nav-item${isActive ? ' active' : ''}`
                }
              >
                <Icon
                  className="nav-icon"
                  strokeWidth={1.9}
                />

                <span className="nav-label">
                  {label}
                </span>
              </NavLink>
            )
          )}
        </nav>

        {/* COLLAPSED SIDEBAR EXPAND BUTTON */}
        {collapsed && (
          <div className="sidebar-footer">
            <button
              type="button"
              className="sidebar-expand-btn"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </aside>
    </>
  )
}

export default Sidebar