const TZ = 'Asia/Manila' // same as the backend (config/app.php)

const peso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })
const compact = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', notation: 'compact', maximumFractionDigits: 1 })
const dateTime = new Intl.DateTimeFormat('en-PH', { timeZone: TZ, month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
const fullDateTime = new Intl.DateTimeFormat('en-PH', { timeZone: TZ, month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })

// Money is in centavos everywhere except on screen.
export const money = (centavos) => peso.format(centavos / 100)
export const price = (centavos) => (centavos === 0 ? 'Free' : money(centavos))
export const moneyShort = (centavos) => compact.format(centavos / 100)
export const formatDateTime = (iso) => dateTime.format(new Date(iso))
export const formatFullDateTime = (iso) => fullDateTime.format(new Date(iso))
export const count = (n, one, many = `${one}s`) => `${n.toLocaleString('en-PH')} ${n === 1 ? one : many}`

// Days are 'YYYY-MM-DD' strings, handled in UTC so they never shift.
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date())
export const addDays = (day, n) => {
  const d = new Date(`${day}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
export const formatDay = (day, options = { month: 'short', day: 'numeric' }) =>
  new Intl.DateTimeFormat('en-PH', { timeZone: 'UTC', ...options }).format(new Date(`${day}T00:00:00Z`))

// "12% more than yesterday". No percentage when there is nothing to compare with.
export const compare = (now, before, period) => {
  if (!before) return `No sales ${period}`
  const pct = Math.round(((now - before) / before) * 100)
  if (pct === 0) return `About the same as ${period}`
  return `${Math.abs(pct)}% ${pct > 0 ? 'more' : 'less'} than ${period}`
}
