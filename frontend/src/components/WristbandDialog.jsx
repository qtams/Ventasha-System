import { useState } from 'react'
import { LuPrinter } from 'react-icons/lu'
import api, { errorMessage } from '../api/client.js'
import useApi from '../hooks/useApi.js'
import { count, formatDateTime, price } from '../lib/format.js'
import Dialog from './Dialog.jsx'
import Field from './Field.jsx'
import { WristbandPreview } from './Wristband.jsx'
import WristbandSheet from './WristbandSheet.jsx'

const MAX = 500 // same limit as the backend

// Print many wristbands for one rate. Every barcode is different and works once.
export default function WristbandDialog({ product, onClose }) {
  const batches = useApi(`/products/${product.id}/batches`)
  const [quantity, setQuantity] = useState('50')
  const [job, setJob] = useState(null) // { id, wristbands, isNew }: the batch being printed
  const [asking, setAsking] = useState(false) // a new batch: did it really print?
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function print(request, isNew = false) {
    setBusy(true)
    setError('')
    try {
      const { id, codes } = (await request()).data
      setJob({ id, wristbands: codes.map((code) => ({ code, product })), isNew })
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const n = Number(quantity)
  function submit(e) {
    e.preventDefault()
    print(async () => {
      const response = await api.post(`/products/${product.id}/batches`, { quantity: n })
      batches.reload()
      return response
    }, true)
  }

  async function forget() {
    setBusy(true)
    setError('')
    try {
      await api.delete(`/batches/${job.id}`)
      setAsking(false)
      setJob(null)
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      batches.reload()
      setBusy(false)
    }
  }

  if (asking) {
    return (
      <Dialog title="Did the wristbands print?" onClose={onClose}>
        <p>{count(job.wristbands.length, 'wristband')}, {product.name}</p>
        <p className="mt-2 text-sm text-muted">If you choose No, these barcodes are deleted and will not work at the entrance. If even one came out of the printer, choose Yes.</p>
        {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button type="button" className="btn min-h-11" disabled={busy} onClick={forget}>{busy ? 'Deleting…' : 'No, I cancelled'}</button>
          <button type="button" className="btn btn-primary min-h-11" disabled={busy} onClick={() => { setAsking(false); setJob(null) }}>Yes, save them</button>
        </div>
      </Dialog>
    )
  }

  return (
    <>
      <Dialog title="Print wristbands" onClose={onClose}>
        <form onSubmit={submit} className="space-y-5">
          <p>{product.name} <span className="text-muted">({price(product.price)})</span></p>
          <div className="overflow-hidden rounded border border-line"><WristbandPreview product={product} /></div>
          <p className="text-sm text-muted">Every barcode is different and works once.</p>
          <Field label="How many" type="number" inputMode="numeric" min="1" max={MAX} step="1" required value={quantity} onChange={(e) => setQuantity(e.target.value)} hint={`Up to ${MAX} at a time. Seven fit on an A4 page.`} />
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          <button type="submit" className="btn btn-primary w-full" disabled={busy}><LuPrinter size={17} aria-hidden="true" />{busy ? 'Preparing…' : `Print ${n > 0 ? count(n, 'wristband') : 'wristbands'}`}</button>
        </form>

        {batches.data?.length > 0 && (
          <section className="mt-6 border-t border-line pt-4">
            <h3 className="mb-1 text-sm font-medium">Wristbands already made</h3>
            <ul className="max-h-48 divide-y divide-line overflow-y-auto text-sm">
              {batches.data.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-3 py-2">
                  <span>{count(b.quantity, 'wristband')}, {b.used} used<span className="block text-muted">{formatDateTime(b.created_at)}</span></span>
                  {b.used < b.quantity && <button type="button" className="btn" disabled={busy} onClick={() => print(() => api.get(`/batches/${b.id}/codes`))} aria-label={`Print the ${b.quantity - b.used} unused wristbands from ${formatDateTime(b.created_at)} again`}>Print unused again</button>}
                </li>
              ))}
            </ul>
          </section>
        )}
      </Dialog>
      {/* Browsers don't say whether Print or Cancel was clicked, so ask. Closing without an answer keeps the batch:
          a wristband that was printed must always work. */}
      {job && <WristbandSheet wristbands={job.wristbands} onClosed={() => setAsking(job.isNew)} />}
    </>
  )
}
