import React, { useState } from 'react'

export default function ExerciseCard({ exercise, index }) {
  const [expanded, setExpanded] = useState(false)
  const [imgError, setImgError] = useState(false)

  const { name, category, equipment, primaryMuscle, secondaryMuscles,
    sets, reps, rest, instructions, tip, image, color } = exercise

  return (
    <div className="rounded-2xl overflow-hidden border border-white/5 bg-[#1a1a2e]">
      {/* Exercise image */}
      <div className="relative w-full h-48 bg-[#111] overflow-hidden">
        {!imgError ? (
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          // Fallback when image fails to load
          <div
            className="w-full h-full flex flex-col items-center justify-center gap-2"
            style={{ background: `linear-gradient(135deg, ${color}22, ${color}44)` }}
          >
            <div className="text-5xl">💪</div>
            <p className="text-white/40 text-xs">{primaryMuscle}</p>
          </div>
        )}

        {/* Index badge */}
        <div
          className="absolute top-3 left-3 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
          style={{ backgroundColor: color }}
        >
          {index + 1}
        </div>

        {/* Category badge */}
        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm text-white/70 text-[10px] font-medium px-2 py-1 rounded-full">
          {category}
        </div>
      </div>

      {/* Info */}
      <div className="p-4">
        <h3 className="text-white font-semibold text-base leading-tight mb-1">{name}</h3>

        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full" style={{ backgroundColor: `${color}22`, color }}>
            {primaryMuscle}
          </span>
          {secondaryMuscles.map(m => (
            <span key={m} className="text-[10px] text-white/40 bg-white/5 px-2 py-0.5 rounded-full">{m}</span>
          ))}
        </div>

        {/* Sets / Reps / Rest */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          {[
            { label: 'Sets', value: sets },
            { label: 'Reps', value: reps },
            { label: 'Rest', value: rest },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white/5 rounded-xl py-2 text-center">
              <p className="text-white font-bold text-sm">{value}</p>
              <p className="text-white/40 text-[10px] mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Equipment */}
        <p className="text-white/30 text-xs mb-3">Equipment: {equipment}</p>

        {/* Expand instructions */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-between text-sm text-white/60 py-2 border-t border-white/5"
        >
          <span className="font-medium">How to perform</span>
          <svg
            className={`w-4 h-4 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {expanded && (
          <div className="pt-3 space-y-2">
            {instructions.map((step, i) => (
              <div key={i} className="flex gap-2.5">
                <span
                  className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold mt-0.5"
                  style={{ backgroundColor: `${color}30`, color }}
                >
                  {i + 1}
                </span>
                <p className="text-white/60 text-xs leading-relaxed">{step}</p>
              </div>
            ))}

            {tip && (
              <div className="mt-3 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 flex gap-2">
                <span className="text-sm shrink-0">💡</span>
                <p className="text-amber-300/80 text-xs leading-relaxed">{tip}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
