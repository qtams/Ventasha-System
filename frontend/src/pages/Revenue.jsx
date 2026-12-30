import { useState } from 'react'
import api, { errorMessage } from '../api/client.js'
import { useAuth } from '../auth/context.js'
import RevenueChart from '../components/RevenueChart.jsx'
import SaleList from '../components/SaleList.jsx'
import { Loading, LoadError } from '../components/Status.jsx'
import useApi from '../hooks/useApi.js'
import { confirm } from '../lib/alerts.js'
import { addDays, compare, count, formatDateTime, formatDay, money, today } from '../lib/format.js'
import { toast } from '../lib/toast.js'

const PERIODS = [
  { id: '7', label: '7 days', from: (to) => addDays(to, -6), before: 'in the 7 days before' },
  { id: '30', label: '30 days', from: (to) => addDays(to, -29), before: 'in the 30 days before' },
  { id: 'year', label: '12 months', from: (to) => { const [y, m] = to.split('-').map(Number); return new Date(Date.UTC(y, m - 12, 1)).toISOString().slice(0, 10) }, before: 'in the period before', by: 'month' },
]

export default function Revenue() {
  const { user } = useAuth()
  const [period, setPeriod] = useState(PERIODS[1])
  const [page, setPage] = useState(1)
  const to = today()
  const range = `from=${period.from(to)}&to=${to}`
  const revenue = useApi(`/revenue?${range}`, true)
  const sales = useApi(`/sales?${range}&page=${page}`, true)

  async function remove(sale) {
    if (!(await confirm({ title: `Delete this ${money(sale.total)} sale?`, text: `It was recorded ${formatDateTime(sale.created_at)}. Its amount will be taken out of revenue. This can't be undone.`, confirmText: 'Delete sale', tone: 'danger' }))) return
    try {
      await api.delete(`/sales/${sale.id}`)
      toast.success('Sale deleted')
      if (sales.data.data.length === 1 && page > 1) setPage(page - 1)
      else sales.reload()
      revenue.reload()
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  const top = revenue.data?.products[0]?.total

  return (
    <div className="space-y-6">
      <div data-aos="fade-down" className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Revenue</h1>
        <div role="group" aria-label="Period" className="flex rounded-lg border border-line bg-surface p-1">
          {PERIODS.map((p) => (
            <button key={p.id} type="button" aria-pressed={p === period} onClick={() => { setPeriod(p); setPage(1) }} className={`min-h-9 rounded-md px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-accent ${p === period ? 'bg-accent text-white' : 'text-muted hover:text-ink'}`}>{p.label}</button>
          ))}
        </div>
      </div>

      {revenue.error ? <div className="panel"><LoadError error={revenue.error} onRetry={revenue.reload} /></div> : !revenue.data ? <Loading /> : (
        <div aria-busy={revenue.loading} className={`space-y-6 ${revenue.loading ? 'opacity-60' : ''}`}>
          <section data-aos="fade-up" data-aos-delay="100" className="panel p-5 lg:p-6">
            <h2 className="text-muted">{formatDay(revenue.data.days[0].date, { month: 'short', day: 'numeric', year: 'numeric' })} to {formatDay(revenue.data.days.at(-1).date, { month: 'short', day: 'numeric', year: 'numeric' })}</h2>
            <p className="mt-1 text-4xl font-semibold tracking-tight">{money(revenue.data.total)}</p>
            <p className="mt-2 mb-8 text-sm text-muted">{count(revenue.data.sales, 'sale')}. {compare(revenue.data.total, revenue.data.previous_total, period.before)}.</p>
            <RevenueChart days={revenue.data.days} by={revenue.data.days.length > 31 ? 'month' : 'day'} />
          </section>

          {revenue.data.products.length > 0 && (
            <section data-aos="fade-up" data-aos-delay="200" className="panel p-5 lg:p-6">
              <h2 className="mb-4 font-semibold">Best-selling products by revenue</h2>
              <ol className="space-y-4">
                {revenue.data.products.map((p) => (
                  <li key={p.name}>
                    <div className="flex justify-between gap-4 text-sm">
                      <span className="min-w-0 break-words">{p.name} <span className="text-muted">({p.quantity.toLocaleString('en-PH')} sold)</span></span>
                      <span className="font-medium tabular-nums">{money(p.total)}</span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-r bg-accent" style={{ width: `${(top ? p.total / top : 0) * 100}%` }} aria-hidden="true" />
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      )}

      <section data-aos="fade-up" data-aos-delay="300" className="panel">
        <h2 className="border-b border-line px-4 py-3 font-semibold sm:px-5">Sales</h2>
        {sales.error ? <LoadError error={sales.error} onRetry={sales.reload} /> : !sales.data ? <Loading /> : sales.data.data.length ? (
          <>
            <SaleList sales={sales.data.data} onDelete={user.role === 'admin' ? remove : undefined} />
            {sales.data.last_page > 1 && (
              <div className="flex items-center justify-between border-t border-line px-4 py-3 text-sm sm:px-5">
                <button type="button" className="btn" disabled={page <= 1 || sales.loading} onClick={() => setPage(page - 1)}>Newer</button>
                <span className="text-muted">Page {sales.data.current_page} of {sales.data.last_page}</span>
                <button type="button" className="btn" disabled={page >= sales.data.last_page || sales.loading} onClick={() => setPage(page + 1)}>Older</button>
              </div>
            )}
          </>
        ) : <p className="px-5 py-8 text-muted">No sales in this period.</p>}
      </section>
    </div>
  )
}
