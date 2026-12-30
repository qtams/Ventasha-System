import { useState } from 'react'
import { LuEye, LuEyeOff } from 'react-icons/lu'
import Field from './Field.jsx'
import { passwordStrength } from '../lib/password.js'

const BARS = ['bg-danger', 'bg-danger', 'bg-sun', 'bg-success']

// Password box with a show / hide button. strength: also show how strong the typed password is.
export default function PasswordField({ strength, ...props }) {
  const [shown, setShown] = useState(false)
  const [typed, setTyped] = useState('')
  const { level, label } = passwordStrength(typed)
  const Icon = shown ? LuEyeOff : LuEye
  const name = `${shown ? 'Hide' : 'Show'} ${props.label.toLowerCase()}`

  return (
    <div>
      <Field
        {...props}
        type={shown ? 'text' : 'password'}
        autoCapitalize="none"
        spellCheck="false"
        onChange={(e) => setTyped(e.target.value)}
        action={<button type="button" className="btn-icon" onClick={() => setShown(!shown)} aria-label={name} title={name}><Icon size={18} /></button>}
      />
      {strength && typed && (
        <div className="mt-2 flex items-center gap-3">
          <div className="flex flex-1 gap-1" aria-hidden="true">{[1, 2, 3].map((n) => <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= Math.max(level, 1) ? BARS[level] : 'bg-line'}`} />)}</div>
          <p role="status" className="text-sm font-medium">{label}</p>
        </div>
      )}
    </div>
  )
}
