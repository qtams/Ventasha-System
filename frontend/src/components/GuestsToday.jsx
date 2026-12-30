import { LoadError, Loading } from './Status.jsx'

// How many people are in the resort. guests: useApi('/guests/today').
export default function GuestsToday({ guests }) {
  const { data, error, reload } = guests
  if (error && !data) return <section className="panel"><LoadError error={error} onRetry={reload} /></section>
  if (!data) return <section className="panel"><Loading /></section>
  return (
    <section className="panel grid md:grid-cols-[17rem_1fr]" aria-label="Guests today">
      <div className="border-b border-line p-5 md:border-r md:border-b-0 lg:p-6">
        <h2 className="text-muted">People inside now</h2>
        <p className="mt-1 text-5xl font-semibold tracking-tight">{data.inside.toLocaleString('en-PH')}</p>
        <dl className="mt-5 space-y-2 text-sm">
          <div className="flex justify-between gap-4"><dt className="text-muted">Checked in today</dt><dd className="font-medium tabular-nums">{data.entered}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted">Left</dt><dd className="font-medium tabular-nums">{data.entered - data.inside}</dd></div>
        </dl>
      </div>
      {data.rates.length === 0 ? <p className="p-5 text-muted lg:p-6">No guests yet today. Scan a wristband on the Check-in page.</p> : (
        <table className="w-full self-start text-sm">
          <thead><tr><th className="th">Guests</th><th className="th text-right!">Checked in</th><th className="th text-right!">Inside now</th></tr></thead>
          <tbody>
            {data.rates.map((r) => (
              <tr key={r.name} className="border-t border-line"><td className="px-4 py-2.5">{r.name}</td><td className="px-4 py-2.5 text-right tabular-nums">{r.entered}</td><td className="px-4 py-2.5 text-right font-medium tabular-nums">{r.inside}</td></tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
