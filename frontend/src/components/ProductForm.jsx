import { useState } from 'react'
import api, { errorMessage, fieldErrors } from '../api/client.js'
import Dialog from './Dialog.jsx'
import Field from './Field.jsx'

// product: {} for a new one.
export default function ProductForm({ product, onSaved, onClose }) {
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    const form = Object.fromEntries(new FormData(e.currentTarget))
    const values = { ...form, price: Math.round(Number(form.price) * 100) }
    setBusy(true)
    setErrors({})
    try {
      const { data } = product.id ? await api.put(`/products/${product.id}`, values) : await api.post('/products', values)
      onSaved(data)
    } catch (err) {
      const fields = fieldErrors(err)
      setErrors(Object.keys(fields).length ? fields : { form: errorMessage(err) })
      setBusy(false)
    }
  }

  return (
    <Dialog title={product.id ? `Edit ${product.name}` : 'Add wristband'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Name" name="name" defaultValue={product.name} maxLength={120} required error={errors.name} autoComplete="off" hint="Example: Night swimming, Adult" />
        <Field label="Price in pesos" name="price" type="number" inputMode="decimal" min="0" max="1000000" step="0.01" defaultValue={product.id ? (product.price / 100).toFixed(2) : ''} required error={errors.price} hint="Enter 0 if it is free." />
        {errors.form && <p role="alert" className="text-sm text-danger">{errors.form}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : product.id ? 'Save changes' : 'Add wristband'}</button>
        </div>
      </form>
    </Dialog>
  )
}
