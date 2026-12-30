import { useState } from 'react'
import { errorMessage, fieldErrors } from '../api/client.js'
import { useAuth } from '../auth/context.js'
import Field from '../components/Field.jsx'
import WaterScene from '../components/WaterScene.jsx'

export default function Login() {
  const { signIn } = useAuth()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setBusy(true)
    setError('')
    try {
      await signIn(form.get('username'), form.get('password'))
    } catch (err) {
      setError(Object.values(fieldErrors(err))[0] ?? errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <main className="relative grid min-h-dvh grid-cols-1 bg-accent-dark lg:grid-cols-[3fr_2fr]">
      <WaterScene className="absolute inset-0 size-full" />
      {/* On phones the space above the card is the sky and the floating wordmark (WaterScene.jsx). */}
      <div className="pointer-events-none relative flex items-start justify-center px-5 pt-68 pb-10 lg:col-start-2 lg:items-center lg:justify-start lg:py-10 lg:pr-12 lg:pl-0">
        <form onSubmit={submit} className="pointer-events-auto w-full max-w-md space-y-5 rounded-2xl bg-surface p-6 shadow-2xl shadow-ink/30 sm:p-9 [&_.field]:min-h-12 [&_.field]:text-base">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Sign in</h1>
            <p className="mt-1 text-muted">Ventasha Resort and Pavilion</p>
          </div>
          <Field label="Username" name="username" autoComplete="username" autoCapitalize="none" spellCheck="false" required />
          <Field label="Password" name="password" type="password" autoComplete="current-password" required />
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          <button type="submit" className="btn btn-primary min-h-12 w-full text-base" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
      </div>
    </main>
  )
}
