import React from 'react'

export default function StreakCard({
  streak = {},
  checkedInToday = false,
  isRestDay = false,
  freeze = { available: 0, earned: 0 },
}) {
  const current = streak.current ?? 0
  const longest = streak.longest ?? 0
  const total = streak.total ?? 0
  const freezesAvailable = freeze.available ?? 0
  const nextFreezeIn = total > 0 ? 10 - (total % 10) : 10

  const statusBadge = () => {
    if (checkedInToday)
      return (
        <span className="inline-flex items-center gap-1 mt-2 px-2.5 py-1 bg-green-500/20 text-green-400 text-xs font-medium rounded-full">
          <span className="w-1.5 h-1.5 bg-green-400 rounded-full" />
          Completed today
        </span>
      )
    if (isRestDay)
      return (
        <span className="inline-flex items-center gap-1 mt-2 px-2.5 py-1 bg-violet-500/20 text-violet-400 text-xs font-medium rounded-full">
          <span className="w-1.5 h-1.5 bg-violet-400 rounded-full" />
          Rest day
        </span>
      )
    return (
      <span className="inline-flex items-center gap-1 mt-2 px-2.5 py-1 bg-orange-500/20 text-orange-400 text-xs font-medium rounded-full">
        <span className="w-1.5 h-1.5 bg-orange-400 rounded-full animate-pulse" />
        Pending today
      </span>
    )
  }

  return (
    <div className="card glow-indigo relative overflow-hidden">
      <div className="absolute -top-8 -right-8 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl" />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-white/50 text-sm font-medium mb-1">Current Streak</p>
          <div className="flex items-end gap-2">
            <span className="text-5xl font-bold text-white">{current}</span>
            <span className="text-white/50 text-lg pb-1">days</span>
          </div>
          {statusBadge()}
        </div>
        <div className="text-5xl streak-flame select-none">
          {current >= 7 ? '🔥' : current >= 3 ? '✨' : '💪'}
        </div>
      </div>

      {/* Stats row */}
      <div className="mt-4 pt-4 border-t border-white/5 flex gap-6">
        <div>
          <p className="text-white/40 text-xs">Longest</p>
          <p className="text-white font-semibold">{longest} days</p>
        </div>
        <div>
          <p className="text-white/40 text-xs">Total Check-ins</p>
          <p className="text-white font-semibold">{total}</p>
        </div>
      </div>

      {/* Streak Freeze row */}
      <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-base">🧊</span>
          <div>
            <p className="text-white/70 text-xs font-semibold">
              {freezesAvailable} Streak {freezesAvailable === 1 ? 'Freeze' : 'Freezes'}
            </p>
            <p className="text-white/30 text-[10px]">
              {freezesAvailable > 0
                ? 'Auto-applied if you miss a day'
                : `Next freeze in ${nextFreezeIn} check-in${nextFreezeIn === 1 ? '' : 's'}`}
            </p>
          </div>
        </div>
        {freezesAvailable > 0 && (
          <div className="flex gap-1">
            {Array.from({ length: Math.min(freezesAvailable, 5) }).map((_, i) => (
              <div key={i} className="w-5 h-5 rounded-md bg-sky-500/30 flex items-center justify-center text-[10px]">
                🧊
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
