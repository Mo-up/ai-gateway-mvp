import axios from 'axios'
import { TOKEN_KEY, REFRESH_KEY, USER_KEY } from './constants'

const api = axios.create({
  baseURL: '',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      // Don't intercept 401 on auth endpoints — they're expected failures (wrong password, etc.)
      const url = original.url || ''
      if (url.startsWith('/auth/')) {
        return Promise.reject(error)
      }
      original._retry = true
      const refreshToken = localStorage.getItem(REFRESH_KEY)
      if (refreshToken) {
        try {
          const { data } = await axios.post('/auth/refresh', { refreshToken })
          if (data.code === 0) {
            localStorage.setItem(TOKEN_KEY, data.data.accessToken)
            localStorage.setItem(REFRESH_KEY, data.data.refreshToken)
            original.headers.Authorization = `Bearer ${data.data.accessToken}`
            return api(original)
          }
        } catch {
          // refresh failed
        }
      }
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(REFRESH_KEY)
      localStorage.removeItem(USER_KEY)
      if (!window.location.pathname.startsWith('/admin')) {
        window.location.href = '/login'
      } else {
        window.location.href = '/admin/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api
