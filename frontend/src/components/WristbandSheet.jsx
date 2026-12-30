import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import Wristband from './Wristband.jsx'

// Opens the print window for wristbands: [{ code, product }]. A new array prints again. Only paper shows it (index.css).
export default function WristbandSheet({ wristbands, onClosed }) {
  const sheet = useRef(null)
  const latest = useRef(onClosed)
  useEffect(() => { latest.current = onClosed })

  // Child effects run first, so every barcode is drawn. The logos must be ready too before the print window opens.
  useEffect(() => {
    let current = true
    const logos = [...sheet.current.querySelectorAll('img')]
    Promise.all(logos.map((img) => img.decode().catch(() => {}))).then(() => {
      if (!current) return
      window.print()
      latest.current?.()
    })
    return () => { current = false }
  }, [wristbands])

  return createPortal(<div ref={sheet} className="wristband-sheet">{wristbands.map(({ code, product }) => <Wristband key={code} product={product} code={code} />)}</div>, document.body)
}
