import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { LuLogIn, LuLogOut, LuTrash2 } from 'react-icons/lu'
import { MODES } from '../lib/checkin.js'
import { formatDateTime } from '../lib/format.js'

// The last wristbands scanned at the entrance; a new scan slides in on top.
// onDelete(scan): takes back a check-in. Only passed for admins.
export default function LiveScans({ scans, onDelete }) {
  return (
    <MotionConfig reducedMotion="user">
      <section className="panel overflow-hidden" aria-label="Live scans">
        <h2 className="border-b border-line px-4 py-3 font-semibold sm:px-5">Live scans</h2>
        <ul className="divide-y divide-line" aria-live="polite">
          <AnimatePresence initial={false}>
            {scans.map((s) => {
              const Icon = s.action === 'enter' ? LuLogIn : LuLogOut
              return (
                <motion.li key={s.id} layout initial={{ opacity: 0, y: -24, backgroundColor: 'rgb(255 236 0 / 0.45)' }} animate={{ opacity: 1, y: 0, backgroundColor: 'rgb(255 236 0 / 0)' }} transition={{ duration: 0.4, backgroundColor: { duration: 2.5 } }} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                  <Icon size={20} className={`shrink-0 ${s.action === 'enter' ? 'text-success' : 'text-muted'}`} aria-hidden="true" />
                  <p className="min-w-0 flex-1"><span className="font-medium">{MODES[s.action].ok}</span> <span className="text-muted">{s.name}</span></p>
                  <span className="shrink-0 text-sm text-muted tabular-nums">{formatDateTime(s.at)}</span>
                  {onDelete && (s.action === 'enter' ? <button type="button" className="btn-icon -mr-2 shrink-0" onClick={() => onDelete(s)} aria-label={`Delete the check-in of ${s.name}, ${formatDateTime(s.at)}`} title="Delete"><LuTrash2 size={17} /></button> : <span className="-mr-2 w-10 shrink-0" />)}
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
      </section>
    </MotionConfig>
  )
}
