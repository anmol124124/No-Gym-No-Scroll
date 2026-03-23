import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { getDietPlan, GOAL_INFO } from '../data/dietPlans'

function MealCard({ meal }) {
  const [open, setOpen] = useState(false)
  const totalCal = meal.items.reduce((s, i) => s + i.cal, 0)
  const totalPro = meal.items.reduce((s, i) => s + i.pro, 0)

  return (
    <div className="rounded-2xl overflow-hidden border border-white/5" style={{ borderColor: `${meal.color}22` }}>
      {/* Header */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-4 py-3.5 text-left"
        style={{ background: `${meal.color}12` }}
      >
        <span className="text-2xl">{meal.icon}</span>
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-sm">{meal.name}</p>
          <p className="text-white/40 text-[11px]">{meal.time}</p>
        </div>
        <div className="text-right shrink-0 mr-2">
          <p className="text-white text-xs font-bold">{totalCal} kcal</p>
          <p className="text-white/40 text-[10px]">{totalPro}g protein</p>
        </div>
        <svg
          className={`w-4 h-4 text-white/30 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Items */}
      {open && (
        <div className="px-4 py-3 bg-[#13131f] flex flex-col gap-2.5">
          {meal.items.map((item, i) => (
            <div key={i} className="flex items-center justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium">{item.food}</p>
                <p className="text-white/40 text-[11px]">{item.qty}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-white/70 text-xs">{item.cal} kcal</p>
                <p className="text-white/30 text-[10px]">{item.pro}g pro</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Diet() {
  const { user } = useAuth()
  const goal = user?.goal || 'maintain'
  const goalInfo = GOAL_INFO[goal]

  const [dietType, setDietType] = useState('nonveg')
  const plan = getDietPlan(goal, dietType)

  return (
    <div className="pb-6">
      {/* Header */}
      <div className={`bg-gradient-to-r ${goalInfo.bg} px-4 pt-12 pb-6`}>
        <p className="text-white/70 text-xs font-medium uppercase tracking-widest mb-1">Your Diet Plan</p>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">{goalInfo.icon} {plan.label}</h1>
            <p className="text-white/70 text-xs mt-1 max-w-[220px]">{plan.tagline}</p>
          </div>
          <div className="text-right">
            <p className="text-white font-bold text-lg">~{plan.calories}</p>
            <p className="text-white/60 text-[10px] uppercase tracking-wide">kcal / day</p>
            <p className="text-white font-bold text-sm mt-1">~{plan.protein}g</p>
            <p className="text-white/60 text-[10px] uppercase tracking-wide">protein</p>
          </div>
        </div>
      </div>

      <div className="px-4 pt-4">
        {/* Veg / Non-Veg toggle */}
        <div className="flex gap-3 mb-5">
          <button
            onClick={() => setDietType('veg')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-2xl border text-sm font-semibold transition-all ${
              dietType === 'veg'
                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400'
                : 'border-white/10 bg-white/5 text-white/40'
            }`}
          >
            <span className="text-lg">🥦</span> Vegetarian
          </button>
          <button
            onClick={() => setDietType('nonveg')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-2xl border text-sm font-semibold transition-all ${
              dietType === 'nonveg'
                ? 'border-red-400 bg-red-400/15 text-red-400'
                : 'border-white/10 bg-white/5 text-white/40'
            }`}
          >
            <span className="text-lg">🍗</span> Non-Veg
          </button>
        </div>

        {/* Tips banner */}
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl px-4 py-3 mb-5 flex gap-3 items-start">
          <span className="text-lg shrink-0">💧</span>
          <p className="text-amber-300/80 text-xs leading-relaxed">
            Drink <span className="font-semibold text-amber-300">3–4 litres of water</span> daily. Avoid sugary drinks, maida, and packaged snacks. Home-cooked meals work best.
          </p>
        </div>

        {/* Meal cards */}
        <div className="flex flex-col gap-3">
          {plan.meals.map((meal) => (
            <MealCard key={meal.id} meal={meal} />
          ))}
        </div>

        {/* Footer note */}
        <div className="mt-5 bg-white/5 rounded-2xl px-4 py-3 text-center">
          <p className="text-white/30 text-[11px] leading-relaxed">
            These are general guidelines. Quantities may vary based on your body weight, activity level, and metabolism. Consult a nutritionist for a personalised plan.
          </p>
        </div>
      </div>
    </div>
  )
}
