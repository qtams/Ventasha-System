import { errorMessage } from '../api/client.js'

// Shown in place of data that is loading or failed.
export function Loading() {
  return <p role="status" className="px-4 py-10 text-center text-muted">Loading…</p>
}

export function LoadError({ error, onRetry }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 px-4 py-6">
      <p>{errorMessage(error)}</p>
      <button type="button" className="btn" onClick={onRetry}>Try again</button>
    </div>
  )
}
