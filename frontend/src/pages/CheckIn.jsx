import { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { LuCircleCheck, LuCircleX, LuScanBarcode } from 'react-icons/lu'
import GuestsToday from '../components/GuestsToday.jsx'
import useApi from '../hooks/useApi.js'
import { scanAlert, Swal } from '../lib/alerts.js'
import { beep } from '../lib/beep.js'
import { checkWristband, MODES } from '../lib/checkin.js'
import { formatDateTime } from '../lib/format.js'

const PhoneScanner = lazy(() => import('../components/PhoneScanner.jsx'))

// Same width where the sidebar turns into the phone tab bar.
const phone = window.matchMedia('(max-width: 1023px)')
const watchPhone = (changed) => {
  phone.addEventListener('change', changed)
  return () => phone.removeEventListener('change', changed)
}

// Phones scan with the camera, computers with a barcode scanner.
export default function CheckIn() {
  const onPhone = useSyncExternalStore(watchPhone, () => phone.matches)
  return onPhone ? <Suspense fallback={<div className="fixed inset-0 z-30 bg-ink" />}><PhoneScanner /></Suspense> : <DeskCheckIn />
}

// The entrance: scan a wristband to let a guest in or mark them as gone.
function DeskCheckIn() {
  const guests = useApi('/guests/today', true)
  const [mode, setMode] = useState('enter')
  const [scans, setScans] = useState([]) // newest first
  const inputRef = useRef(null)
  const queue = useRef(Promise.resolve()) // one scan at a time, so results show in scan order
  const nextId = useRef(0)
  const open = useRef(false) // no alert for a scan that finishes after leaving this page

  // A scanner types like a keyboard: whatever has the cursor, its first character brings it back to the scan box.
  useEffect(() => {
    open.current = true
    const onKey = (e) => {
      if (e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey) inputRef.current?.focus()
    }
    document.addEventListener('keydown', onKey, true)
    return () => {
      open.current = false
      document.removeEventListener('keydown', onKey, true)
      Swal.close()
    }
  }, [])

  async function send(code, as) {
    const result = await checkWristband(code, as)
    if (result.kind === 'ok') guests.reload()
    if (!open.current) return
    beep(result.kind === 'ok')
    scanAlert({ ...result, focusBack: () => inputRef.current?.focus() })
    setScans((s) => [{ ...result, code, id: nextId.current++, at: new Date() }, ...s].slice(0, 6))
  }

  function scan(e) {
    e.preventDefault()
    const code = inputRef.current.value.trim()
    inputRef.current.value = ''
    inputRef.current.focus()
    if (code) queue.current = queue.current.then(() => send(code, mode))
    else Swal.close() // Enter on an empty box closes the alert
  }

  function choose(next) {
    setMode(next)
    inputRef.current.focus()
  }

  return (
    <div className="space-y-6">
      <div data-aos="fade-down" className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Check-in</h1>
        <div role="group" aria-label="Guests are" className="flex rounded-lg border border-line bg-surface p-1">
          {Object.entries(MODES).map(([id, m]) => (
            <button key={id} type="button" aria-pressed={id === mode} onClick={() => choose(id)} className={`min-h-10 rounded-md px-5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-accent ${id === mode ? 'bg-accent text-white' : 'text-muted hover:text-ink'}`}>{m.label}</button>
          ))}
        </div>
      </div>

      <section data-aos="fade-up" data-aos-delay="100" className="panel overflow-hidden" aria-label="Scan">
        <form onSubmit={scan} className="p-5 lg:p-8">
          <label htmlFor="scan" className="mb-3 block text-lg font-semibold">{mode === 'enter' ? 'Scan the wristband of a guest entering' : 'Scan the wristband of a guest leaving'}</label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <LuScanBarcode size={26} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input id="scan" ref={inputRef} className="field min-h-16 pl-14! text-2xl! tabular-nums" placeholder="Ready to scan" autoFocus autoComplete="off" autoCapitalize="none" spellCheck="false" maxLength={48} />
            </div>
            <button type="submit" className="btn btn-primary min-h-16 px-8 text-base whitespace-nowrap">{MODES[mode].action}</button>
          </div>
        </form>
        {scans.length > 0 && (
          <div className="border-t border-line">
            <h2 className="px-5 pt-4 pb-1 text-sm font-medium text-muted lg:px-8">Last scans</h2>
            <ul className="divide-y divide-line">
              {scans.map((s) => {
                const Icon = s.kind === 'ok' ? LuCircleCheck : LuCircleX
                return (
                  <li key={s.id} className="flex items-center gap-3 px-5 py-3 lg:px-8">
                    <Icon size={22} className={`shrink-0 ${s.kind === 'ok' ? 'text-success' : 'text-danger'}`} aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p><span className="font-semibold">{s.title}</span> <span className="text-muted">{s.text}</span></p>
                      <p className="text-sm break-all text-muted tabular-nums">{s.code}</p>
                    </div>
                    <span className="shrink-0 text-sm text-muted tabular-nums">{formatDateTime(s.at)}</span>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </section>

      <div data-aos="fade-up" data-aos-delay="200"><GuestsToday guests={guests} /></div>
    </div>
  )
}
