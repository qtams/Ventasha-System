import { useEffect, useRef } from 'react'
import JsBarcode from 'jsbarcode'

// EAN-13 when the code is a valid one (what shop products carry), otherwise Code 128.
// The side margins are the blank space scanners need around a code.
export default function Barcode({ code, height = 48, showText = true, color = '#000' }) {
  const ref = useRef(null)
  useEffect(() => {
    const options = { height, displayValue: showText, margin: 0, marginBottom: showText ? 6 : 0, ...(showText && { marginLeft: 22, marginRight: 22 }), width: 2, fontSize: 16, lineColor: color, background: 'transparent' }
    let valid = /^\d{13}$/.test(code)
    if (valid) JsBarcode(ref.current, code, { ...options, format: 'EAN13', valid: (v) => { valid = v } })
    if (!valid) JsBarcode(ref.current, code, { ...options, format: 'CODE128' })
  }, [code, height, showText, color])
  return <svg ref={ref} role="img" aria-label={`Barcode ${code}`} className="max-w-full" />
}
