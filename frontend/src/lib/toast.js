import { cssTransition, toast } from 'react-toastify'

// Toasts use the app's drop-in animation (keyframes in index.css).
export const dropIn = cssTransition({ enter: 'drop-in', exit: 'drop-out' })

export { toast }
