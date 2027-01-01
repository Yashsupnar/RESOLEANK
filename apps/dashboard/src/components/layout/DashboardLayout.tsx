import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { dashboardRepository } from '../../services/dashboard/dashboardDataRepository'
import type { Alert } from '../../types/dashboard'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

interface RouteMeta {
  title: string
  breadcrumb: string[]
}

const ROUTE_META: Record<string, RouteMeta> = {
  '/': { title: 'Overview', breadcrumb: ['RESOLEANK', 'Overview'] },
  '/gis-map': {
    title: 'GIS Pipeline Map',
    breadcrumb: ['RESOLEANK', 'Operations', 'GIS Pipeline Map'],
  },
  '/sensors': {
    title: 'Sensor Monitoring',
    breadcrumb: ['RESOLEANK', 'Operations', 'Sensor Monitoring'],
  },
  '/leak-detection': {
    title: 'Leak Detection',
    breadcrumb: ['RESOLEANK', 'Operations', 'Leak Detection'],
  },
  '/rover': {
    title: 'Rover Inspection',
    breadcrumb: ['RESOLEANK', 'Operations', 'Rover Inspection'],
  },
  '/reports': {
    title: 'Inspection Reports',
    breadcrumb: ['RESOLEANK', 'Operations', 'Inspection Reports'],
  },
  '/maintenance': {
    title: 'Maintenance',
    breadcrumb: ['RESOLEANK', 'Operations', 'Maintenance'],
  },
  '/settings': {
    title: 'Settings',
    breadcrumb: ['RESOLEANK', 'System', 'Settings'],
  },
}

export function DashboardLayout() {
  const location = useLocation()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [alerts, setAlerts] = useState<Alert[]>([])

  useEffect(() => {
    let active = true
    dashboardRepository.getAlerts().then((data) => {
      if (active) setAlerts(data)
    })
    return () => {
      active = false
    }
  }, [])

  const meta = ROUTE_META[location.pathname] ?? ROUTE_META['/']

  return (
    <div className="app-shell">
      <Sidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div
        className={`main-area${sidebarCollapsed ? ' is-collapsed' : ''}`}
      >
        <Topbar
          title={meta.title}
          breadcrumb={meta.breadcrumb}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          recentAlerts={alerts}
        />

        <main className="page-content">
          <Outlet context={{ searchQuery }} />
        </main>
      </div>
    </div>
  )
}
