import React, { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

const QUOTES = [
  "The only bad workout is the one that didn't happen.",
  "Push yourself, because no one else is going to do it for you.",
  "Success starts with self-discipline.",
  "Your body can stand almost anything. It's your mind you have to convince.",
  "Don't stop when you're tired. Stop when you're done.",
  "It never gets easier. You just get stronger.",
  "Train insane or remain the same.",
  "No pain, no gain. Shut up and train.",
  "The hard part isn't getting your body in shape. The hard part is getting your mind in shape.",
  "Fitness is not about being better than someone else — it's about being better than you used to be.",
  "Take care of your body. It's the only place you have to live.",
  "One workout at a time. One day at a time. One rep at a time.",
  "Strive for progress, not perfection.",
  "The body achieves what the mind believes.",
  "Be stronger than your excuses.",
  "You don't have to be extreme. Just consistent.",
  "Results happen over time, not overnight. Work hard, stay consistent.",
  "Discipline is doing what needs to be done even when you don't want to.",
  "Champions aren't born. They're built — rep by rep.",
  "Every workout is a step toward the best version of yourself.",
  "The pain you feel today is the strength you'll feel tomorrow.",
  "Show up. Do the work. Trust the process.",
  "You are one workout away from a good mood.",
  "Excuses burn zero calories per hour.",
  "Fall in love with taking care of your body.",
  "A one-hour workout is 4% of your day. No excuses.",
  "Sore today. Strong tomorrow.",
  "Make yourself proud.",
  "Wake up. Work out. Look hot. Kick ass.",
  "Champions train. Losers complain.",
]

function getTimeSlot() {
  const h = new Date().getHours()
  if (h >= 5 && h < 12)  return { greeting: 'Good Morning',   emoji: '☀️',  grad: 'linear-gradient(160deg, #f59e0b, #ef4444)' }
  if (h >= 12 && h < 17) return { greeting: 'Good Afternoon', emoji: '💪',  grad: 'linear-gradient(160deg, #6366f1, #8b5cf6)' }
  if (h >= 17 && h < 21) return { greeting: 'Good Evening',   emoji: '🔥',  grad: 'linear-gradient(160deg, #ec4899, #7c3aed)' }
  return                         { greeting: 'Good Night',     emoji: '🌙',  grad: 'linear-gradient(160deg, #1e1b4b, #4f46e5)' }
}

// Show once per day
export function shouldShowGreeting() {
  const today = new Date().toISOString().slice(0, 10)
  return localStorage.getItem('gymstreak-greeting-shown') !== today
}

export function markGreetingShown() {
  const today = new Date().toISOString().slice(0, 10)
  localStorage.setItem('gymstreak-greeting-shown', today)
}

export default function GreetingBanner({ onDismiss }) {
  const { user } = useAuth()
  const [visible, setVisible] = useState(false)
  const firstName = user?.name?.split(' ')[0] || 'there'
  const { greeting, emoji, grad } = getTimeSlot()
  const quote = QUOTES[new Date().getDate() % QUOTES.length]

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 60)
    return () => clearTimeout(t)
  }, [])

  const dismiss = () => {
    setVisible(false)
    setTimeout(onDismiss, 300)
  }

  return (
    <div
      onClick={dismiss}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{
        background: grad,
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.4s ease',
      }}
    >
      {/* Emoji + greeting */}
      <div className="text-center mb-8" style={{ transform: visible ? 'translateY(0)' : 'translateY(20px)', transition: 'transform 0.4s ease' }}>
        <div className="text-8xl mb-5 select-none" style={{ filter: 'drop-shadow(0 0 30px rgba(255,255,255,0.4))' }}>
          {emoji}
        </div>
        <p className="text-white/70 text-base font-medium tracking-widest uppercase mb-2">{greeting}</p>
        <h1 className="text-4xl font-bold text-white">{firstName} 👋</h1>
      </div>

      {/* Quote card */}
      <div
        className="w-full max-w-xs rounded-3xl px-6 py-5 text-center"
        style={{ background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.2)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-white/90 text-sm italic leading-relaxed">"{quote}"</p>
      </div>

      {/* CTA */}
      <button
        onClick={dismiss}
        className="mt-10 bg-white font-bold text-gray-900 py-4 px-12 rounded-2xl active:scale-95 transition-transform shadow-2xl"
      >
        Let's Go! 💪
      </button>

      <p className="text-white/30 text-xs mt-4">Tap anywhere to continue</p>
    </div>
  )
}
