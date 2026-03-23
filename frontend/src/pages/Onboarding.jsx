import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { userAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { calculateBMI, getBMICategory, getGoalLabel } from '../utils/bmi'

const INDIA_TIMEZONE = 'Asia/Calcutta'

export default function Onboarding() {
  const { refreshUser } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    heightUnit: 'cm',
    heightCm: '',
    heightFt: '',
    heightIn: '',
    weightKg: '',
    gymTime: '07:00',
    timezone: INDIA_TIMEZONE,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(null)

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const getHeightInCm = () => {
    if (form.heightUnit === 'cm') return parseFloat(form.heightCm)
    const feet = parseFloat(form.heightFt) || 0
    const inches = parseFloat(form.heightIn) || 0
    return Math.round((feet * 12 + inches) * 2.54)
  }

  const handlePreview = () => {
    setError('')
    const heightCm = getHeightInCm()
    const weightKg = parseFloat(form.weightKg)

    if (!heightCm || heightCm < 50 || heightCm > 300) {
      setError('Please enter a valid height')
      return
    }
    if (!weightKg || weightKg < 20 || weightKg > 500) {
      setError('Please enter a valid weight')
      return
    }

    const bmi = calculateBMI(weightKg, heightCm)
    const category = getBMICategory(bmi)
    setPreview({ bmi, category, heightCm, weightKg })
    setStep(2)
  }

  const handleSubmit = async () => {
    if (!preview) return
    setLoading(true)
    setError('')
    try {
      await userAPI.completeOnboarding({
        height_cm: preview.heightCm,
        weight_kg: preview.weightKg,
        gym_time: form.gymTime,
        timezone: form.timezone,
      })
      await refreshUser()
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save profile')
      setStep(1)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="px-6 py-10 flex flex-col flex-1">
      {/* Header */}
      <div className="mb-8">
        <div className="flex gap-1 mb-4">
          {[1, 2].map((s) => (
            <div key={s} className={`h-1 flex-1 rounded-full transition-all ${step >= s ? 'bg-indigo-500' : 'bg-white/10'}`} />
          ))}
        </div>
        <h1 className="text-2xl font-bold text-white">
          {step === 1 ? 'Set up your profile' : 'Your fitness goal'}
        </h1>
        <p className="text-white/40 text-sm mt-1">
          {step === 1 ? "We'll calculate your BMI and set a goal" : 'Based on your BMI'}
        </p>
      </div>

      {step === 1 && (
        <div className="flex flex-col gap-5 flex-1">
          {/* Height */}
          <div>
            <label className="text-white/60 text-xs font-medium block mb-2">Height</label>
            <div className="flex gap-2 mb-2">
              {['cm', 'ft'].map((unit) => (
                <button
                  key={unit}
                  onClick={() => setForm({ ...form, heightUnit: unit })}
                  className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                    form.heightUnit === unit
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white/5 text-white/50'
                  }`}
                >
                  {unit === 'cm' ? 'Centimeters' : 'Feet/Inches'}
                </button>
              ))}
            </div>
            {form.heightUnit === 'cm' ? (
              <input
                type="number"
                placeholder="e.g. 175"
                value={form.heightCm}
                onChange={set('heightCm')}
                className="input-field"
                min={50}
                max={300}
              />
            ) : (
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Feet (e.g. 5)"
                  value={form.heightFt}
                  onChange={set('heightFt')}
                  className="input-field"
                  min={1}
                  max={9}
                />
                <input
                  type="number"
                  placeholder="Inches (e.g. 9)"
                  value={form.heightIn}
                  onChange={set('heightIn')}
                  className="input-field"
                  min={0}
                  max={11}
                />
              </div>
            )}
          </div>

          {/* Weight */}
          <div>
            <label className="text-white/60 text-xs font-medium block mb-1.5">Weight (kg)</label>
            <input
              type="number"
              placeholder="e.g. 70"
              value={form.weightKg}
              onChange={set('weightKg')}
              className="input-field"
              min={20}
              max={500}
              step={0.1}
            />
          </div>

          {/* Gym Time */}
          <div>
            <label className="text-white/60 text-xs font-medium block mb-1.5">Preferred Gym Time</label>
            <input
              type="time"
              value={form.gymTime}
              onChange={set('gymTime')}
              className="input-field"
            />
            <p className="text-white/30 text-xs mt-1">We'll send your reminder at this time</p>
          </div>


          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button onClick={handlePreview} className="btn-primary mt-auto">
            Calculate My Goal
          </button>
        </div>
      )}

      {step === 2 && preview && (
        <div className="flex flex-col gap-5 flex-1">
          {/* BMI Result */}
          <div className="card text-center py-8">
            <p className="text-white/50 text-sm mb-2">Your BMI</p>
            <div className="text-6xl font-bold mb-2" style={{ color: preview.category.color }}>
              {preview.bmi}
            </div>
            <div
              className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold mb-1"
              style={{ backgroundColor: `${preview.category.color}20`, color: preview.category.color }}
            >
              {preview.category.label}
            </div>
            <p className="text-white/40 text-xs mt-1">
              {preview.heightCm} cm · {preview.weightKg} kg
            </p>
          </div>

          {/* Goal */}
          <div className="card flex items-center gap-4">
            <div className="text-3xl">
              {preview.category.goal === 'gain_weight' ? '💪' : preview.category.goal === 'lose_weight' ? '🔥' : '⚖️'}
            </div>
            <div>
              <p className="text-white/50 text-xs">Your Goal</p>
              <p className="text-white font-semibold text-lg">{getGoalLabel(preview.category.goal)}</p>
              <p className="text-white/40 text-xs">
                {preview.category.goal === 'gain_weight'
                  ? 'Focus on strength training and calorie surplus'
                  : preview.category.goal === 'lose_weight'
                  ? 'Combine cardio with strength training'
                  : 'Maintain your healthy lifestyle'}
              </p>
            </div>
          </div>

          {/* Gym time confirmation */}
          <div className="card flex items-center gap-4">
            <div className="text-2xl">⏰</div>
            <div>
              <p className="text-white/50 text-xs">Daily Reminder</p>
              <p className="text-white font-semibold">{form.gymTime}</p>
              <p className="text-white/40 text-xs">IST (India)</p>
            </div>
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex gap-3 mt-auto">
            <button onClick={() => setStep(1)} className="btn-secondary flex-1">
              Edit
            </button>
            <button onClick={handleSubmit} disabled={loading} className="btn-primary flex-1">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Saving...
                </span>
              ) : (
                "Let's Go!"
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
