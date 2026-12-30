import { useState } from 'react'

// A clean axis top, whose half is clean too.
function axisTop(max) {
  if (!max) return 0
  const power = 10 ** Math.floor(Math.log10(max))
  const top = [1, 2, 3, 4, 5, 6, 8, 10].find((n) => n * power >= max) * power
  return top < 10 && top % 2 ? top + 1 : top // small counts: no half guests on the axis
}

// Columns with hover details and the same numbers as a table.
// bars: [{ key, tick, name, value, cells }]; cells: the texts for the table and the hover box, one per heading.
// headings: the table's columns, starting with the one for `name`. axis: writes an axis number. empty: text for no data.
export default function ColumnChart({ bars, headings, axis, empty }) {
  const [active, setActive] = useState(null)
  const top = axisTop(Math.max(...bars.map((b) => b.value)))
  const step = Math.ceil(bars.length / 4)
  const hovered = bars[active]

  return (
    <div>
      {top === 0 ? (
        <p className="flex h-56 items-center justify-center text-muted">{empty}</p>
      ) : (
        <div className="flex gap-3" aria-hidden="true">
          <div className="flex h-56 w-12 shrink-0 flex-col justify-between text-right text-xs text-muted tabular-nums">
            {[top, top / 2, 0].map((v) => <span key={v} className="-my-2">{axis(v)}</span>)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="relative flex h-56 border-b border-line" onPointerLeave={() => setActive(null)}>
              <div className="absolute inset-x-0 top-0 border-t border-line" />
              <div className="absolute inset-x-0 top-1/2 border-t border-line" />
              {bars.map((b, i) => (
                <div key={b.key} className={`relative flex h-full flex-1 items-end justify-center px-px ${active === i ? 'bg-hover' : ''}`} onPointerEnter={() => setActive(i)} onPointerDown={() => setActive(i)}>
                  <div className="w-full max-w-6 rounded-t bg-accent" style={{ height: `${(b.value / top) * 100}%` }} />
                </div>
              ))}
              {hovered && (
                <div
                  className="pointer-events-none absolute top-1 z-10 rounded-lg border border-line bg-surface px-3 py-2 text-sm whitespace-nowrap shadow-md"
                  style={active < bars.length / 2 ? { left: `${((active + 1) / bars.length) * 100}%` } : { right: `${(1 - active / bars.length) * 100}%` }}
                >
                  {hovered.cells.toReversed().map((cell, i) => <div key={headings[i]} className={i ? 'text-muted' : 'font-semibold tabular-nums'}>{cell}</div>)}
                  <div className="text-muted">{hovered.name}</div>
                </div>
              )}
            </div>
            <div className="mt-2 flex text-xs text-muted">
              {bars.map((b, i) => (
                <span key={b.key} className="flex w-0 flex-1 justify-center whitespace-nowrap">{(bars.length - 1 - i) % step === 0 && b.tick}</span>
              ))}
            </div>
          </div>
        </div>
      )}
      <details className="mt-4 text-sm">
        <summary className="w-fit cursor-pointer rounded text-muted hover:text-ink">Show as a table</summary>
        <div className="mt-2 max-h-64 overflow-y-auto">
          <table className="w-full tabular-nums">
            <thead><tr>{headings.map((h, i) => <th key={h} className={`th ${i ? 'text-right!' : ''}`}>{h}</th>)}</tr></thead>
            <tbody>
              {bars.map((b) => <tr key={b.key} className="border-t border-line"><td className="px-4 py-2">{b.name}</td>{b.cells.map((cell, i) => <td key={headings[i + 1]} className="px-4 py-2 text-right">{cell}</td>)}</tr>)}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  )
}
