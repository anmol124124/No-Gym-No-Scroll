import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Camera from '../components/Camera'
import { checkinAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

function useGeolocation() {
  const [location, setLocation] = useState(null)
  const [geoError, setGeoError] = useState('')
  const [requesting, setRequesting] = useState(false)

  const request = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation not supported')
      return
    }
    setRequesting(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        })
        setRequesting(false)
      },
      (err) => {
        setGeoError(`Location unavailable: ${err.message}`)
        setRequesting(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  return { location, geoError, requesting, request }
}

export default function CheckIn() {
  const { refreshUser } = useAuth()
  const navigate = useNavigate()
  const { location, geoError, requesting, request } = useGeolocation()

  const [step, setStep] = useState('intro') // intro | camera | success | error
  const [result, setResult] = useState(null)
  const [uploadError, setUploadError] = useState('')
  const [todayCheckin, setTodayCheckin] = useState(null)

  useEffect(() => {
    // Check if already checked in
    checkinAPI.getTodayCheckin().then(({ data }) => {
      if (data.checked_in) setTodayCheckin(data)
    })
  }, [])

  const handleStartCheckin = () => {
    request()
    setStep('camera')
  }

  const handleCapture = async (imageFile) => {
    if (!location && !geoError) {
      setUploadError('Waiting for location... Please try again.')
      return
    }

    const formData = new FormData()
    formData.append('image', imageFile)
    formData.append('latitude', location?.latitude ?? 0)
    formData.append('longitude', location?.longitude ?? 0)
    if (location?.accuracy) formData.append('accuracy', location.accuracy)

    try {
      const { data } = await checkinAPI.createCheckin(formData)
      setResult(data)
      setStep('success')
      await refreshUser()
    } catch (err) {
      setUploadError(err.response?.data?.detail || 'Check-in failed. Try again.')
      setStep('error')
    }
  }

  if (todayCheckin) {
    return (
      <div className="px-4 pt-10 pb-4 flex flex-col items-center justify-center text-center">
        <div className="text-6xl mb-4">✅</div>
        <h2 className="text-2xl font-bold text-white mb-2">Already checked in!</h2>
        <p className="text-white/50 text-sm mb-8">You've completed today's check-in. Come back tomorrow!</p>
        {todayCheckin.image_url && (
          <img
            src={todayCheckin.thumbnail_url || todayCheckin.image_url}
            alt="Today's check-in"
            className="w-64 h-64 object-cover rounded-2xl mb-6 border-2 border-indigo-500/30"
          />
        )}
        <button onClick={() => navigate('/')} className="btn-primary max-w-xs">
          Back to Dashboard
        </button>
      </div>
    )
  }

  if (step === 'success') {
    return (
      <div className="px-4 pt-10 pb-4 flex flex-col items-center justify-center text-center">
        <div className="text-7xl mb-4 streak-flame">🔥</div>
        <h2 className="text-3xl font-bold text-white mb-1">
          Day {result?.streak?.current}!
        </h2>
        <p className="text-white/50 text-sm mb-2">{result?.message}</p>
        {result?.streak?.current >= 7 && (
          <p className="text-orange-400 text-sm font-medium mb-6">
            {result.streak.current} day streak! You're on fire!
          </p>
        )}

        {result?.image_url && (
          <img
            src={result.thumbnail_url || result.image_url}
            alt="Check-in photo"
            className="w-56 h-56 object-cover rounded-2xl mb-6 border-2 border-green-500/30"
          />
        )}

        {result?.location && (
          <p className="text-white/30 text-xs mb-6">
            📍 Location recorded
          </p>
        )}

        <button onClick={() => navigate('/')} className="btn-primary max-w-xs">
          Back to Dashboard
        </button>
      </div>
    )
  }

  if (step === 'error') {
    return (
      <div className="px-4 pt-10 pb-4 flex flex-col items-center justify-center text-center">
        <div className="text-5xl mb-4">😔</div>
        <h2 className="text-xl font-bold text-white mb-2">Check-in failed</h2>
        <p className="text-red-400 text-sm mb-6">{uploadError}</p>
        <div className="flex gap-3 w-full max-w-xs">
          <button onClick={() => setStep('camera')} className="btn-primary flex-1">
            Try Again
          </button>
          <button onClick={() => navigate('/')} className="btn-secondary flex-1">
            Cancel
          </button>
        </div>
      </div>
    )
  }

  if (step === 'camera') {
    return (
      <div className="px-4 pt-10 pb-4">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate('/')} className="p-2 rounded-xl bg-white/5">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-xl font-bold text-white">Take Your Photo</h1>
        </div>

        {/* Location status */}
        <div className={`flex items-center gap-2 mb-4 text-xs px-3 py-2 rounded-xl ${
          location ? 'bg-green-500/10 text-green-400' :
          geoError ? 'bg-red-500/10 text-red-400' :
          'bg-white/5 text-white/40'
        }`}>
          {requesting ? (
            <><span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />Getting location...</>
          ) : location ? (
            <><span className="w-2 h-2 bg-green-400 rounded-full" />Location captured</>
          ) : geoError ? (
            <><span className="w-2 h-2 bg-red-400 rounded-full" />{geoError}</>
          ) : (
            <><span className="w-2 h-2 bg-white/40 rounded-full" />Requesting location...</>
          )}
        </div>

        <Camera onCapture={handleCapture} onCancel={() => navigate('/')} />
      </div>
    )
  }

  // Intro step
  return (
    <div className="px-4 pt-10 pb-4 flex flex-col">
      <div className="flex items-center gap-3 mb-8">
        <button onClick={() => navigate('/')} className="p-2 rounded-xl bg-white/5">
          <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold text-white">Daily Check-in</h1>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center gap-6">
        <div className="text-7xl">📸</div>
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Time to check in!</h2>
          <p className="text-white/50 text-sm max-w-xs">
            Take a live photo at the gym to log your visit and keep your streak alive.
          </p>
        </div>

        <div className="w-full max-w-xs space-y-2 text-left">
          {[
            { icon: '📷', text: 'Live camera only — no gallery uploads' },
            { icon: '📍', text: 'Location will be recorded automatically' },
            { icon: '🔥', text: 'Keeps your streak alive for today' },
          ].map(({ icon, text }) => (
            <div key={text} className="flex items-center gap-3 text-sm text-white/50">
              <span className="text-base">{icon}</span>
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>

      <button onClick={handleStartCheckin} className="btn-primary">
        Open Camera
      </button>
    </div>
  )
}
