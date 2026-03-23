import React, { useState, useEffect } from 'react'
import { userAPI, checkinAPI, challengeAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import ProgressChart from '../components/ProgressChart'
import { getGoalLabel, getGoalEmoji, getBMICategory } from '../utils/bmi'

const fixImgUrl = (url) => {
  if (!url) return url
  return url.replace(/^https?:\/\/localhost:\d+/, '')
}

export default function Progress() {
  const { user, refreshUser } = useAuth()
  const [weightHistory, setWeightHistory] = useState([])
  const [checkinHistory, setCheckinHistory] = useState([])
  const [challengeHistory, setChallengeHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [updateWeight, setUpdateWeight] = useState('')
  const [updating, setUpdating] = useState(false)
  const [updateMsg, setUpdateMsg] = useState('')

  useEffect(() => {
    Promise.all([
      userAPI.getWeightHistory(),
      checkinAPI.getHistory(60),
      challengeAPI.getChallengeHistory(),
    ]).then(([wRes, cRes, chRes]) => {
      setWeightHistory(wRes.data.history || [])
      setCheckinHistory(cRes.data.checkins || [])
      setChallengeHistory(chRes.data.challenges || [])
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  const handleUpdateWeight = async (e) => {
    e.preventDefault()
    const val = parseFloat(updateWeight)
    if (!val || val < 20 || val > 500) return
    setUpdating(true)
    setUpdateMsg('')
    try {
      const { data } = await userAPI.updateWeight({ weight_kg: val })
      setUpdateMsg(`Updated! New BMI: ${data.bmi}`)
      setUpdateWeight('')
      await refreshUser()
      const { data: wData } = await userAPI.getWeightHistory()
      setWeightHistory(wData.history || [])
    } catch (e) {
      setUpdateMsg('Failed to update weight')
    } finally {
      setUpdating(false)
    }
  }

  const bmiCategory = user?.bmi ? getBMICategory(user.bmi) : null

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="px-4 pt-10 pb-4">
      <h1 className="text-2xl font-bold text-white mb-6">Progress</h1>

      {/* Stats overview */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Total Check-ins', value: checkinHistory.length },
          { label: 'Best Streak', value: `${user?.streak?.longest ?? 0}d` },
          { label: 'Current BMI', value: user?.bmi ?? '—' },
        ].map(({ label, value }) => (
          <div key={label} className="card text-center py-3 px-2">
            <p className="text-xl font-bold text-white">{value}</p>
            <p className="text-white/40 text-xs mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* BMI & Goal */}
      {bmiCategory && (
        <div className="card mb-4 flex items-center gap-4">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
            style={{ backgroundColor: `${bmiCategory.color}20` }}
          >
            {getGoalEmoji(user.goal)}
          </div>
          <div className="flex-1">
            <p className="text-white font-semibold">{getGoalLabel(user.goal)}</p>
            <p className="text-white/40 text-xs">BMI {user.bmi} · {bmiCategory.label}</p>
          </div>
          <div className="text-right">
            <p className="text-white/40 text-xs">Current</p>
            <p className="font-bold" style={{ color: bmiCategory.color }}>{user.bmi}</p>
          </div>
        </div>
      )}

      {/* Weight update */}
      <div className="card mb-4">
        <p className="text-white/50 text-sm font-medium mb-3">Update Weight</p>
        <form onSubmit={handleUpdateWeight} className="flex gap-2">
          <input
            type="number"
            placeholder="e.g. 72.5 kg"
            value={updateWeight}
            onChange={(e) => setUpdateWeight(e.target.value)}
            className="input-field flex-1"
            step={0.1}
            min={20}
            max={500}
          />
          <button
            type="submit"
            disabled={updating}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-5 py-3 rounded-xl transition-all active:scale-95 disabled:opacity-50 shrink-0"
          >
            {updating ? '...' : 'Save'}
          </button>
        </form>
        {updateMsg && (
          <p className={`text-xs mt-2 ${updateMsg.startsWith('Failed') ? 'text-red-400' : 'text-green-400'}`}>
            {updateMsg}
          </p>
        )}
      </div>

      {/* Weight chart */}
      <div className="mb-4">
        <ProgressChart weightHistory={weightHistory} />
      </div>

      {/* Challenge history */}
      {challengeHistory.length > 0 && (
        <div className="card mb-4">
          <p className="text-white/50 text-sm font-medium mb-3">Challenge History</p>
          <div className="space-y-2">
            {challengeHistory.map((ch) => (
              <div key={ch.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <div>
                  <p className="text-white text-sm font-medium">{ch.duration_days}-Day Challenge</p>
                  <p className="text-white/40 text-xs">{ch.start_date} → {ch.end_date}</p>
                </div>
                <div className="text-right">
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                      ch.status === 'completed'
                        ? 'bg-green-500/20 text-green-400'
                        : ch.status === 'active'
                        ? 'bg-indigo-500/20 text-indigo-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {ch.status === 'completed' ? 'Done' : ch.status === 'active' ? 'Active' : 'Failed'}
                  </span>
                  <p className="text-white/30 text-xs mt-1">{ch.completed_days}/{ch.duration_days} days</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent check-in grid */}
      {checkinHistory.length > 0 && (
        <div className="card">
          <p className="text-white/50 text-sm font-medium mb-3">
            Recent Check-ins ({checkinHistory.length})
          </p>
          <div className="grid grid-cols-4 gap-2">
            {checkinHistory.slice(0, 16).map((c) => (
              <div key={c.id} className="relative aspect-square rounded-xl overflow-hidden bg-white/5">
                <img
                  src={fixImgUrl(c.thumbnail_url || c.image_url)}
                  alt={c.date}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute bottom-0 inset-x-0 bg-black/50 text-white text-[9px] text-center py-0.5">
                  {c.date.slice(5)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
