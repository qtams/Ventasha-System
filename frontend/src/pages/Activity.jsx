import { useEffect, useState } from 'react'
import { LuBan, LuKeyRound, LuLogIn, LuLogOut, LuPencil, LuTrash2 } from 'react-icons/lu'
import api, { errorMessage } from '../api/client.js'
import { Loading, LoadError } from '../components/Status.jsx'
import useApi from '../hooks/useApi.js'
import { confirm } from '../lib/alerts.js'
import { count, formatFullDateTime, today } from '../lib/format.js'
import { toast } from '../lib/toast.js'

const GROUPS = [['', 'All'], ['scans', 'Scans'], ['refused', 'Refused'], ['changes', 'Changes'], ['access', 'Sign-ins']]

const IN = { icon: LuLogIn, color: 'text-success' }
const OUT = { icon: LuLogOut, color: 'text-muted' }
const NO = { icon: LuBan, color: 'text-danger' }
const EDIT = { icon: LuPencil, color: 'text-accent' }
const KEY = { icon: LuKeyRound, color: 'text-muted' }
const ACTIONS = {
  'scan.enter': ['Let in', IN],
  'scan.leave': ['Checked out', OUT],
  'scan.enter.refused': ['Refused entry', NO],
  'scan.leave.refused': ['Refused check-out', NO],
  'sale.created': ['Recorded a sale', EDIT],
  'sale.deleted': ['Deleted a sale', EDIT],
  'wristbands.printed': ['Printed wristbands', EDIT],
  'wristbands.deleted': ['Deleted wristbands', EDIT],
  'rate.created': ['Added a rate', EDIT],
  'rate.updated': ['Changed a rate', EDIT],
  'rate.deleted': ['Deleted a rate', EDIT],
  'user.created': ['Added a user', EDIT],
  'user.updated': ['Changed a user', EDIT],
  'user.deleted': ['Deleted a user', EDIT],
  'profile.updated': ['Changed own profile', EDIT],
  'log.deleted': ['Deleted an activity line', EDIT],
  'log.cleared': ['Cleared the activity log', EDIT],
  login: ['Signed in', KEY],
  'login.failed': ['Failed sign-in', NO],
  logout: ['Signed out', KEY],
}

// Who scanned which wristband, and who changed what.
export default function Activity() {
  const [typed, setTyped] = useState('')
  const [filter, setFilter] = useState({ group: '', user_id: '', date: '', search: '', page: 1 })
  const { data, error, loading, reload } = useApi(`/audit-logs?${new URLSearchParams(filter)}`, true)
  const change = (part) => setFilter((f) => ({ ...f, page: 1, ...part }))

  // Search a moment after the typing stops.
  useEffect(() => {
    if (typed.trim() === filter.search) return
    const timer = setTimeout(() => setFilter((f) => ({ ...f, page: 1, search: typed.trim() })), 300)
    return () => clearTimeout(timer)
  }, [typed, filter.search])

  const filtered = filter.group || filter.user_id || filter.date || filter.search

  async function remove(question, request, done) {
    if (!(await confirm({ ...question, tone: 'danger' }))) return
    try {
      await request()
      toast.success(done)
    } catch (e) {
      toast.error(errorMessage(e))
    }
    if (filter.page > 1) change({})
    else reload()
  }

  const removeOne = (log, label) => remove(
    { title: 'Delete this line?', text: `${log.user_name}: ${label}, ${formatFullDateTime(log.created_at)}. This can’t be undone. A new line will say that you deleted it.`, confirmText: 'Delete line' },
    () => api.delete(`/audit-logs/${log.id}`), 'Line deleted')

  const clear = () => remove(
    { title: `Clear ${count(data.total, 'line')}?`, text: `${filtered ? 'Only the lines that match your filter are deleted.' : 'The whole activity log is deleted.'} Guests and revenue stay as they are. This can’t be undone. A new line will say that you cleared it.`, confirmText: 'Clear' },
    () => api.delete(`/audit-logs?${new URLSearchParams({ ...filter, last_id: data.last_id })}`), 'Activity cleared')

  return (
    <div className="space-y-6">
      <div data-aos="fade-down" className="flex min-h-10 flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Activity</h1>
        {data?.total > 0 && <button type="button" className="btn text-danger" disabled={loading} onClick={clear}><LuTrash2 size={17} aria-hidden="true" />{filtered ? `Clear these ${data.total.toLocaleString('en-PH')}` : 'Clear all'}</button>}
      </div>
      <section data-aos="fade-up" data-aos-delay="100" className="panel" aria-label="Activity">
        <div className="grid gap-3 border-b border-line p-3 sm:grid-cols-2 sm:px-5 lg:grid-cols-[1fr_14rem_12rem]">
          <input type="search" className="field sm:col-span-2 lg:col-span-1" placeholder="Scan or type a wristband number" aria-label="Wristband number" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
          <select className="field" aria-label="Person" value={filter.user_id} onChange={(e) => change({ user_id: e.target.value })}>
            <option value="">Everyone</option>
            {data?.people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <input type="date" className="field" aria-label="Day" max={today()} value={filter.date} onChange={(e) => change({ date: e.target.value })} />
          <div role="group" aria-label="Show" className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-3">
            {GROUPS.map(([id, label]) => (
              <button key={id} type="button" aria-pressed={filter.group === id} onClick={() => change({ group: id })} className={`min-h-10 rounded-lg border px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-accent ${filter.group === id ? 'border-accent bg-accent text-white' : 'border-line text-muted hover:text-ink'}`}>{label}</button>
            ))}
          </div>
        </div>

        {error && !data ? <LoadError error={error} onRetry={reload} /> : !data ? <Loading /> : data.logs.length === 0 ? (
          <p className="px-5 py-8 text-muted">{filtered ? 'Nothing matches this.' : 'Nothing recorded yet.'}</p>
        ) : (
          <div aria-busy={loading} className={loading ? 'opacity-60' : ''}>
            <ul className="divide-y divide-line">
              {data.logs.map((log) => {
                const [label, { icon: Icon, color }] = ACTIONS[log.action] ?? [log.action, EDIT]
                return (
                  <li key={log.id} className="flex gap-3 px-4 py-3 sm:px-5">
                    <Icon size={20} className={`mt-0.5 shrink-0 ${color}`} aria-hidden="true" />
                    <div className="min-w-0 flex-1 sm:flex sm:gap-6">
                      <div className="min-w-0 flex-1">
                        <p className="break-words"><span className="font-semibold">{log.user_name}</span> <span className={color === 'text-danger' ? 'text-danger' : ''}>{label}</span></p>
                        <p className="text-sm break-words text-muted">{log.about}</p>
                        {log.code && <p className="text-sm break-all text-muted tabular-nums">Wristband {log.code}</p>}
                      </div>
                      <p className="shrink-0 text-sm text-muted tabular-nums">{formatFullDateTime(log.created_at)}</p>
                    </div>
                    <button type="button" className="btn-icon -my-1.5 -mr-2 shrink-0" onClick={() => removeOne(log, label)} aria-label={`Delete the line ${log.user_name}: ${label}, ${formatFullDateTime(log.created_at)}`} title="Delete"><LuTrash2 size={17} /></button>
                  </li>
                )
              })}
            </ul>
            <div className="flex items-center justify-between border-t border-line px-4 py-3 text-sm sm:px-5">
              <button type="button" className="btn" disabled={data.page <= 1 || loading} onClick={() => setFilter({ ...filter, page: data.page - 1 })}>Newer</button>
              <span className="text-center text-muted">Page {data.page} of {data.last_page}, {count(data.total, 'line')}</span>
              <button type="button" className="btn" disabled={data.page >= data.last_page || loading} onClick={() => setFilter({ ...filter, page: data.page + 1 })}>Older</button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
