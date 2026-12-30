import { count, formatDay, money, moneyShort } from '../lib/format.js'
import ColumnChart from './ColumnChart.jsx'

const long = { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }

// Revenue columns. days: [{ date, total, sales }]; by: 'day' or 'month'.
export default function RevenueChart({ days, by = 'day' }) {
  const monthly = by === 'month'
  let periods = days
  if (monthly) {
    const months = Map.groupBy(days, (d) => d.date.slice(0, 7))
    periods = [...months.values()].map((m) => ({ date: m[0].date, total: m.reduce((s, d) => s + d.total, 0), sales: m.reduce((s, d) => s + d.sales, 0) }))
  }
  const bars = periods.map((p) => ({
    key: p.date,
    tick: formatDay(p.date, monthly ? { month: 'short' } : undefined),
    name: formatDay(p.date, monthly ? { month: 'long', year: 'numeric' } : long),
    value: p.total,
    cells: [count(p.sales, 'sale'), money(p.total)],
  }))
  return <ColumnChart bars={bars} headings={[monthly ? 'Month' : 'Day', 'Sales', 'Revenue']} axis={moneyShort} empty="No sales in this period." />
}
