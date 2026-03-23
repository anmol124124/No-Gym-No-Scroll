import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || '/api/v1'

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      try {
        const refreshToken = localStorage.getItem('refresh_token')
        if (!refreshToken) throw new Error('No refresh token')
        const { data } = await axios.post(`${API_URL}/auth/refresh`, {
          refresh_token: refreshToken,
        })
        localStorage.setItem('access_token', data.access_token)
        localStorage.setItem('refresh_token', data.refresh_token)
        original.headers.Authorization = `Bearer ${data.access_token}`
        return api(original)
      } catch {
        localStorage.clear()
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// Auth
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
}

// User
export const userAPI = {
  getProfile: () => api.get('/users/me'),
  completeOnboarding: (data) => api.post('/users/onboarding', data),
  updateWeight: (data) => api.put('/users/weight', data),
  getWeightHistory: () => api.get('/users/weight-history'),
  updateFCMToken: (token) => api.put('/users/fcm-token', { fcm_token: token }),
}

// Check-ins
export const checkinAPI = {
  createCheckin: (formData) =>
    api.post('/checkins/', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getTodayCheckin: () => api.get('/checkins/today'),
  markRestDay: () => api.post('/checkins/rest-day'),
  getHistory: (limit = 30) => api.get(`/checkins/history?limit=${limit}`),
  verifyPhoto: (file) => {
    const fd = new FormData()
    fd.append('image', file)
    return api.post('/checkins/verify-photo', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
}

// Challenges
export const challengeAPI = {
  startChallenge: (duration_days) => api.post('/challenges/', { duration_days }),
  getActiveChallenge: () => api.get('/challenges/active'),
  getChallengeHistory: () => api.get('/challenges/history'),
  abandonChallenge: () => api.delete('/challenges/active'),
}

// Workouts
export const workoutAPI = {
  logWorkout: (data) => api.post('/workouts/', data),
  getLastSession: (planId, dayId) => api.get(`/workouts/last/${planId}/${dayId}`),
  getHistory: (limit = 20) => api.get(`/workouts/history?limit=${limit}`),
}

// Notifications
export const notificationAPI = {
  sendTest: () => api.post('/notifications/test', {}),
}

export default api
