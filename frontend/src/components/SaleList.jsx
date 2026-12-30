import { LuTrash2 } from 'react-icons/lu'

import { formatDateTime, money } from '../lib/format.js'

// Sales, newest first. onDelete is only passed for admins.
export default function SaleList({ sales, onDelete }) {
  return (
    <ul className="divide-y divide-line">
      {sales.map((sale) => (
        <li key={sale.id} className="flex items-center gap-4 px-4 py-3 sm:px-5">
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2">{sale.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}</p>
            <p className="mt-0.5 text-sm text-muted">{formatDateTime(sale.created_at)}{sale.user && `, ${sale.user.name}`}</p>
          </div>
          <span className="font-medium tabular-nums">{money(sale.total)}</span>
          {onDelete && <button type="button" className="btn-icon -mr-2" onClick={() => onDelete(sale)} aria-label={`Delete the ${money(sale.total)} sale from ${formatDateTime(sale.created_at)}`}><LuTrash2 size={17} /></button>}
        </li>
      ))}
    </ul>
  )
}
