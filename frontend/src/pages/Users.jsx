import { useState } from 'react'
import { LuPencil, LuPlus, LuTrash2 } from 'react-icons/lu'
import api, { errorMessage, fieldErrors } from '../api/client.js'
import { useAuth } from '../auth/context.js'
import Dialog from '../components/Dialog.jsx'
import Field from '../components/Field.jsx'
import PasswordField from '../components/PasswordField.jsx'
import { Loading, LoadError } from '../components/Status.jsx'
import useApi from '../hooks/useApi.js'
import { confirm } from '../lib/alerts.js'
import { toast } from '../lib/toast.js'

const ROLES = { admin: 'Admin', staff: 'Staff' }
const STATUSES = { active: 'Active', inactive: 'Inactive' }

export default function Users() {
  const { user: me, setUser } = useAuth()
  const { data: users, error, reload } = useApi('/users')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null) // a user, {} for a new one, or null

  const term = search.trim().toLowerCase()
  const shown = users?.filter((u) => `${u.name} ${u.username} ${u.email ?? ''}`.toLowerCase().includes(term))

  async function remove(user) {
    if (!(await confirm({ title: `Delete ${user.name}?`, text: 'They will no longer be able to sign in. Sales they recorded stay in revenue.', confirmText: 'Delete user', tone: 'danger' }))) return
    try {
      await api.delete(`/users/${user.id}`)
      toast.success(`${user.name} deleted`)
      reload()
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  function saved(user) {
    toast.success(editing.id ? `${user.name} updated` : `${user.name} added`)
    if (user.id === me.id) setUser(user)
    setEditing(null)
    reload()
  }

  return (
    <div className="space-y-6">
      <div data-aos="fade-down" className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
        <button type="button" className="btn btn-primary" onClick={() => setEditing({})}><LuPlus size={18} aria-hidden="true" />Add user</button>
      </div>
      <section data-aos="fade-up" data-aos-delay="100" className="panel" aria-label="Users">
        <div className="border-b border-line p-3 sm:px-5">
          <input type="search" className="field sm:max-w-xs" placeholder="Search name or username" aria-label="Search users" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        {error ? <LoadError error={error} onRetry={reload} /> : !users ? <Loading /> : (
          <ul className="divide-y divide-line">
            {shown.map((u) => (
              <li key={u.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-[1fr_5rem_6rem_auto] sm:px-5">
                <div className="min-w-0">
                  <p className="truncate font-medium">{u.name}{u.id === me.id && <span className="font-normal text-muted"> (you)</span>}</p>
                  <p className="truncate text-sm text-muted">{u.username}{u.email && `, ${u.email}`}</p>
                </div>
                <p className="row-start-2 text-sm sm:row-start-auto">{ROLES[u.role]}<span className="sm:hidden">, {STATUSES[u.status].toLowerCase()}</span></p>
                <p className="hidden items-center gap-2 text-sm sm:flex"><span aria-hidden="true" className={`size-2 rounded-full ${u.status === 'active' ? 'bg-accent' : 'border border-muted'}`} />{STATUSES[u.status]}</p>
                <div className="col-start-2 row-span-2 row-start-1 flex sm:col-start-auto sm:row-span-1 sm:row-start-auto">
                  <button type="button" className="btn-icon" onClick={() => setEditing(u)} aria-label={`Edit ${u.name}`}><LuPencil size={17} /></button>
                  <button type="button" className="btn-icon disabled:invisible" disabled={u.id === me.id} onClick={() => remove(u)} aria-label={`Delete ${u.name}`}><LuTrash2 size={17} /></button>
                </div>
              </li>
            ))}
            {shown.length === 0 && <li className="px-5 py-8 text-muted">No user matches “{search}”.</li>}
          </ul>
        )}
      </section>
      {editing && <UserForm user={editing} isMe={editing.id === me.id} onSaved={saved} onClose={() => setEditing(null)} />}
    </div>
  )
}

function UserForm({ user, isMe, onSaved, onClose }) {
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    // Your own role and status are locked, and locked fields aren't in FormData: start from the current ones.
    const values = { role: user.role, status: user.status, ...Object.fromEntries(new FormData(e.currentTarget)) }
    setBusy(true)
    setErrors({})
    try {
      const { data } = user.id ? await api.put(`/users/${user.id}`, values) : await api.post('/users', values)
      onSaved(data)
    } catch (err) {
      const fields = fieldErrors(err)
      setErrors(Object.keys(fields).length ? fields : { form: errorMessage(err) })
      setBusy(false)
    }
  }

  return (
    <Dialog title={user.id ? `Edit ${user.name}` : 'Add user'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Full name" name="name" defaultValue={user.name} maxLength={120} required error={errors.name} autoComplete="off" />
        <Field label="Email (optional)" name="email" type="email" defaultValue={user.email ?? ''} error={errors.email} autoComplete="off" />
        <Field label="Username" name="username" defaultValue={user.username} minLength={3} maxLength={40} required error={errors.username} hint="Used to sign in. Letters, numbers, dots, dashes and underscores." autoComplete="off" autoCapitalize="none" spellCheck="false" />
        <PasswordField strength label={user.id ? 'New password' : 'Password'} name="password" autoComplete="new-password" required={!user.id} error={errors.password} hint={user.id ? 'Leave blank to keep the current password.' : 'At least 8 characters, with letters and numbers.'} />
        <PasswordField label={user.id ? 'New password again' : 'Confirm password'} name="password_confirmation" autoComplete="new-password" required={!user.id} />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Role" name="role" defaultValue={user.role ?? 'staff'} disabled={isMe} error={errors.role}>
            {Object.entries(ROLES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Field>
          <Field label="Status" name="status" defaultValue={user.status ?? 'active'} disabled={isMe} error={errors.status}>
            {Object.entries(STATUSES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Field>
        </div>
        <p className="text-sm text-muted">{isMe ? 'You can’t change your own role or status.' : 'Staff only see the guest count and Check-in. Admins see everything.'}</p>
        {errors.form && <p role="alert" className="text-sm text-danger">{errors.form}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : user.id ? 'Save changes' : 'Add user'}</button>
        </div>
      </form>
    </Dialog>
  )
}
