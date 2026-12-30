import { useState } from 'react'
import { LuArrowLeft, LuChevronRight, LuHistory, LuLogOut, LuUser } from 'react-icons/lu'
import { Link, useNavigate } from 'react-router-dom'
import api, { errorMessage, fieldErrors } from '../api/client.js'
import { useAuth } from '../auth/context.js'
import Avatar from '../components/Avatar.jsx'
import Field from '../components/Field.jsx'
import PasswordField from '../components/PasswordField.jsx'
import { toast } from '../lib/toast.js'

const ROW = 'flex min-h-16 w-full items-center gap-4 px-5 py-3 text-left outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset active:bg-hover'

// Your own account. Phones: a full-screen menu (Profile, Log out) and, when editing, the form. Computers: always the form.
export default function Profile({ editing = false }) {
  const navigate = useNavigate()
  const { user, setUser, signOut } = useAuth()
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [saves, setSaves] = useState(0) // as the form's key: a new empty form after each save

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setErrors({})
    try {
      const { data } = await api.put('/profile', Object.fromEntries(new FormData(e.currentTarget)))
      setUser(data)
      setSaves((n) => n + 1)
      toast.success('Profile updated')
      if (editing) navigate('/profile', { replace: true })
    } catch (err) {
      const fields = fieldErrors(err)
      setErrors(Object.keys(fields).length ? fields : { form: errorMessage(err) })
    } finally {
      setBusy(false)
    }
  }

  const role = user.role === 'admin' ? 'Admin' : 'Staff'

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div data-aos="fade-down" className="-mx-4 -mt-6 lg:hidden">
        <div className="bg-accent text-white">
          <div className="grid grid-cols-[2.75rem_1fr_2.75rem] items-center px-3 pt-3">
            <Link to={editing ? '/profile' : '/'} aria-label={editing ? 'Back' : 'Back to dashboard'} className="grid size-11 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white active:bg-white/15"><LuArrowLeft size={22} /></Link>
            <h1 className="text-center text-lg font-semibold">{editing ? 'Profile' : 'Account'}</h1>
          </div>
          <svg viewBox="0 0 400 60" preserveAspectRatio="none" className={`-mb-px block w-full text-ground ${editing ? 'mt-2 h-8' : 'mt-10 h-12'}`} aria-hidden="true"><path fill="currentColor" d="M0 30q50-30 100 0t100 0 100 0 100 0v30H0z" /></svg>
        </div>
        {!editing && (
          <div className="relative -mt-20 flex flex-col items-center px-4 text-center">
            <span className="rounded-full ring-4 ring-ground"><Avatar size="size-28 block" /></span>
            <p className="mt-3 max-w-full text-2xl font-semibold tracking-tight break-words">{user.name}</p>
            <p className="text-muted">{role}</p>
          </div>
        )}
      </div>
      {!editing && (
        <div data-aos="fade-up" data-aos-delay="100" className="panel divide-y divide-line overflow-hidden lg:hidden">
          <Link to="/profile/edit" className={ROW}>
            <LuUser size={22} className="shrink-0 text-accent" aria-hidden="true" />
            <span className="min-w-0 flex-1"><span className="block font-medium">Profile</span><span className="block text-sm text-muted">Username, email and password</span></span>
            <LuChevronRight size={20} className="shrink-0 text-muted" aria-hidden="true" />
          </Link>
          {user.role === 'admin' && (
            <Link to="/activity" className={ROW}>
              <LuHistory size={22} className="shrink-0 text-accent" aria-hidden="true" />
              <span className="min-w-0 flex-1"><span className="block font-medium">Activity</span><span className="block text-sm text-muted">Who scanned and who changed what</span></span>
              <LuChevronRight size={20} className="shrink-0 text-muted" aria-hidden="true" />
            </Link>
          )}
          <button type="button" onClick={() => signOut().catch((e) => toast.error(errorMessage(e)))} className={`${ROW} font-medium text-danger`}><LuLogOut size={22} className="shrink-0" aria-hidden="true" />Log out</button>
        </div>
      )}
      <h1 data-aos="fade-down" className="hidden text-2xl font-semibold tracking-tight lg:block">Profile</h1>
      <section data-aos="fade-up" data-aos-delay="100" className={`panel ${editing ? '' : 'hidden lg:block'}`} aria-label="Your account">
        <div className="hidden items-center gap-4 border-b border-line p-5 sm:px-6 lg:flex">
          <Avatar size="size-14" />
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold">{user.name}</p>
            <p className="text-sm text-muted">{role}</p>
          </div>
        </div>
        <form key={saves} onSubmit={submit} className="space-y-4 p-5 sm:p-6">
          <Field label="Username" name="username" defaultValue={user.username} minLength={3} maxLength={40} required error={errors.username} hint="Used to sign in. Letters, numbers, dots, dashes and underscores." autoComplete="username" autoCapitalize="none" spellCheck="false" />
          <Field label="Email (optional)" name="email" type="email" defaultValue={user.email ?? ''} error={errors.email} autoComplete="email" />
          <PasswordField strength label="New password" name="password" error={errors.password} hint="At least 8 characters, with letters and numbers. Leave blank to keep the current one." autoComplete="new-password" />
          <PasswordField label="New password again" name="password_confirmation" autoComplete="new-password" />
          <div className="border-t border-line pt-4">
            <PasswordField label="Current password" name="current_password" required error={errors.current_password} hint="Needed to save any change." autoComplete="current-password" />
          </div>
          {errors.form && <p role="alert" className="text-sm text-danger">{errors.form}</p>}
          <button type="submit" className="btn btn-primary min-h-11 w-full sm:w-auto sm:px-6" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
        </form>
      </section>
    </div>
  )
}
