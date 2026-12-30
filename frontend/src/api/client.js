import axios from 'axios'

// One configured client for every call to the Laravel API.
// In dev, Vite proxies /api to Laravel; in production set VITE_API_URL.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  headers: { Accept: 'application/json' },
  withCredentials: true, // send the session cookie
  withXSRFToken: true, // send XSRF-TOKEN cookie back as X-XSRF-TOKEN header
})

export const csrf = () => axios.get(`${api.defaults.baseURL.replace(/\/api$/, '')}/sanctum/csrf-cookie`, { withCredentials: true })

api.interceptors.response.use(undefined, async (error) => {
  const { response, config } = error
  // Old CSRF token (long idle, or another local project replaced the cookie): get a new one, retry once.
  if (response?.status === 419 && !config.retried) {
    await csrf()
    return api({ ...config, retried: true })
  }
  // Signed out or session expired: AuthProvider shows the login page.
  if (response?.status === 401 && !config.url.endsWith('/me')) window.dispatchEvent(new Event('auth:expired'))
  return Promise.reject(error)
})

// { field: message } from a Laravel validation error.
export const fieldErrors = (error) =>
  Object.fromEntries(Object.entries(error.response?.data?.errors ?? {}).map(([k, v]) => [k, v[0]]))

export const errorMessage = (error) => {
  if (!error.response || error.response.status >= 500) return 'The server did not respond properly. Check your connection and try again.'
  return error.response.data?.message ?? 'Something went wrong. Try again.'
}

export default api
