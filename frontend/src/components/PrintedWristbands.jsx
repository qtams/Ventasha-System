import { useEffect, useState } from 'react'
import { LuPrinter, LuTrash2 } from 'react-icons/lu'
import api, { errorMessage } from '../api/client.js'
import useApi from '../hooks/useApi.js'
import { confirm } from '../lib/alerts.js'
import { count, formatDateTime } from '../lib/format.js'
import { toast } from '../lib/toast.js'
import Barcode from './Barcode.jsx'
import Dialog from './Dialog.jsx'
import { Loading, LoadError } from './Status.jsx'
import WristbandSheet from './WristbandSheet.jsx'

const MAX = 500 // most at once, same limit as the backend

const STATES = {
  unused: { label: 'Not used', dot: 'border border-muted' },
  inside: { label: 'Inside now', dot: 'bg-success' },
  finished: { label: 'Finished', dot: 'bg-muted' },
}

// Every wristband ever printed: find one by its number, or see which are unused, inside or finished.
export default function PrintedWristbands({ products }) {
  const [typed, setTyped] = useState('')
  const [filter, setFilter] = useState({ search: '', product_id: '', status: '', page: 1 })
  const { data, error, loading, reload } = useApi(`/tickets?${new URLSearchParams(filter)}`, true)
  const [chosen, setChosen] = useState(() => new Map()) // id: wristband. Kept across pages, emptied when the filter changes.
  const [busy, setBusy] = useState(false)
  const [sheet, setSheet] = useState(null)
  const [viewing, setViewing] = useState(null)
  const change = (part) => {
    setChosen(new Map())
    setFilter((f) => ({ ...f, page: 1, ...part }))
  }

  // Search a moment after the typing stops.
  useEffect(() => {
    if (typed.trim() === filter.search) return
    const timer = setTimeout(() => {
      setChosen(new Map())
      setFilter((f) => ({ ...f, page: 1, search: typed.trim() }))
    }, 300)
    return () => clearTimeout(timer)
  }, [typed, filter.search])

  function toggle(ticket) {
    const next = new Map(chosen)
    if (!next.delete(ticket.id)) next.set(ticket.id, ticket)
    setChosen(next)
  }

  // Every unused wristband that matches the filter, on all pages.
  async function chooseAll() {
    setBusy(true)
    try {
      const { data: all } = await api.get(`/tickets?${new URLSearchParams({ ...filter, status: 'unused', page: 1, per_page: MAX })}`)
      setChosen(new Map(all.tickets.map((t) => [t.id, t])))
      if (all.counts.unused > MAX) toast.info(`The first ${MAX} are selected, the most at one time.`)
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!(await confirm({ title: `Delete ${count(chosen.size, 'wristband')}?`, text: 'Their barcodes will not work at the entrance anymore, even if they are already printed on paper. This can’t be undone.', confirmText: 'Delete', tone: 'danger' }))) return
    setBusy(true)
    try {
      const { data: result } = await api.delete('/tickets', { data: { ids: [...chosen.keys()] } })
      const kept = chosen.size - result.deleted
      toast.success(`${count(result.deleted, 'wristband')} deleted${kept ? `, ${kept} kept because a guest just used ${kept === 1 ? 'it' : 'them'}` : ''}`)
      setChosen(new Map())
      if (filter.page > 1) change({})
      else reload()
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  function printAgain() {
    setSheet([...chosen.values()].map((t) => ({ code: t.code, product: products.find((p) => p.id === t.product_id) ?? { name: t.name } })))
  }

  const selectable = data && filter.status !== 'inside' && filter.status !== 'finished' ? data.counts.unused : 0
  const allChosen = chosen.size > 0 && chosen.size >= Math.min(selectable, MAX)
  const total = data && data.counts.unused + data.counts.inside + data.counts.finished

  return (
    <section data-aos="fade-up" data-aos-delay="100" className="panel" aria-label="Printed wristbands">
      <div className="grid gap-3 border-b border-line p-3 sm:grid-cols-2 sm:px-5 lg:grid-cols-[1fr_17rem]">
        <input type="search" className="field" placeholder="Scan or type the number" aria-label="Wristband number" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
        <select className="field" aria-label="Guest type" value={filter.product_id} onChange={(e) => change({ product_id: e.target.value })}>
          <option value="">All guest types</option>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <div role="group" aria-label="Status" className="flex flex-wrap gap-2 sm:col-span-2">
          {[['', { label: 'All' }], ...Object.entries(STATES)].map(([id, s]) => (
            <button key={id} type="button" aria-pressed={filter.status === id} onClick={() => change({ status: id })} className={`min-h-10 rounded-lg border px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-accent ${filter.status === id ? 'border-accent bg-accent text-white' : 'border-line text-muted hover:text-ink'}`}>
              {s.label} <span className="tabular-nums">{data && (id ? data.counts[id] : total).toLocaleString('en-PH')}</span>
            </button>
          ))}
        </div>
      </div>

      {error ? <LoadError error={error} onRetry={reload} /> : !data ? <Loading /> : data.tickets.length === 0 ? (
        <p className="px-5 py-8 text-muted">{filter.search || filter.product_id || filter.status ? 'No printed wristband matches this.' : 'Nothing printed yet.'}</p>
      ) : (
        <div aria-busy={loading} className={loading ? 'opacity-60' : ''}>
          {selectable > 0 && (
            <div className="sticky top-0 z-10 flex min-h-15 flex-wrap items-center gap-x-4 gap-y-2 border-b border-line bg-surface px-4 py-2 sm:px-5">
              <label className="mr-auto flex min-h-10 cursor-pointer items-center gap-3 text-sm font-medium">
                <input type="checkbox" className="size-5 accent-accent" checked={allChosen} ref={(el) => { if (el) el.indeterminate = chosen.size > 0 && !allChosen }} disabled={busy} onChange={() => (allChosen ? setChosen(new Map()) : chooseAll())} />
                <span aria-live="polite">{chosen.size ? `${chosen.size.toLocaleString('en-PH')} selected` : 'Select all not used'}</span>
              </label>
              {chosen.size > 0 && (
                <div className="flex gap-2">
                  <button type="button" className="btn" disabled={busy} onClick={printAgain}><LuPrinter size={17} aria-hidden="true" />Print again</button>
                  <button type="button" className="btn text-danger" disabled={busy} onClick={remove}><LuTrash2 size={17} aria-hidden="true" />Delete</button>
                </div>
              )}
            </div>
          )}
          <ul className="divide-y divide-line">
            {data.tickets.map((t) => (
              <li key={t.id} className={`grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 px-4 py-3 sm:px-5 lg:grid-cols-[1fr_auto_10.5rem_6rem_10.5rem] lg:items-center ${chosen.has(t.id) ? 'bg-hover' : ''}`}>
                <label className={`flex min-w-0 items-center gap-3 ${t.state === 'unused' ? 'cursor-pointer' : ''}`}>
                  <input type="checkbox" className={`size-5 shrink-0 accent-accent ${t.state === 'unused' ? '' : 'invisible'}`} disabled={t.state !== 'unused' || busy} checked={chosen.has(t.id)} onChange={() => toggle(t)} />
                  <span className="min-w-0">
                    <span className="block font-medium tabular-nums">{t.code}</span>
                    <span className="block text-sm text-muted">{t.name}</span>
                  </span>
                </label>
                <button type="button" onClick={() => setViewing(t)} aria-label={`Show barcode ${t.code} bigger`} title="Show bigger" className="col-span-2 my-1 ml-8 w-fit rounded border border-line bg-white px-6 py-2 outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-accent lg:col-span-1 lg:my-0 lg:ml-0"><Barcode code={t.code} height={36} showText={false} /></button>
                <p className="col-start-1 pl-8 text-sm text-muted lg:col-start-auto lg:pl-0">Printed {formatDateTime(t.printed_at)}</p>
                <p className="col-start-2 row-start-1 flex items-center gap-2 self-start text-sm lg:col-start-auto lg:row-start-auto lg:self-auto"><span aria-hidden="true" className={`size-2 rounded-full ${STATES[t.state].dot}`} />{STATES[t.state].label}</p>
                <div className="col-span-2 pl-8 text-sm text-muted empty:hidden lg:col-span-1 lg:pl-0 lg:empty:block">
                  {t.entered_at && <p>Entered {formatDateTime(t.entered_at)}</p>}
                  {t.left_at ? <p>Left {formatDateTime(t.left_at)}</p> : t.state === 'finished' && <p>Leaving was not scanned</p>}
                </div>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t border-line px-4 py-3 text-sm sm:px-5">
            <button type="button" className="btn" disabled={data.page <= 1 || loading} onClick={() => setFilter({ ...filter, page: data.page - 1 })}>Newer</button>
            <span className="text-center text-muted">Page {data.page} of {data.last_page}, {count(filter.status ? data.counts[filter.status] : total, 'wristband')}</span>
            <button type="button" className="btn" disabled={data.page >= data.last_page || loading} onClick={() => setFilter({ ...filter, page: data.page + 1 })}>Older</button>
          </div>
        </div>
      )}
      {viewing && (
        <Dialog title={viewing.name} onClose={() => setViewing(null)}>
          <div className="rounded border border-line bg-white p-4 [&_svg]:h-auto [&_svg]:w-full"><Barcode code={viewing.code} height={80} /></div>
          <p className="mt-4 text-sm text-muted">This is the real barcode. Scanning it on the Check-in page counts as a real guest and adds the price to revenue.</p>
        </Dialog>
      )}
      {sheet && <WristbandSheet wristbands={sheet} />}
    </section>
  )
}
