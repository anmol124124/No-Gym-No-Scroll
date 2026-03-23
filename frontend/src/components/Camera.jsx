import React, { useRef, useState, useCallback } from 'react'
import Webcam from 'react-webcam'
import { checkinAPI } from '../services/api'

const videoConstraints = {
  facingMode: { ideal: 'environment' },
  width: { ideal: 1280 },
  height: { ideal: 720 },
}

export default function Camera({ onCapture, onCancel }) {
  const webcamRef = useRef(null)
  const [captured, setCaptured] = useState(null)
  const [cameraError, setCameraError] = useState('')
  const [loading, setLoading] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [verifyError, setVerifyError] = useState('')
  const [facingMode, setFacingMode] = useState('environment') // 'environment' = back, 'user' = front

  const flipCamera = () => setFacingMode((f) => (f === 'environment' ? 'user' : 'environment'))

  const handleCapture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot({ width: 1080, height: 1080 })
    if (imageSrc) {
      setCaptured(imageSrc)
    }
  }, [webcamRef])

  const handleRetake = () => setCaptured(null)

  const handleConfirm = async () => {
    if (!captured) return
    // Convert base64 to file once
    const res = await fetch(captured)
    const blob = await res.blob()
    const file = new File([blob], `checkin-${Date.now()}.jpg`, { type: 'image/jpeg' })

    // Step 1: verify it's a gym photo
    setVerifyError('')
    setVerifying(true)
    try {
      const { data } = await checkinAPI.verifyPhoto(file)
      if (!data.is_gym) {
        setVerifyError("This doesn't look like a gym photo. Please retake inside the gym.")
        setVerifying(false)
        return
      }
    } catch (e) {
      // If verification fails, don't block the user
      console.error('Verify error', e)
    } finally {
      setVerifying(false)
    }

    // Step 2: upload
    setLoading(true)
    try {
      await onCapture(file)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  if (cameraError) {
    return (
      <div className="flex flex-col items-center gap-4 py-12 text-center">
        <div className="text-4xl">📷</div>
        <p className="text-white/60 text-sm max-w-xs">
          Camera access is required for check-in. Please allow camera permission and try again.
        </p>
        <p className="text-red-400 text-xs">{cameraError}</p>
        <button onClick={onCancel} className="btn-secondary max-w-xs">
          Go Back
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Camera preview / captured image */}
      <div className="relative rounded-2xl overflow-hidden bg-black aspect-square">
        {captured ? (
          <img src={captured} alt="Captured" className="w-full h-full object-cover" />
        ) : (
          <Webcam
            ref={webcamRef}
            audio={false}
            screenshotFormat="image/jpeg"
            screenshotQuality={0.9}
            videoConstraints={{ ...videoConstraints, facingMode }}
            onUserMediaError={(err) => setCameraError(err.message || 'Camera unavailable')}
            className="w-full h-full object-cover"
            mirrored={facingMode === 'user'}
          />
        )}

        {/* Overlay grid guide */}
        {!captured && (
          <div className="absolute inset-0 pointer-events-none">
            <div className="w-full h-full border border-white/10" style={{
              backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
              backgroundSize: '33% 33%',
            }} />
          </div>
        )}

        {/* No gallery badge */}
        {!captured && (
          <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm text-white/70 text-xs px-2.5 py-1 rounded-full">
            Live camera only
          </div>
        )}

        {/* Flip camera button */}
        {!captured && (
          <button
            onClick={flipCamera}
            className="absolute top-3 right-3 w-9 h-9 bg-black/60 backdrop-blur-sm rounded-full flex items-center justify-center active:scale-90 transition-transform"
          >
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        )}
      </div>

      {/* Controls */}
      {captured ? (
        <div className="flex flex-col gap-2">
          {verifyError && (
            <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2.5">
              <span className="text-lg">🚫</span>
              <p className="text-red-400 text-xs">{verifyError}</p>
            </div>
          )}
          <div className="flex gap-3">
            <button
              onClick={handleRetake}
              disabled={loading || verifying}
              className="flex-1 btn-secondary py-3"
            >
              Retake
            </button>
            <button
              onClick={handleConfirm}
              disabled={loading || verifying}
              className="flex-1 btn-primary py-3"
            >
              {verifying ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Verifying...
                </span>
              ) : loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Uploading...
                </span>
              ) : (
                'Confirm'
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 btn-secondary py-3">
            Cancel
          </button>
          <button
            onClick={handleCapture}
            className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-semibold py-3 rounded-2xl transition-all"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="4" fill="currentColor" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            </svg>
            Snap Photo
          </button>
        </div>
      )}
    </div>
  )
}
