import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { checkinAPI, challengeAPI } from '../services/api'
import StreakCard from '../components/StreakCard'
import ChallengeCard from '../components/ChallengeCard'
import { getGoalLabel, getGoalEmoji } from '../utils/bmi'

const fixImgUrl = (url) => {
  if (!url) return url
  return url.replace(/^https?:\/\/localhost:\d+/, '')
}

// ── Sub-components ────────────────────────────────────────────────────────────
function FreezeProtectedBanner({ lastApplied }) {
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yStr = yesterday.toISOString().slice(0, 10)
  if (lastApplied !== yStr) return null

  return (
    <div className="flex items-center gap-2.5 bg-sky-500/10 border border-sky-500/20 rounded-2xl px-4 py-3 mb-4">
      <span className="text-xl">🧊</span>
      <div>
        <p className="text-sky-300 text-sm font-semibold">Streak Freeze activated!</p>
        <p className="text-sky-400/60 text-xs">You missed yesterday — a freeze protected your streak.</p>
      </div>
    </div>
  )
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { user } = useAuth()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()

  const [todayStatus, setTodayStatus] = useState(null)
  const [challenge, setChallenge] = useState(null)
  const [loading, setLoading] = useState(true)
  const [markingRest, setMarkingRest] = useState(false)

  const fetchData = async () => {
    try {
      const [statusRes, challengeRes] = await Promise.all([
        checkinAPI.getTodayCheckin(),
        challengeAPI.getActiveChallenge(),
      ])
      setTodayStatus(statusRes.data)
      setChallenge(challengeRes.data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const handleMarkRestDay = async () => {
    setMarkingRest(true)
    try {
      await checkinAPI.markRestDay()
      await fetchData()
    } catch (err) {
      alert(err.response?.data?.detail || 'Could not mark rest day')
    } finally {
      setMarkingRest(false)
    }
  }

  const streak = user?.streak ?? {}
  const checkedInToday = todayStatus?.checked_in ?? false
  const isRestDay = todayStatus?.rest_day ?? false
  const restDaysUsed = todayStatus?.rest_days_this_week ?? 0
  const restDayLimit = todayStatus?.rest_day_limit ?? 2
  const freeze = todayStatus?.freeze ?? { available: 0, earned: 0, last_applied: null }
  const canMarkRest = !checkedInToday && !isRestDay && restDaysUsed < restDayLimit
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' })

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="px-4 pt-10 pb-4">

      {/* ── Date header ── */}
      <div className="mb-5 flex items-start justify-between">
        <div>
          <p className="text-white/40 text-xs">{today}</p>
          <h1 className="text-2xl font-bold text-white mt-0.5">
            Hey, {user?.name?.split(' ')[0]}! 👋
          </h1>
        </div>
        <button
          onClick={toggle}
          className="mt-1 w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
          style={{ background: 'var(--c-surface-2)', border: '1px solid var(--c-border)' }}
        >
          {theme === 'light' ? (
            <svg className="w-5 h-5 text-amber-400" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 7a5 5 0 100 10A5 5 0 0012 7z"/>
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none"/>
            </svg>
          ) : (
            <svg className="w-5 h-5 text-white/50" fill="currentColor" viewBox="0 0 24 24">
              <path d="M21 12.79A9 9 0 1111.21 3a7 7 0 109.79 9.79z"/>
            </svg>
          )}
        </button>
      </div>

      {/* ── Freeze protected banner ── */}
      <FreezeProtectedBanner lastApplied={freeze.last_applied} />

      {/* ── Today status banner ── */}
      {checkedInToday ? (
        <div className="rounded-2xl p-4 mb-5 flex items-center gap-3 bg-green-500/10 border border-green-500/20">
          <div className="text-2xl">✅</div>
          <div>
            <p className="font-semibold text-green-400">Checked in today!</p>
            <p className="text-white/40 text-xs">Great job — streak is safe.</p>
          </div>
        </div>
      ) : isRestDay ? (
        <div className="rounded-2xl p-4 mb-5 flex items-center gap-3 bg-violet-500/10 border border-violet-500/20">
          <div className="text-2xl">🏖️</div>
          <div>
            <p className="font-semibold text-violet-400">Rest day — enjoy recovery!</p>
            <p className="text-white/40 text-xs">
              {restDaysUsed}/{restDayLimit} rest days used this week · streak is safe
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl p-4 mb-5 bg-orange-500/10 border border-orange-500/20">
          <div className="flex items-center gap-3 mb-3">
            <div className="text-2xl">⏳</div>
            <div className="flex-1">
              <p className="font-semibold text-orange-400">Check-in pending</p>
              <p className="text-white/40 text-xs">
                Don't break your {streak.current || 0}-day streak!
              </p>
            </div>
            <button
              onClick={() => navigate('/checkin')}
              className="bg-orange-500 active:scale-95 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-all shrink-0"
            >
              Check In
            </button>
          </div>

          {/* Rest day option */}
          {canMarkRest && (
            <button
              onClick={handleMarkRestDay}
              disabled={markingRest}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border border-dashed border-violet-500/40 text-violet-400 text-xs font-medium hover:bg-violet-500/10 transition-colors disabled:opacity-50"
            >
              {markingRest ? (
                <span className="w-3.5 h-3.5 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />
              ) : (
                <span>🏖️</span>
              )}
              Mark as Rest Day ({restDayLimit - restDaysUsed} left this week)
            </button>
          )}
          {!canMarkRest && restDaysUsed >= restDayLimit && (
            <p className="text-center text-white/20 text-xs pt-1">
              Rest days for this week used up — go crush it! 💪
            </p>
          )}
        </div>
      )}

      {/* ── Goal card ── */}
      <div className="card mb-4 flex items-center gap-3">
        <span className="text-2xl">{getGoalEmoji(user?.goal)}</span>
        <div>
          <p className="text-white/40 text-xs">Your Goal</p>
          <p className="text-white font-semibold">{getGoalLabel(user?.goal)}</p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-white/40 text-xs">BMI</p>
          <p className="text-white font-semibold">{user?.bmi}</p>
        </div>
      </div>

      {/* ── Streak Card ── */}
      <div className="mb-4">
        <StreakCard
          streak={streak}
          checkedInToday={checkedInToday}
          isRestDay={isRestDay}
          freeze={freeze}
        />
      </div>

      {/* ── Challenge Card ── */}
      <div className="mb-4">
        <ChallengeCard challenge={challenge} onUpdate={fetchData} />
      </div>

      {/* ── Today's photo ── */}
      {checkedInToday && todayStatus?.image_url && (
        <div className="card">
          <p className="text-white/50 text-sm font-medium mb-3">Today's Check-in</p>
          <img
            src={fixImgUrl(todayStatus.thumbnail_url || todayStatus.image_url)}
            alt="Today's gym photo"
            className="w-full h-48 object-cover rounded-xl"
          />
          <p className="text-white/30 text-xs mt-2">
            {new Date(todayStatus.created_at).toLocaleTimeString('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
      )}

      {!checkedInToday && !isRestDay && (
        <button onClick={() => navigate('/checkin')} className="btn-primary mt-2">
          Check In Now
        </button>
      )}
    </div>
  )
}
