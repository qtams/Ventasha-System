import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { LuArrowLeft, LuCheck, LuFlashlight, LuFlashlightOff, LuKeyboard, LuTriangleAlert, LuX } from 'react-icons/lu'
import { Link } from 'react-router-dom'
import wordmark from '../assets/ventasha-word-and-tree.png'
import useApi from '../hooks/useApi.js'
import useBarcodeCamera from '../hooks/useBarcodeCamera.js'
import { beep } from '../lib/beep.js'
import { checkWristband } from '../lib/checkin.js'
import Dialog from './Dialog.jsx'
import Field from './Field.jsx'
import { WristbandPreview } from './Wristband.jsx'

const OK_MS = 2000 // "Let in" goes away by itself
const GONE_MS = 1500 // a wristband out of view this long may be scanned again

// Only while developing: /check-in?preview plays pretend scans in turn, to see the screens. Nothing is sent or saved.
const PREVIEW_MS = 2800
const PREVIEW_ANSWERS = [
  { kind: 'ok', title: 'Let in', text: 'Night swimming, Adult', date: 'Dec 30, 2026, 6:05 PM', note: '₱250.00' },
  { kind: 'refused', title: 'Already scanned', text: 'Already used on Dec 30, 2026, 6:05 PM.', note: 'Do not let in' },
  { kind: 'refused', title: 'Does not exist', text: 'This is not a Ventasha wristband.', note: 'Do not let in' },
  { kind: 'failed', title: 'Not checked', text: 'The server did not respond properly. Check your connection and try again.', note: 'Scan it again' },
]
const PREVIEW_BAND = { name: 'Night swimming, Adult', barcode: '2100000000012' }

const CAMERA_HELP = {
  starting: ['Starting the camera', 'Tap Allow if the phone asks.'],
  insecure: ['The camera needs a secure address', 'Open this page with an address that starts with https. You can type codes meanwhile.'],
  blocked: ['The camera is not available', 'Allow the camera for this site in the browser settings, then try again. You can type codes meanwhile.'],
}

// Check-in on a phone: the camera reads wristbands of guests entering, and water fills the screen with the answer.
export default function PhoneScanner() {
  const [preview] = useState(() => import.meta.env.DEV && new URLSearchParams(window.location.search).has('preview'))
  const turn = useRef(0)
  const videoRef = useRef(null)
  const frameRef = useRef(null)
  const { data: guests, reload } = useApi('/guests/today', true)
  const [result, setResult] = useState(null)
  const [checking, setChecking] = useState(false)
  const [typing, setTyping] = useState(false)
  const [same, setSame] = useState(false) // the wristband just answered is still in view
  const busy = useRef(false)
  const last = useRef(null) // { code, seen }
  const { camera, retry, light, toggleLight } = useBarcodeCamera(videoRef, frameRef, onRead, preview)

  function onRead(code) {
    if (busy.current || typing) return
    if (code && code === last.current?.code) {
      last.current.seen = Date.now()
      setSame(true)
    } else if (code) {
      check(code)
    } else if (last.current && Date.now() - last.current.seen > GONE_MS) {
      last.current = null
      setSame(false)
    }
  }

  async function check(code) {
    if (busy.current) return
    busy.current = true
    setSame(false)
    setChecking(true)
    const answer = preview ? PREVIEW_ANSWERS[turn.current++ % PREVIEW_ANSWERS.length] : await checkWristband(code, 'enter')
    last.current = answer.kind === 'failed' ? null : { code, seen: Date.now() } // failed: the same wristband must be scanned again
    setChecking(false)
    setResult(answer)
    beep(answer.kind === 'ok')
    navigator.vibrate?.(answer.kind === 'ok' ? 60 : [90, 60, 90])
    if (answer.kind === 'ok') reload()
  }

  function next() {
    if (last.current) last.current.seen = Date.now()
    busy.current = false
    setResult(null)
  }

  const latestCheck = useRef(check)
  useEffect(() => { latestCheck.current = check })
  useEffect(() => {
    if (!preview || result || typing) return
    const timer = setTimeout(() => latestCheck.current('preview'), PREVIEW_MS)
    return () => clearTimeout(timer)
  }, [preview, result, typing])

  const [title, text] = CAMERA_HELP[camera] ?? []

  return (
    <MotionConfig reducedMotion="user">
      <div className="fixed inset-0 z-30 flex flex-col overflow-hidden bg-ink text-white">
        <h1 className="sr-only">Check-in</h1>
        <video ref={videoRef} muted playsInline className="absolute inset-0 size-full object-cover" />
        {/* A pretend camera picture: a wristband sliding into the box. */}
        {preview && <div className="absolute inset-0 bg-[#b9a78c]" aria-hidden="true" />}

        <div className="relative z-10 grid grid-cols-[3rem_1fr_3rem] items-center px-3 pt-3">
          <Link to="/" aria-label="Back to dashboard" className="scan-button"><LuArrowLeft size={22} /></Link>
          <img src={wordmark} alt="Ventasha" className="mx-auto h-16" />
          {light !== null && <button type="button" onClick={toggleLight} aria-pressed={light} aria-label="Light" className="scan-button">{light ? <LuFlashlight size={22} /> : <LuFlashlightOff size={22} />}</button>}
        </div>

        <div className="relative flex min-h-0 flex-1 items-center justify-center">
          {/* Wide like a wristband. Its huge shadow darkens the rest of the picture. */}
          <div ref={frameRef} className="relative h-[min(13rem,80%)] w-[min(88vw,26rem)] overflow-hidden rounded-3xl shadow-[0_0_0_100vmax_rgb(12_35_64/0.62)] ring-3 ring-white">
            {preview && !result && (
              <motion.div initial={{ x: '110%', y: '30%', rotate: 9 }} animate={{ x: '-2%', y: 0, rotate: -2 }} transition={{ duration: 1.5, ease: 'easeOut', delay: 0.4 }} className="absolute inset-y-0 left-0 grid w-[230%] items-center"><WristbandPreview product={PREVIEW_BAND} /></motion.div>
            )}
            {camera === 'on' ? <div className="scan-tide"><Wave /></div> : (
              <div role="status" className="flex h-full flex-col items-center justify-center gap-1 bg-ink px-5 text-center">
                <p className="text-lg font-semibold">{title}</p>
                <p className="text-sm text-white/80">{text}</p>
                {camera === 'blocked' && <button type="button" onClick={retry} className="mt-2 min-h-10 rounded-lg bg-white px-5 text-sm font-semibold text-ink">Try again</button>}
              </div>
            )}
          </div>
          <p aria-live="polite" className="absolute inset-x-4 top-[calc(50%+min(6.5rem,40%)+1rem)] text-center font-medium">
            {preview ? 'Preview only. Nothing is saved.' : checking ? 'Checking…' : same ? 'Done with this one. Scan the next wristband.' : camera === 'on' && 'Put the wristband barcode in the box'}
          </p>
        </div>

        <div className="relative z-10 text-accent">
          <div className="h-6 overflow-hidden"><Wave /></div>
          <div className="-mt-px flex items-end justify-between gap-4 bg-accent px-5 pt-1 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-white">
            <p>
              <span className="block text-5xl font-semibold tracking-tight tabular-nums">{guests ? guests.inside.toLocaleString('en-PH') : '…'}</span>
              <span className="block font-medium">inside now</span>
              <span className="block text-sm">{guests && `${guests.entered.toLocaleString('en-PH')} checked in today`}</span>
            </p>
            <button type="button" onClick={() => setTyping(true)} className="flex min-h-12 shrink-0 items-center gap-2 rounded-xl bg-white px-4 font-semibold text-accent-dark outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-accent"><LuKeyboard size={20} aria-hidden="true" />Type code</button>
          </div>
        </div>

        <AnimatePresence>{result && <Answer key="answer" result={result} onNext={next} />}</AnimatePresence>
        {typing && <TypeCode onClose={() => setTyping(false)} onCode={(code) => { setTyping(false); check(code) }} />}
      </div>
    </MotionConfig>
  )
}

const LOOK = {
  ok: { color: 'bg-success', crest: 'text-success', icon: LuCheck },
  refused: { color: 'bg-danger', crest: 'text-danger', icon: LuX },
  failed: { color: 'bg-ink', crest: 'text-ink', icon: LuTriangleAlert },
}

// Water rises over the camera with the answer on it, and sinks away for the next guest.
function Answer({ result, onNext }) {
  const { kind, title, text, date, note } = result
  const { color, crest, icon: Icon } = LOOK[kind]
  const latest = useRef(onNext)
  useEffect(() => { latest.current = onNext })
  useEffect(() => {
    if (kind !== 'ok') return
    const timer = setTimeout(() => latest.current(), OK_MS)
    return () => clearTimeout(timer)
  }, [kind])

  return (
    <motion.div role="alert" initial={{ y: '115%' }} animate={{ y: 0 }} exit={{ y: '115%' }} transition={{ duration: 0.5, ease: [0.3, 0.8, 0.3, 1] }} className={`absolute inset-0 z-20 flex flex-col ${color}`}>
      <div className={`absolute inset-x-0 bottom-full -mb-px ${crest}`} aria-hidden="true">
        <div className="absolute inset-x-0 bottom-0 h-20 overflow-hidden opacity-50"><Wave /></div>
        <div className="h-12 overflow-hidden"><Wave back /></div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-6 text-center">
        <motion.span initial={{ y: 90, scale: 0.6 }} animate={{ y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.15 }} className="grid size-32 shrink-0 place-items-center rounded-full bg-white">
          <Icon size={84} strokeWidth={3} className={crest} aria-hidden="true" />
        </motion.span>
        <p className="mt-7 text-6xl leading-none font-bold tracking-tight text-balance">{title}</p>
        <p className="mt-4 text-2xl leading-snug text-balance">{text}</p>
        {date && <p className="mt-2 text-xl">{date}</p>}
        {note && <p className="mt-5 text-3xl font-semibold">{note}</p>}
      </div>
      {kind !== 'ok' && (
        <div className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <button type="button" autoFocus onClick={onNext} className="min-h-16 w-full rounded-2xl bg-white text-lg font-semibold text-ink outline-none focus-visible:ring-3 focus-visible:ring-white/60">Scan next</button>
        </div>
      )}
    </motion.div>
  )
}

function TypeCode({ onClose, onCode }) {
  function submit(e) {
    e.preventDefault()
    const code = new FormData(e.currentTarget).get('code').trim()
    if (code) onCode(code)
  }
  return (
    <Dialog title="Type the code" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4 [&_.field]:min-h-14 [&_.field]:text-xl">
        <Field label="Number under the barcode" name="code" inputMode="numeric" autoComplete="off" maxLength={48} required autoFocus />
        <button type="submit" className="btn btn-primary min-h-12 w-full text-base">Check in</button>
      </form>
    </Dialog>
  )
}

// A moving wave edge in the text colour, filled below the line. It fills its box.
function Wave({ back }) {
  return (
    <svg viewBox="0 0 1600 40" preserveAspectRatio="none" className={`scan-wave ${back ? 'scan-wave-back' : ''}`} aria-hidden="true">
      <path fill="currentColor" d="M0 20q100 -30 200 0t200 0t200 0t200 0t200 0t200 0t200 0t200 0V40H0Z" />
    </svg>
  )
}
