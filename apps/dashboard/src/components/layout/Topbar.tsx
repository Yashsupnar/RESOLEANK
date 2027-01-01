
import {
  Bell,
  Building2,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  Settings2,
  ShieldCheck,
  Sun,
  Moon,
  User,
  UserRound,
} from 'lucide-react'

import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useTheme } from '../../app/ThemeProvider'
import { useAuth } from '../../app/AuthProvider'

import type { Alert } from '../../types/dashboard'
import { StatusBadge } from '../ui/StatusBadge'

interface TopbarProps {
  title: string
  breadcrumb: string[]
  searchQuery: string
  onSearchChange: (value: string) => void
  onOpenMobileMenu: () => void
  recentAlerts: Alert[]
}

export function Topbar({
  title,
  breadcrumb,
  onOpenMobileMenu,
  recentAlerts,
}: TopbarProps) {
  const { theme, setTheme } = useTheme()
  const { logOut } = useAuth()
  const navigate = useNavigate()

  const [notifOpen, setNotifOpen] = useState(false)
  const [operatorOpen, setOperatorOpen] = useState(false)
  const [profileDetailsOpen, setProfileDetailsOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const operatorMenuRef = useRef<HTMLDivElement>(null)

  const openAlertsCount = recentAlerts.filter(
    (a) => a.investigationStatus !== 'resolved',
  ).length

  useEffect(() => {
    if (!operatorOpen) return

    const handleOutsideClick = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !operatorMenuRef.current?.contains(event.target)
      ) {
        setOperatorOpen(false)
        setProfileDetailsOpen(false)
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOperatorOpen(false)
        setProfileDetailsOpen(false)
      }
    }

    document.addEventListener('pointerdown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [operatorOpen])

  const openWorkspaceSettings = () => {
    setOperatorOpen(false)
    setProfileDetailsOpen(false)
    navigate('/settings')
  }

  const handleSignOut = async () => {
    if (signingOut) return

    setSigningOut(true)

    try {
      await logOut()

      setOperatorOpen(false)
      setProfileDetailsOpen(false)
      setNotifOpen(false)

      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Firebase sign-out failed:', error)
      window.alert('Unable to sign out. Please try again.')
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header className="topbar">
      {/* LEFT SIDE */}
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>

        <div className="topbar-title-group">
          <nav className="topbar-breadcrumb" aria-label="Breadcrumb">
            {breadcrumb.map((crumb, index) => (
              <span
                key={`${crumb}-${index}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                {index > 0 && (
                  <ChevronRight size={12} aria-hidden="true" />
                )}

                <span>{crumb}</span>
              </span>
            ))}
          </nav>

          <h1 className="topbar-title">{title}</h1>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="topbar-right">

        {/* ANIMATED DAY / NIGHT SWITCH */}
        <button
          type="button"
          className={`theme-mode-button ${theme === 'dark' ? 'is-dark' : 'is-light'}`}
          onClick={() =>
            setTheme(theme === 'light' ? 'dark' : 'light')
          }
          aria-label={
            theme === 'light'
              ? 'Switch to dark mode'
              : 'Switch to light mode'
          }
          aria-pressed={theme === 'dark'}
          title={
            theme === 'light'
              ? 'Switch to dark mode'
              : 'Switch to light mode'
          }
        >
          <span className="theme-mode-track" aria-hidden="true">
            <span className="theme-mode-background-sun">
              <Sun size={13} />
            </span>

            <span className="theme-mode-background-moon">
              <Moon size={12} />
            </span>

            <span className="theme-mode-star star-one" />
            <span className="theme-mode-star star-two" />
            <span className="theme-mode-star star-three" />

            <span className="theme-mode-thumb">
              {theme === 'light' ? (
                <Sun size={17} />
              ) : (
                <Moon size={17} />
              )}
            </span>
          </span>
        </button>

        {/* NOTIFICATIONS */}
        <div className="popover-anchor">
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              setNotifOpen((prev) => !prev)
              setOperatorOpen(false)
              setProfileDetailsOpen(false)
            }}
            aria-label={`Notifications (${openAlertsCount} active alerts)`}
            aria-expanded={notifOpen}
          >
            <Bell size={17} />

            {openAlertsCount > 0 && (
              <span className="notif-badge" aria-hidden="true" />
            )}
          </button>

          {notifOpen && (
            <div
              className="notif-popover"
              role="dialog"
              aria-label="Recent alerts"
            >
              <div className="notif-popover-header">
                <span>Notifications</span>

                <StatusBadge tone="warning">
                  {openAlertsCount} Active
                </StatusBadge>
              </div>

              {recentAlerts.length === 0 ? (
                <p className="notif-item-meta">
                  No alerts recorded.
                </p>
              ) : (
                recentAlerts.slice(0, 4).map((alert) => (
                  <div key={alert.id} className="notif-item">
                    <span className="notif-item-title">
                      {alert.id} · {alert.signalType}
                    </span>

                    <span className="notif-item-meta">
                      {alert.zoneName} · {alert.segmentCode}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* OPERATOR ACCOUNT MENU */}
        <div
          className="operator-menu-anchor"
          ref={operatorMenuRef}
        >
          <button
            type="button"
            className={`profile-btn${operatorOpen ? ' is-open' : ''}`}
            onClick={() => {
              setOperatorOpen((prev) => !prev)
              setProfileDetailsOpen(false)
              setNotifOpen(false)
            }}
            aria-label="Open operator account menu"
            aria-expanded={operatorOpen}
            aria-haspopup="dialog"
          >
            <span className="profile-avatar" aria-hidden="true">
              <User size={14} />
            </span>

            <span className="profile-name">Operator</span>

            <ChevronRight
              className={`operator-menu-chevron${operatorOpen ? ' is-open' : ''}`}
              size={14}
              aria-hidden="true"
            />
          </button>

          {operatorOpen && (
            <div
              className="operator-menu"
              role="dialog"
              aria-label="Operator account menu"
            >
              {profileDetailsOpen ? (
                <>
                  <div className="operator-menu-subheader">
                    <button
                      type="button"
                      className="operator-back-button"
                      onClick={() => setProfileDetailsOpen(false)}
                    >
                      <ChevronLeft size={16} />
                      Back
                    </button>

                    <span>MY PROFILE</span>
                  </div>

                  <div className="operator-profile-detail">
                    <div className="operator-avatar-large">
                      <UserRound size={28} />
                    </div>

                    <h3>Operator</h3>
                    <p>Dashboard Operator</p>

                    <span className="operator-role-badge">
                      OPERATOR
                    </span>
                  </div>

                  <div className="operator-detail-list">
                    <div className="operator-detail-row">
                      <span>Display name</span>
                      <strong>Operator</strong>
                    </div>

                    <div className="operator-detail-row">
                      <span>Role</span>
                      <strong>Dashboard Operator</strong>
                    </div>

                    <div className="operator-detail-row">
                      <span>Workspace</span>
                      <strong>Field Pilot — Sector 1</strong>
                    </div>

                    <div className="operator-detail-row">
                      <span>Account type</span>
                      <strong>Firebase account</strong>
                    </div>
                  </div>

                  <p className="operator-menu-note">
                    Operator profile and account management.
                  </p>

                  <button
                    type="button"
                    className="operator-menu-item"
                    onClick={handleSignOut}
                    disabled={signingOut}
                  >
                    <span className="operator-item-icon">
                      <LogOut size={17} />
                    </span>

                    <span className="operator-item-content">
                      <strong>
                        {signingOut ? 'Signing out...' : 'Sign out'}
                      </strong>
                      <small>End your account session</small>
                    </span>
                  </button>
                </>
              ) : (
                <>
                  <div className="operator-menu-header">
                    <span className="operator-menu-eyebrow">
                      RESOLEANK WORKSPACE
                    </span>

                    <span className="operator-session-label">
                      <span className="operator-session-dot" />
                      AUTHENTICATED SESSION
                    </span>
                  </div>

                  <div className="operator-hero">
                    <div className="operator-avatar-large">
                      <UserRound size={28} />
                    </div>

                    <div className="operator-hero-info">
                      <h3>Operator</h3>
                      <p>Pipeline Monitoring Operator</p>

                      <span className="operator-role-badge">
                        OPERATOR
                      </span>
                    </div>
                  </div>

                  <div className="operator-workspace-card">
                    <div className="operator-workspace-icon">
                      <Building2 size={19} />
                    </div>

                    <div className="operator-workspace-info">
                      <span>ACTIVE WORKSPACE</span>
                      <strong>RESOLEANK Field Pilot</strong>
                      <small>Sector 1</small>
                    </div>

                    <span className="operator-workspace-dot" />
                  </div>

                  <div className="operator-menu-section-label">
                    ACCOUNT & PREFERENCES
                  </div>

                  <button
                    type="button"
                    className="operator-menu-item"
                    onClick={() => setProfileDetailsOpen(true)}
                  >
                    <span className="operator-item-icon">
                      <UserRound size={17} />
                    </span>

                    <span className="operator-item-content">
                      <strong>My Profile</strong>
                      <small>View operator information</small>
                    </span>

                    <ChevronRight
                      size={16}
                      className="operator-item-arrow"
                    />
                  </button>

                  <button
                    type="button"
                    className="operator-menu-item"
                    onClick={openWorkspaceSettings}
                  >
                    <span className="operator-item-icon">
                      <Settings2 size={17} />
                    </span>

                    <span className="operator-item-content">
                      <strong>Workspace Settings</strong>
                      <small>Manage console preferences</small>
                    </span>

                    <ChevronRight
                      size={16}
                      className="operator-item-arrow"
                    />
                  </button>

                  <div
                    className="operator-menu-item is-disabled"
                    aria-disabled="true"
                  >
                    <span className="operator-item-icon">
                      <ShieldCheck size={17} />
                    </span>

                    <span className="operator-item-content">
                      <strong>Security & Access</strong>
                      <small>Permissions and account security</small>
                    </span>

                    <span className="operator-coming-soon">
                      SOON
                    </span>
                  </div>

                  {/* FIREBASE SIGN OUT */}
                  <button
                    type="button"
                    className="operator-menu-item"
                    onClick={handleSignOut}
                    disabled={signingOut}
                  >
                    <span className="operator-item-icon">
                      <LogOut size={17} />
                    </span>

                    <span className="operator-item-content">
                      <strong>
                        {signingOut ? 'Signing out...' : 'Sign out'}
                      </strong>
                      <small>Securely end your session</small>
                    </span>
                  </button>

                  <div className="operator-menu-footer">
                    <span>RESOLEANK</span>
                    <span>Operator Console</span>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Topbar
