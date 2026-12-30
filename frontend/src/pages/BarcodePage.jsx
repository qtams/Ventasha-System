import { useState } from 'react'
import { LuPencil, LuPlus, LuPrinter, LuTrash2 } from 'react-icons/lu'
import { useSearchParams } from 'react-router-dom'
import api, { errorMessage } from '../api/client.js'
import Dialog from '../components/Dialog.jsx'
import PrintedWristbands from '../components/PrintedWristbands.jsx'
import ProductForm from '../components/ProductForm.jsx'
import { Loading, LoadError } from '../components/Status.jsx'
import { WristbandPreview } from '../components/Wristband.jsx'
import WristbandDialog from '../components/WristbandDialog.jsx'
import useApi from '../hooks/useApi.js'
import { confirm } from '../lib/alerts.js'
import { price } from '../lib/format.js'
import { toast } from '../lib/toast.js'

// "Night swimming, Adult" goes under "Night swimming" as "Adult". Names without a comma go under "Other".
// Cheapest first, the same order as the resort's price sign.
function groupRates(products) {
  const groups = new Map()
  for (const product of products.toSorted((a, b) => a.price - b.price)) {
    const [first, ...rest] = product.name.split(', ')
    const title = rest.length ? first : 'Other'
    if (!groups.has(title)) groups.set(title, [])
    groups.get(title).push({ product, label: rest.join(', ') || first })
  }
  return [...groups].sort(([a], [b]) => (a === 'Other') - (b === 'Other') || a.localeCompare(b))
}

// Every rate shown as its wristband, ready to print.
export default function BarcodePage() {
  const { data: products, error, reload } = useApi('/products')
  const [editing, setEditing] = useState(null)
  const [printing, setPrinting] = useState(null)
  const [viewing, setViewing] = useState(null)
  const [params, setParams] = useSearchParams()
  const printed = params.get('tab') === 'printed' // in the address, so a refresh stays on the tab

  function saved(product) {
    toast.success(editing.id ? `${product.name} updated` : `${product.name} added`)
    setEditing(null)
    reload()
  }

  async function remove(product) {
    if (!(await confirm({ title: `Delete ${product.name}?`, text: 'Its wristbands will stop working and its guests will be taken out of today’s count. Past sales stay in revenue.', confirmText: 'Delete wristband', tone: 'danger' }))) return
    try {
      await api.delete(`/products/${product.id}`)
      toast.success(`${product.name} deleted`)
      reload()
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  return (
    <div className="space-y-8">
      <div data-aos="fade-down" className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Wristbands</h1>
        <div className="flex flex-wrap items-center gap-2">
          {!printed && <button type="button" className="btn" onClick={() => setEditing({})}><LuPlus size={18} aria-hidden="true" />Add wristband</button>}
          <div role="group" aria-label="Show" className="flex rounded-lg border border-line bg-surface p-1">
            {[['Print', false], ['Printed', true]].map(([label, on]) => (
              <button key={label} type="button" aria-pressed={printed === on} onClick={() => setParams(on ? { tab: 'printed' } : {})} className={`min-h-9 rounded-md px-4 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-accent ${printed === on ? 'bg-accent text-white' : 'text-muted hover:text-ink'}`}>{label}</button>
            ))}
          </div>
        </div>
      </div>

      {error && !products ? <div className="panel"><LoadError error={error} onRetry={reload} /></div> : !products ? <Loading /> : printed ? <PrintedWristbands products={products} /> : products.length === 0 ? (
        <p className="panel px-5 py-8 text-muted">No wristbands yet. Add one for each entrance rate.</p>
      ) : groupRates(products).map(([title, rates], i) => (
        <section key={title} data-aos="fade-up" data-aos-delay={Math.min(100 + i * 100, 400)} aria-label={title}>
          <h2 className="mb-3 text-lg font-semibold">{title}</h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {rates.map(({ product, label }) => (
              <li key={product.id} className="panel overflow-hidden">
                <button type="button" onClick={() => setViewing(product)} aria-label={`See the whole ${product.name} wristband`} title="See the whole wristband" className="block w-full rounded-t-xl outline-none hover:brightness-105 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset"><WristbandPreview product={product} cropped /></button>
                <div className="flex items-center gap-1 border-t border-line py-3 pr-2 pl-4">
                  <div className="mr-auto min-w-0">
                    <h3 className="text-sm break-words text-muted">{label}</h3>
                    <p className="text-xl font-semibold tracking-tight">{price(product.price)}</p>
                  </div>
                  <button type="button" className="btn btn-primary mr-1" onClick={() => setPrinting(product)} aria-label={`Print ${product.name}`}><LuPrinter size={17} aria-hidden="true" />Print</button>
                  <button type="button" className="btn-icon" onClick={() => setEditing(product)} aria-label={`Edit ${product.name}`} title="Edit"><LuPencil size={17} /></button>
                  <button type="button" className="btn-icon" onClick={() => remove(product)} aria-label={`Delete ${product.name}`} title="Delete"><LuTrash2 size={17} /></button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {editing && <ProductForm product={editing} onSaved={saved} onClose={() => setEditing(null)} />}
      {viewing && (
        <Dialog title={viewing.name} wide onClose={() => setViewing(null)}>
          {/* Phones: slide sideways, or the wristband would be too small to see. */}
          <div className="overflow-x-auto"><div className="min-w-190 border border-line"><WristbandPreview product={viewing} /></div></div>
          <p className="mt-4 text-sm text-muted">The barcode here is a sample. Every printed wristband gets its own.</p>
        </Dialog>
      )}
      {printing && <WristbandDialog product={printing} onClose={() => setPrinting(null)} />}
    </div>
  )
}
