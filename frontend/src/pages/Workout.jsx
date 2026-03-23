import React, { useState, useEffect, useRef } from 'react'
import { WORKOUT_PLANS } from '../data/workoutPlans'
import ExerciseCard from '../components/ExerciseCard'
import { useAuth } from '../contexts/AuthContext'
import { workoutAPI } from '../services/api'

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatTime(sec) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

function isBodyweight(ex) {
  return ex.equipment?.toLowerCase().includes('bodyweight')
}

function initLogs(day, lastSession) {
  const logs = {}
  day.exercises.forEach((ex) => {
    const lastEx = lastSession?.exercises?.find((e) => e.exercise_id === ex.id)
    const lastSets = lastEx?.sets || []
    logs[ex.id] = {
      sets: Array.from({ length: ex.sets }, (_, i) => ({
        weight_kg: lastSets[i]?.weight_kg != null ? String(lastSets[i].weight_kg) : '',
        reps: lastSets[i]?.reps != null ? String(lastSets[i].reps) : '',
        completed: false,
      })),
    }
  })
  return logs
}

// ── Step 1: Choose Plan ───────────────────────────────────────────────────────
function PlanSelect({ onSelect, gender }) {
  const plans = WORKOUT_PLANS.filter((p) => p.gender === gender)
  return (
    <div className="px-4 pt-10 pb-4">
      <h1 className="text-2xl font-bold text-white mb-1">Workout Plans</h1>
      <p className="text-white/40 text-sm mb-6">Choose your training style</p>
      <div className="flex flex-col gap-4">
        {plans.map((plan) => (
          <button
            key={plan.id}
            onClick={() => onSelect(plan)}
            className="text-left rounded-2xl overflow-hidden border border-white/5 active:scale-95 transition-transform"
          >
            <div className={`bg-gradient-to-r ${plan.gradient} px-5 py-4`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/70 text-xs font-medium uppercase tracking-widest mb-1">{plan.shortName}</p>
                  <h2 className="text-white font-bold text-xl">{plan.name}</h2>
                </div>
                <span className="text-4xl">{plan.icon}</span>
              </div>
            </div>
            <div className="bg-[#1a1a2e] px-5 py-4">
              <p className="text-white/50 text-sm mb-4">{plan.description}</p>
              <div className="flex gap-4">
                <div>
                  <p className="text-white/30 text-[10px] uppercase tracking-wide">Frequency</p>
                  <p className="text-white text-xs font-medium mt-0.5">{plan.frequency}</p>
                </div>
                <div>
                  <p className="text-white/30 text-[10px] uppercase tracking-wide">Level</p>
                  <p className="text-white text-xs font-medium mt-0.5">{plan.level}</p>
                </div>
                <div>
                  <p className="text-white/30 text-[10px] uppercase tracking-wide">Days</p>
                  <p className="text-white text-xs font-medium mt-0.5">{plan.days.length} training days</p>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

// ── Step 2: Choose Day ────────────────────────────────────────────────────────
function DaySelect({ plan, onBack, onSelect }) {
  return (
    <div className="px-4 pt-10 pb-4">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="p-2 rounded-xl bg-white/5 shrink-0">
          <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
          <p className="text-white/40 text-xs">{plan.name}</p>
          <h1 className="text-xl font-bold text-white">Pick your day</h1>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        {plan.days.map((day) => (
          <button
            key={day.id}
            onClick={() => onSelect(day)}
            className="bg-[#1a1a2e] border border-white/5 rounded-2xl p-4 text-left active:scale-95 transition-transform flex items-center gap-4"
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
              style={{ backgroundColor: `${day.color}22` }}
            >
              {day.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: `${day.color}22`, color: day.color }}
                >
                  {day.label}
                </span>
              </div>
              <h3 className="text-white font-semibold">{day.name}</h3>
              <p className="text-white/40 text-xs mt-0.5 truncate">{day.muscles.join(' · ')}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-white font-bold">{day.exercises.length}</p>
              <p className="text-white/30 text-[10px]">exercises</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

// ── Step 3: Exercise Preview (with Start Workout CTA) ─────────────────────────
function ExerciseList({ plan, day, onBack, onStartWorkout, starting }) {
  const totalSets = day.exercises.reduce((sum, ex) => sum + ex.sets, 0)
  const estMinutes = Math.round(totalSets * 2.5)

  return (
    <div className="pb-4">
      <div
        className="sticky top-0 z-10 px-4 pt-10 pb-4"
        style={{ background: 'linear-gradient(to bottom, #0f0f1a 80%, transparent)' }}
      >
        <div className="flex items-center gap-3 mb-3">
          <button onClick={onBack} className="p-2 rounded-xl bg-white/5 shrink-0">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <p className="text-white/40 text-xs">{plan.name}</p>
            <h1 className="text-xl font-bold text-white">{day.name}</h1>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {day.muscles.map((m) => (
            <span
              key={m}
              className="text-[10px] font-medium px-2.5 py-1 rounded-full"
              style={{ backgroundColor: `${day.color}20`, color: day.color }}
            >
              {m}
            </span>
          ))}
        </div>
        <div className="flex gap-3">
          {[
            { label: 'Exercises', value: day.exercises.length },
            { label: 'Total Sets', value: totalSets },
            { label: 'Est. Time', value: `~${estMinutes}m` },
          ].map(({ label, value }) => (
            <div key={label} className="flex-1 bg-white/5 rounded-xl py-2 text-center">
              <p className="text-white font-bold text-sm">{value}</p>
              <p className="text-white/30 text-[10px]">{label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 flex flex-col gap-4">
        {day.exercises.map((exercise, i) => (
          <ExerciseCard key={exercise.id} exercise={exercise} index={i} />
        ))}

        {/* Start Workout CTA */}
        <button
          onClick={onStartWorkout}
          disabled={starting}
          className="w-full py-4 rounded-2xl font-bold text-white text-base flex items-center justify-center gap-2 active:scale-95 transition-transform"
          style={{ background: `linear-gradient(135deg, ${day.color}cc, ${day.color}88)` }}
        >
          {starting ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Loading...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Start Workout
            </>
          )}
        </button>

        <div className="text-center py-2">
          <p className="text-white/20 text-xs">End of {day.name}</p>
        </div>
      </div>
    </div>
  )
}

// ── Step 4: Active Workout Session ────────────────────────────────────────────
function SetRow({ setIdx, set, bodyweight, onChange, onToggle }) {
  return (
    <div
      className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-colors ${
        set.completed ? 'bg-emerald-500/10' : 'bg-white/4'
      }`}
    >
      {/* Set number */}
      <span className="text-white/30 text-xs font-bold w-6 text-center shrink-0">
        {setIdx + 1}
      </span>

      {/* Weight */}
      {!bodyweight ? (
        <div className="flex items-center gap-1 flex-1">
          <input
            type="number"
            inputMode="decimal"
            placeholder="0"
            value={set.weight_kg}
            onChange={(e) => onChange('weight_kg', e.target.value)}
            className="w-full bg-white/8 border border-white/10 rounded-lg px-2 py-1.5 text-white text-sm text-center focus:outline-none focus:border-white/30"
          />
          <span className="text-white/30 text-[10px] shrink-0">kg</span>
        </div>
      ) : (
        <div className="flex-1 text-center">
          <span className="text-white/30 text-xs">BW</span>
        </div>
      )}

      {/* Reps */}
      <div className="flex items-center gap-1 flex-1">
        <input
          type="number"
          inputMode="numeric"
          placeholder="0"
          value={set.reps}
          onChange={(e) => onChange('reps', e.target.value)}
          className="w-full bg-white/8 border border-white/10 rounded-lg px-2 py-1.5 text-white text-sm text-center focus:outline-none focus:border-white/30"
        />
        <span className="text-white/30 text-[10px] shrink-0">reps</span>
      </div>

      {/* Done toggle */}
      <button
        onClick={onToggle}
        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
          set.completed ? 'bg-emerald-500 text-white' : 'bg-white/8 text-white/30'
        }`}
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </button>
    </div>
  )
}

function ExerciseLogger({ ex, log, lastEx, onSetChange, onSetToggle, onAddSet }) {
  const bw = isBodyweight(ex)
  const lastHint = lastEx?.sets?.length
    ? lastEx.sets.map((s) => (s.weight_kg != null ? `${s.weight_kg}kg×${s.reps}` : `×${s.reps}`)).join('  ')
    : null

  return (
    <div className="bg-[#1a1a2e] rounded-2xl overflow-hidden border border-white/5">
      {/* Exercise header */}
      <div className="flex items-center gap-3 px-4 py-3">
        <img
          src={ex.image}
          alt={ex.name}
          className="w-12 h-12 rounded-xl object-cover shrink-0 bg-white/5"
          onError={(e) => { e.target.style.display = 'none' }}
        />
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-sm leading-tight">{ex.name}</p>
          <p className="text-white/30 text-[11px] mt-0.5">{ex.primaryMuscle} · {ex.equipment}</p>
        </div>
      </div>

      {/* Last time hint */}
      {lastHint && (
        <div className="mx-4 mb-2 px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center gap-2">
          <svg className="w-3.5 h-3.5 text-indigo-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-indigo-300 text-[11px] truncate">Last time: {lastHint}</p>
        </div>
      )}

      {/* Column headers */}
      <div className="flex items-center gap-2 px-3 mb-1">
        <span className="w-6 shrink-0" />
        {!bw && <p className="flex-1 text-white/20 text-[10px] text-center uppercase tracking-wide">Weight</p>}
        {bw && <p className="flex-1 text-white/20 text-[10px] text-center uppercase tracking-wide" />}
        <p className="flex-1 text-white/20 text-[10px] text-center uppercase tracking-wide">Reps</p>
        <span className="w-8 shrink-0" />
      </div>

      {/* Set rows */}
      <div className="flex flex-col gap-1.5 px-3 pb-3">
        {log.sets.map((set, i) => (
          <SetRow
            key={i}
            setIdx={i}
            set={set}
            bodyweight={bw}
            onChange={(field, val) => onSetChange(ex.id, i, field, val)}
            onToggle={() => onSetToggle(ex.id, i)}
          />
        ))}

        {/* Add set */}
        <button
          onClick={() => onAddSet(ex.id, log)}
          className="flex items-center justify-center gap-1.5 py-2 rounded-xl border border-dashed border-white/10 text-white/30 text-xs hover:border-white/20 transition-colors mt-1"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Add Set
        </button>
      </div>
    </div>
  )
}

function WorkoutComplete({ plan, day, elapsed, totalSets, onDone }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 flex-1 text-center">
      <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center mb-6">
        <svg className="w-10 h-10 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h1 className="text-2xl font-bold text-white mb-1">Workout Done!</h1>
      <p className="text-white/40 text-sm mb-8">{day.name} · {plan.name}</p>

      <div className="flex gap-4 mb-10">
        <div className="bg-white/5 rounded-2xl px-6 py-4 text-center">
          <p className="text-white font-bold text-2xl">{formatTime(elapsed)}</p>
          <p className="text-white/30 text-[11px] mt-1 uppercase tracking-wide">Duration</p>
        </div>
        <div className="bg-white/5 rounded-2xl px-6 py-4 text-center">
          <p className="text-white font-bold text-2xl">{totalSets}</p>
          <p className="text-white/30 text-[11px] mt-1 uppercase tracking-wide">Sets Done</p>
        </div>
      </div>

      <button
        onClick={onDone}
        className="btn-primary w-full"
      >
        Back to Workouts
      </button>
    </div>
  )
}

function WorkoutSession({ plan, day, lastSession, onDone }) {
  const [logs, setLogs] = useState(() => initLogs(day, lastSession))
  const startTimeRef = useRef(Date.now())
  const [elapsed, setElapsed] = useState(0)
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState(false)
  const [completedSetsCount, setCompletedSetsCount] = useState(0)

  const totalSets = Object.values(logs).reduce((s, ex) => s + ex.sets.length, 0)

  // Count completed sets
  useEffect(() => {
    const count = Object.values(logs).reduce(
      (s, ex) => s + ex.sets.filter((set) => set.completed).length,
      0
    )
    setCompletedSetsCount(count)
  }, [logs])

  // Timer
  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000))
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const updateSet = (exId, setIdx, field, value) => {
    setLogs((prev) => ({
      ...prev,
      [exId]: {
        sets: prev[exId].sets.map((s, i) => (i === setIdx ? { ...s, [field]: value } : s)),
      },
    }))
  }

  const toggleSet = (exId, setIdx) => {
    setLogs((prev) => ({
      ...prev,
      [exId]: {
        sets: prev[exId].sets.map((s, i) =>
          i === setIdx ? { ...s, completed: !s.completed } : s
        ),
      },
    }))
  }

  const addSet = (exId, log) => {
    const last = log.sets[log.sets.length - 1]
    setLogs((prev) => ({
      ...prev,
      [exId]: {
        sets: [
          ...prev[exId].sets,
          { weight_kg: last?.weight_kg || '', reps: last?.reps || '', completed: false },
        ],
      },
    }))
  }

  const handleFinish = async () => {
    setSaving(true)
    try {
      const exercises = day.exercises
        .map((ex) => ({
          exercise_id: ex.id,
          exercise_name: ex.name,
          sets: logs[ex.id].sets
            .filter((s) => s.completed)
            .map((s, i) => ({
              set_no: i + 1,
              weight_kg: s.weight_kg !== '' ? parseFloat(s.weight_kg) : null,
              reps: s.reps !== '' ? parseInt(s.reps) : null,
              completed: true,
            })),
        }))
        .filter((ex) => ex.sets.length > 0)

      await workoutAPI.logWorkout({
        plan_id: plan.id,
        plan_name: plan.name,
        day_id: day.id,
        day_name: day.name,
        exercises,
        duration_minutes: Math.round(elapsed / 60),
      })
      setDone(true)
    } catch (err) {
      console.error('Failed to save workout:', err)
    } finally {
      setSaving(false)
    }
  }

  if (done) {
    return (
      <WorkoutComplete
        plan={plan}
        day={day}
        elapsed={elapsed}
        totalSets={completedSetsCount}
        onDone={onDone}
      />
    )
  }

  const progress = totalSets > 0 ? completedSetsCount / totalSets : 0

  return (
    <div className="pb-6">
      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-[#0f0f1a]/95 backdrop-blur-sm border-b border-white/5">
        <div className="flex items-center gap-3 px-4 pt-10 pb-3">
          {/* Timer */}
          <div className="flex items-center gap-1.5 bg-white/5 rounded-xl px-3 py-1.5 shrink-0">
            <svg className="w-3.5 h-3.5 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-white text-sm font-mono font-bold">{formatTime(elapsed)}</span>
          </div>

          {/* Title */}
          <div className="flex-1 min-w-0 text-center">
            <p className="text-white/40 text-[10px] uppercase tracking-wide">{plan.name}</p>
            <p className="text-white font-bold text-sm truncate">{day.name}</p>
          </div>

          {/* Finish */}
          <button
            onClick={handleFinish}
            disabled={saving}
            className="bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-xl shrink-0 active:scale-95 transition-transform disabled:opacity-50"
          >
            {saving ? '...' : 'Finish'}
          </button>
        </div>

        {/* Progress bar */}
        <div className="mx-4 mb-3 h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-300"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        <p className="text-center text-white/30 text-[11px] pb-2">
          {completedSetsCount} / {totalSets} sets completed
        </p>
      </div>

      {/* Exercise loggers */}
      <div className="px-4 pt-4 flex flex-col gap-4">
        {day.exercises.map((ex) => (
          <ExerciseLogger
            key={ex.id}
            ex={ex}
            log={logs[ex.id]}
            lastEx={lastSession?.exercises?.find((e) => e.exercise_id === ex.id)}
            onSetChange={updateSet}
            onSetToggle={toggleSet}
            onAddSet={addSet}
          />
        ))}

        {/* Bottom finish button */}
        <button
          onClick={handleFinish}
          disabled={saving}
          className="w-full py-4 rounded-2xl bg-emerald-500 text-white font-bold text-base active:scale-95 transition-transform disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {saving ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Finish Workout
            </>
          )}
        </button>
      </div>
    </div>
  )
}

// ── Main Workout Page ─────────────────────────────────────────────────────────
export default function Workout() {
  const { user } = useAuth()
  const gender = user?.gender || 'male'

  const [plan, setPlan] = useState(null)
  const [day, setDay] = useState(null)
  const [session, setSession] = useState(null)   // null | { lastSession }
  const [starting, setStarting] = useState(false)

  const handleStartWorkout = async () => {
    setStarting(true)
    let lastSession = null
    try {
      const { data } = await workoutAPI.getLastSession(plan.id, day.id)
      if (data.found) lastSession = data
    } catch {}
    setSession({ lastSession })
    setStarting(false)
  }

  // Active session
  if (plan && day && session) {
    return (
      <WorkoutSession
        plan={plan}
        day={day}
        lastSession={session.lastSession}
        onDone={() => { setSession(null); setDay(null) }}
      />
    )
  }

  // Preview exercises
  if (plan && day) {
    return (
      <ExerciseList
        plan={plan}
        day={day}
        onBack={() => setDay(null)}
        onStartWorkout={handleStartWorkout}
        starting={starting}
      />
    )
  }

  if (plan) {
    return <DaySelect plan={plan} onBack={() => setPlan(null)} onSelect={setDay} />
  }

  return <PlanSelect onSelect={setPlan} gender={gender} />
}
