import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [gender, setGender] = useState('male')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    try {
      await signup(form.name, form.email, form.password, gender)
      navigate('/onboarding', { replace: true })
    } catch (err) {
      setError(err.response?.data?.detail || 'Signup failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  return (
    <div className="flex flex-col items-center justify-center px-6 py-10 flex-1">
      <div className="mb-8 text-center">
        <div className="text-5xl mb-2 streak-flame">🏋️</div>
        <h1 className="text-3xl font-bold text-white">GymStreak</h1>
        <p className="text-white/40 mt-1 text-sm">Start your streak today</p>
      </div>

      <div className="w-full max-w-sm">
        <h2 className="text-xl font-semibold text-white mb-6">Create account</h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-white/60 text-xs font-medium block mb-1.5">Full Name</label>
            <input
              type="text"
              autoComplete="name"
              placeholder="Alex Johnson"
              value={form.name}
              onChange={set('name')}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="text-white/60 text-xs font-medium block mb-1.5">Email</label>
            <input
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={set('email')}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="text-white/60 text-xs font-medium block mb-1.5">Password</label>
            <input
              type="password"
              autoComplete="new-password"
              placeholder="Min 6 characters"
              value={form.password}
              onChange={set('password')}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="text-white/60 text-xs font-medium block mb-1.5">Confirm Password</label>
            <input
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              value={form.confirmPassword}
              onChange={set('confirmPassword')}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="text-white/60 text-xs font-medium block mb-2">I am a</label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setGender('male')}
                className={`flex-1 flex flex-col items-center gap-2 py-3 rounded-2xl border transition-all ${
                  gender === 'male'
                    ? 'border-indigo-500 bg-indigo-500/15 text-white'
                    : 'border-white/10 bg-white/5 text-white/40'
                }`}
              >
                <span className="text-2xl">👨</span>
                <span className="text-xs font-semibold">Male</span>
              </button>
              <button
                type="button"
                onClick={() => setGender('female')}
                className={`flex-1 flex flex-col items-center gap-2 py-3 rounded-2xl border transition-all ${
                  gender === 'female'
                    ? 'border-pink-500 bg-pink-500/15 text-white'
                    : 'border-white/10 bg-white/5 text-white/40'
                }`}
              >
                <span className="text-2xl">👩</span>
                <span className="text-xs font-semibold">Female</span>
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary mt-2">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Creating account...
              </span>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <p className="text-center text-white/40 text-sm mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-400 font-medium hover:text-indigo-300">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
