import useApi from '../hooks/useApi.js'
import { count, formatDay } from '../lib/format.js'
import ColumnChart from './ColumnChart.jsx'
import { LoadError, Loading } from './Status.jsx'

const OPEN = [8, 23] // first and last hour guests may enter; other hours show only when used
const whole = (n) => n.toLocaleString('en-PH')
const clock = (hour) => `${hour % 12 || 12} ${hour % 24 < 12 ? 'AM' : 'PM'}`

function Panel({ title, note, className = '', children }) {
  return (
    <section className={`panel min-w-0 p-5 lg:p-6 ${className}`} aria-label={title}>
      <div className="mb-6 flex flex-wrap justify-between gap-x-4">
        <h2 className="font-semibold">{title}</h2>
        <p className="text-muted">{note}</p>
      </div>
      {children}
    </section>
  )
}

// When guests come, how many, and which kind.
export default function GuestCharts() {
  const { data, error, reload } = useApi('/guests/stats', true)
  if (error && !data) return <section className="panel"><LoadError error={error} onRetry={reload} /></section>
  if (!data) return <section className="panel"><Loading /></section>

  const busiest = data.hours.reduce((best, h) => (h.entered > best.entered ? h : best))
  const week = data.days.reduce((sum, d) => sum + d.entered, 0)
  const most = data.rates[0]?.entered

  const hours = data.hours.filter((h) => h.entered > 0 || (h.hour >= OPEN[0] && h.hour <= OPEN[1])).map((h) => ({
    key: h.hour, tick: clock(h.hour), name: `${clock(h.hour)} to ${clock(h.hour + 1)}`, value: h.entered, cells: [count(h.entered, 'guest')],
  }))
  const days = data.days.map((d) => ({
    key: d.date, tick: formatDay(d.date, { weekday: 'short' }), name: formatDay(d.date, { weekday: 'long', month: 'short', day: 'numeric' }), value: d.entered, cells: [count(d.entered, 'guest')],
  }))

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Guests by hour, today" note={busiest.entered > 0 && `Busiest at ${clock(busiest.hour)}`}>
        <ColumnChart bars={hours} headings={['Hour', 'Checked in']} axis={whole} empty="No guests yet today." />
      </Panel>
      <Panel title="Guests, last 7 days" note={count(week, 'guest')}>
        <ColumnChart bars={days} headings={['Day', 'Checked in']} axis={whole} empty="No guests in the last 7 days." />
      </Panel>
      <Panel title="Guest types, last 7 days" className="lg:col-span-2">
        {data.rates.length === 0 ? <p className="py-6 text-center text-muted">No guests in the last 7 days.</p> : (
          <ul className="space-y-3">
            {data.rates.map((r) => (
              <li key={r.name} title={`${r.name}: ${count(r.entered, 'guest')}, ${Math.round((r.entered / week) * 100)}%`} className="grid items-center gap-x-4 gap-y-1 sm:grid-cols-[17rem_1fr]">
                <span className="text-sm">{r.name}</span>
                <span className="flex items-center gap-2">
                  <span className="h-5 rounded-r bg-accent" style={{ width: `calc((100% - 3.5rem) * ${r.entered / most})` }} />
                  <span className="text-sm font-medium tabular-nums">{whole(r.entered)}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}
