import React, { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { ThemeProvider, useTheme } from './contexts/ThemeContext'
import { useNotifications } from './hooks/useNotification'
import GreetingBanner, { shouldShowGreeting, markGreetingShown } from './components/GreetingBanner'

import Login from './pages/Login'
import Signup from './pages/Signup'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import CheckIn from './pages/CheckIn'
import Progress from './pages/Progress'
import Workout from './pages/Workout'
import Diet from './pages/Diet'
import Navbar from './components/Navbar'

function AppRoutes() {
  const { user, loading } = useAuth()
  const [greetingDone, setGreetingDone] = useState(false)
  useNotifications(user)

  const showGreeting = user?.onboarded && !greetingDone && shouldShowGreeting()

  const handleDismiss = () => {
    markGreetingShown()
    setGreetingDone(true)
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p style={{ color: 'var(--c-text-3)' }} className="text-sm">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="mobile-content flex flex-col">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    )
  }

  if (!user.onboarded) {
    return (
      <div className="mobile-content flex flex-col">
        <Routes>
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="*" element={<Navigate to="/onboarding" replace />} />
        </Routes>
      </div>
    )
  }

  return (
    <>
      {showGreeting && <GreetingBanner onDismiss={handleDismiss} />}
      <div className="mobile-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/checkin" element={<CheckIn />} />
          <Route path="/workout" element={<Workout />} />
          <Route path="/diet" element={<Diet />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <Navbar />
    </>
  )
}

function Shell() {
  const { theme } = useTheme()
  return (
    <div className={`mobile-shell${theme === 'light' ? ' theme-light' : ''}`}>
      <AppRoutes />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <Shell />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}
