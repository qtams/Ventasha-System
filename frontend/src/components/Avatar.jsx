import { useId } from 'react'

// The account picture: a resort guest with a straw hat and sunglasses by the sea. size: Tailwind size class.
export default function Avatar({ size }) {
  const clip = useId()
  return (
    <svg viewBox="0 0 96 96" className={`shrink-0 rounded-full ${size}`} aria-hidden="true">
      <clipPath id={clip}><circle cx="48" cy="48" r="48" /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <path fill="#8fd6f2" d="M0 0h96v96H0z" />
        <circle cx="76" cy="21" r="9" fill="#ffd93b" />
        <path fill="#1d86d1" d="M0 57q8-5 16 0t16 0 16 0 16 0 16 0 16 0v39H0z" />
        <path fill="#0059ab" d="M0 70q8-5 16 0t16 0 16 0 16 0 16 0 16 0v26H0z" />
        {/* shirt, neck */}
        <path fill="#ffffff" d="M15 98c1-18 13-25 33-25s32 7 33 25z" />
        <path fill="#0a7a43" d="M24 84q7-6 9 3-7 3-9-3zM64 88q2-9 9-4-2 7-9 4z" />
        <path fill="#c98556" d="M40 62h16v12q-8 9-16 0z" />
        {/* head */}
        <path fill="#3a2418" d="M28 40h40v13q-2 5-4 5H32q-2 0-4-5z" />
        <circle cx="30" cy="50" r="4.5" fill="#d9966a" />
        <circle cx="66" cy="50" r="4.5" fill="#d9966a" />
        <path fill="#e3a578" d="M31 36h34v14c0 12-8 19-17 19s-17-7-17-19z" />
        {/* sunglasses, smile */}
        <path fill="#0c2340" d="M31 44h34v3h-2c0 7-3 9-7 9-5 0-7-4-7-8h-2c0 4-2 8-7 8-4 0-7-2-7-9h-2z" />
        <path d="M37 47l4 4M54 47l4 4" stroke="#8fd6f2" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M42 60q6 5 12 0" fill="none" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
        {/* straw hat */}
        <path fill="#f2c869" d="M31 36c0-15 6-22 17-22s17 7 17 22z" />
        <path fill="#0059ab" d="M31 30q17 5 34 0l.3 7H30.700z" />
        <path fill="#e5b450" d="M15 38q33-9 66 0 3 1 0 3-33 6-66 0-3-2 0-3z" />
      </g>
    </svg>
  )
}
