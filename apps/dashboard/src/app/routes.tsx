
import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router'

import { useAuth } from './AuthProvider'

import { DashboardLayout } from '../components/layout/DashboardLayout'
import { BrandIntro } from '../components/brand/BrandIntro'

import { GISMapPage } from '../features/gis-map/GISMapPage'
import { InspectionReportsPage } from '../features/inspection-reports/InspectionReportsPage'
import { LeakDetectionPage } from '../features/leak-detection/LeakDetectionPage'
import { MaintenancePage } from '../features/maintenance/MaintenancePage'
import { OverviewPage } from '../features/overview/OverviewPage'
import { RoverInspectionPage } from '../features/rover-inspection/RoverInspectionPage'
import { SensorMonitoringPage } from '../features/sensor-monitoring/SensorMonitoringPage'
import { SettingsPage } from '../features/settings/SettingsPage'
import { LoginPage } from '../features/auth/LoginPage'

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <div style={{ padding: 32 }}>Checking authentication...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Login page — available before authentication */}
      <Route path="/login" element={<LoginPage />} />

      {/* Protected dashboard — available after successful login */}
      <Route
        element={
          <ProtectedRoute>
            <>
              <BrandIntro />
              <DashboardLayout />
            </>
          </ProtectedRoute>
        }
      >
        <Route index element={<OverviewPage />} />
        <Route path="gis-map" element={<GISMapPage />} />
        <Route path="sensors" element={<SensorMonitoringPage />} />
        <Route path="leak-detection" element={<LeakDetectionPage />} />
        <Route path="rover" element={<RoverInspectionPage />} />
        <Route path="reports" element={<InspectionReportsPage />} />
        <Route path="maintenance" element={<MaintenancePage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Redirect unknown routes */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
