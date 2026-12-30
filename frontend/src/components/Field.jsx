import { useId } from 'react'

// Label + input (or select, with children) + hint or error. action: a button shown inside the box, on the right.
export default function Field({ label, hint, error, action, children, ...props }) {
  const id = useId()
  const Tag = children ? 'select' : 'input'
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <div className="relative">
        <Tag id={id} className={`field ${error ? 'border-danger' : ''} ${action ? 'pr-11' : ''}`} aria-invalid={!!error} aria-describedby={`${id}-note`} {...props}>{children}</Tag>
        {action && <div className="absolute inset-y-0 right-0 flex items-center">{action}</div>}
      </div>
      <p id={`${id}-note`} className={`mt-1.5 text-sm empty:hidden ${error ? 'text-danger' : 'text-muted'}`}>{error || hint}</p>
    </div>
  )
}
