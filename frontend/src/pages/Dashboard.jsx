import { LuPrinter, LuUserCheck } from 'react-icons/lu'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api/client.js'
import { useAuth } from '../auth/context.js'
import GuestCharts from '../components/GuestCharts.jsx'
import GuestsToday from '../components/GuestsToday.jsx'
import LiveScans from '../components/LiveScans.jsx'
import RevenueChart from '../components/RevenueChart.jsx'
import SaleList from '../components/SaleList.jsx'
import { Loading, LoadError } from '../components/Status.jsx'
import useApi from '../hooks/useApi.js'
import { confirm } from '../lib/alerts.js'
import { addDays, compare, count, formatDateTime, formatDay, money, today } from '../lib/format.js'
import { toast } from '../lib/toast.js'

export default function Dashboard() {
  const admin = useAuth().user.role === 'admin'
  const guests = useApi('/guests/today', true)

  async function remove(scan) {
    if (!(await confirm({ title: 'Delete this check-in?', text: `${scan.name}, ${formatDateTime(scan.at)}. The guest is taken out of the count and the price out of revenue. The wristband can be used again. This can’t be undone.`, confirmText: 'Delete check-in', tone: 'danger' }))) return
    try {
      await api.delete(`/sales/${scan.sale_id}`)
      toast.success('Check-in deleted')
    } catch (e) {
      toast.error(errorMessage(e))
    }
    guests.reload()
  }

  return (
    <div className="space-y-6">
      <div data-aos="fade-down" className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{formatDay(today(), { weekday: 'long', month: 'long', day: 'numeric' })}</h1>
        <div className="flex flex-wrap gap-2">
          {admin && <Link to="/barcode" className="btn"><LuPrinter size={18} aria-hidden="true" />Print wristbands</Link>}
          <Link to="/check-in" className="btn btn-primary"><LuUserCheck size={18} aria-hidden="true" />Check in guests</Link>
        </div>
      </div>

      <div data-aos="fade-up" data-aos-delay="100"><GuestsToday guests={guests} /></div>
      {guests.data?.latest.length > 0 && <LiveScans scans={guests.data.latest} onDelete={admin ? remove : undefined} />}
      <div data-aos="fade-up" data-aos-delay="200"><GuestCharts /></div>

      {admin && <Sales />}
    </div>
  )
}

// Money is for admins only; the server refuses it to staff too.
function Sales() {
  const to = today()
  const from = addDays(to, -6)
  const revenue = useApi(`/revenue?from=${from}&to=${to}`, true)
  const sales = useApi(`/sales?from=${from}&to=${to}`, true)
  const now = revenue.data?.days.at(-1)
  const yesterday = revenue.data?.days.at(-2)

  return (
    <>
      <section data-aos="fade-up" data-aos-delay="300" className="panel" aria-label="Revenue">
        {revenue.error ? <LoadError error={revenue.error} onRetry={revenue.reload} /> : !revenue.data ? <Loading /> : (
          <div className="grid lg:grid-cols-[17rem_1fr]">
            <div className="border-b border-line p-5 lg:border-r lg:border-b-0 lg:p-6">
              <h2 className="text-muted">Revenue today</h2>
              <p className="mt-1 text-4xl font-semibold tracking-tight">{money(now.total)}</p>
              <p className="mt-2 text-sm text-muted">{compare(now.total, yesterday.total, 'yesterday')}{yesterday.total > 0 && ' (full day)'}</p>
              <dl className="mt-6 space-y-2 text-sm">
                <div className="flex justify-between gap-4"><dt className="text-muted">Sales today</dt><dd className="font-medium tabular-nums">{now.sales}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted">Average sale</dt><dd className="font-medium tabular-nums">{now.sales ? money(now.total / now.sales) : 'None yet'}</dd></div>
              </dl>
            </div>
            <div className="min-w-0 p-5 lg:p-6">
              <div className="mb-6 flex flex-wrap justify-between gap-x-4">
                <h2 className="font-semibold">Revenue, last 7 days</h2>
                <p className="text-muted">{money(revenue.data.total)} from {count(revenue.data.sales, 'sale')}</p>
              </div>
              <RevenueChart days={revenue.data.days} />
            </div>
          </div>
        )}
      </section>

      <section data-aos="fade-up" data-aos-delay="400" className="panel">
        <div className="flex items-center justify-between border-b border-line px-4 py-3 sm:px-5">
          <h2 className="font-semibold">Latest sales</h2>
          <Link to="/revenue" className="rounded text-sm font-medium text-accent-dark hover:underline">See all sales</Link>
        </div>
        {sales.error ? <LoadError error={sales.error} onRetry={sales.reload} /> : !sales.data ? <Loading /> : sales.data.data.length ? (
          <SaleList sales={sales.data.data.slice(0, 5)} />
        ) : (
          <p className="px-5 py-8 text-muted">No sales in the last 7 days.</p>
        )}
      </section>
    </>
  )
}
