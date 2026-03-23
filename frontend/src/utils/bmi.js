export function calculateBMI(weightKg, heightCm) {
  const heightM = heightCm / 100
  return parseFloat((weightKg / (heightM * heightM)).toFixed(1))
}

export function getBMICategory(bmi) {
  if (bmi < 18.5) return { label: 'Underweight', color: '#60a5fa', goal: 'gain_weight' }
  if (bmi < 25.0) return { label: 'Normal', color: '#34d399', goal: 'maintain' }
  if (bmi < 30.0) return { label: 'Overweight', color: '#fbbf24', goal: 'lose_weight' }
  return { label: 'Obese', color: '#f87171', goal: 'lose_weight' }
}

export function getGoalLabel(goal) {
  const labels = {
    gain_weight: 'Gain Weight',
    lose_weight: 'Lose Weight',
    maintain: 'Maintain Weight',
  }
  return labels[goal] || 'Unknown'
}

export function getGoalEmoji(goal) {
  const emojis = { gain_weight: '💪', lose_weight: '🔥', maintain: '⚖️' }
  return emojis[goal] || '🎯'
}
