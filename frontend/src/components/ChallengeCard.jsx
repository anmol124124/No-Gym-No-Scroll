import React, { useState } from 'react'
import { challengeAPI } from '../services/api'

export default function ChallengeCard({ challenge, onUpdate }) {
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')

  const startChallenge = async (days) => {
    setStarting(true)
    setError('')
    try {
      await challengeAPI.startChallenge(days)
      onUpdate?.()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to start challenge')
    } finally {
      setStarting(false)
    }
  }

  if (!challenge?.active) {
    return (
      <div className="card">
        <p className="text-white/50 text-sm font-medium mb-3">Start a Challenge</p>
        <div className="flex gap-3">
          {[30, 60].map((days) => (
            <button
              key={days}
              onClick={() => startChallenge(days)}
              disabled={starting}
              className="flex-1 bg-indigo-600/20 hover:bg-indigo-600/40 border border-indigo-500/30 text-indigo-300 font-semibold py-3 rounded-xl transition-all active:scale-95 disabled:opacity-50"
            >
              {days} Days
            </button>
          ))}
        </div>
        {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
      </div>
    )
  }

  const { duration_days, completed_days, current_day, end_date, progress_pct } = challenge
  const remaining = duration_days - completed_days

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <p className="text-white/50 text-sm font-medium">Active Challenge</p>
        <span className="text-xs text-indigo-400 font-medium bg-indigo-500/10 px-2.5 py-1 rounded-full">
          {duration_days} Days
        </span>
      </div>

      <div className="flex items-baseline gap-2 mb-1">
        <span className="text-3xl font-bold text-white">Day {current_day}</span>
        <span className="text-white/40">/ {duration_days}</span>
      </div>

      <p className="text-white/40 text-xs mb-3">{remaining} days remaining · ends {end_date}</p>

      {/* Progress bar */}
      <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
        <div
          className="h-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-700"
          style={{ width: `${progress_pct}%` }}
        />
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-xs text-white/30">{completed_days} done</span>
        <span className="text-xs text-indigo-400">{progress_pct}%</span>
      </div>
    </div>
  )
}
