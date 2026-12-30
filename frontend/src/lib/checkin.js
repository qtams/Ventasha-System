import api, { errorMessage } from '../api/client.js'
import { formatFullDateTime, price } from './format.js'

export const MODES = {
  enter: { label: 'Entering', action: 'Check in', ok: 'Let in', refused: 'Do not let in' },
  leave: { label: 'Leaving', action: 'Check out', ok: 'Checked out', refused: 'Not checked out' },
}

// Scans that got no answer: "enter 21…": their scan id. The server may have done them, so the next try sends the same id.
const unsure = new Map()

// Sends one scanned code and says what to show: { kind: 'ok' | 'refused' | 'failed', title, text, date, note }.
export async function checkWristband(code, mode) {
  const { ok, refused } = MODES[mode]
  const key = `${mode} ${code}`
  const scanId = unsure.get(key) ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
  unsure.delete(key)
  try {
    const { data } = await api.post(`/guests/${mode}`, { code, scan_id: scanId }, { timeout: 10_000 })
    return { kind: 'ok', title: ok, text: data.name, date: formatFullDateTime(data.at), note: data.price === undefined ? undefined : price(data.price) }
  } catch (error) {
    const text = errorMessage(error)
    switch (error.response?.status) {
      case 404: return { kind: 'refused', title: 'Does not exist', text, note: refused }
      case 409: return { kind: 'refused', title: mode === 'enter' ? 'Already scanned' : refused, text, note: mode === 'enter' ? refused : undefined }
      default:
        unsure.set(key, scanId)
        return { kind: 'failed', title: 'Not checked', text, note: 'Scan it again' }
    }
  }
}
