import { useEffect, useRef } from 'react'
import { LuX } from 'react-icons/lu'

// Native <dialog>: Esc, focus trap and focus return come from the browser. Mount it to open it.
export default function Dialog({ title, wide, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose() }}
      className={`m-auto w-[calc(100%-2rem)] rounded-xl bg-surface p-5 text-ink shadow-xl backdrop:bg-ink/40 sm:p-6 ${wide ? 'max-w-6xl' : 'max-w-md'}`}
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        <button type="button" className="btn-icon -m-2" onClick={onClose} aria-label="Close"><LuX size={18} /></button>
      </div>
      {children}
    </dialog>
  )
}
