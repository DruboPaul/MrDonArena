// [PART FA01] Frontend auth helper: manages access token in memory and silent refresh via cookie-preserved refresh token
import axios from 'axios'

let accessToken = null
export function setAccessToken(t) { accessToken = t }
export function getAccessToken() { return accessToken }

const api = axios.create()

api.interceptors.request.use(config => {
  if (accessToken) config.headers['Authorization'] = 'Bearer ' + accessToken
  return config
})

// on 401, try to refresh once
let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => { if (error) prom.reject(error); else prom.resolve(token) })
  failedQueue = []
}

api.interceptors.response.use(response => response, async error => {
  const originalRequest = error.config
  if (error.response && error.response.status === 401 && !originalRequest._retry) {
    if (isRefreshing) {
      return new Promise(function (resolve, reject) {
        failedQueue.push({ resolve, reject })
      }).then(token => {
        originalRequest.headers['Authorization'] = 'Bearer ' + token
        return axios(originalRequest)
      })
    }
    originalRequest._retry = true
    isRefreshing = true
    try {
      const r = await axios.post('/api/proxy/auth/refresh') // proxy to backend /v1/auth/refresh, cookie will be sent automatically
      const newToken = r.data.access_token
      accessToken = newToken
      processQueue(null, newToken)
      return axios(originalRequest)
    } catch (err) {
      processQueue(err, null)
      throw err
    } finally {
      isRefreshing = false
    }
  }
  throw error
})

export function isAuthenticated() {
  return !!accessToken
}

export function logout() {
  accessToken = null
  // Optional: could call backend logout endpoint to invalidate refresh token
  // await axios.post('/api/proxy/auth/logout')
}

export default api

