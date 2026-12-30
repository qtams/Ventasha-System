import { useCallback, useEffect, useMemo, useState } from 'react'
import api, { csrf } from '../api/client.js'
import { AuthContext } from './context.js'

// Knows who is signed in: undefined = checking, null = nobody.
export default function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined)

  useEffect(() => {
    api.get('/me').then((r) => setUser(r.data), () => setUser(null))
    const expired = () => setUser(null)
    window.addEventListener('auth:expired', expired)
    return () => window.removeEventListener('auth:expired', expired)
  }, [])

  const signIn = useCallback(async (username, password) => {
    await csrf()
    const { data } = await api.post('/login', { username, password })
    setUser(data)
  }, [])

  const signOut = useCallback(async () => {
    await api.post('/logout')
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, setUser, signIn, signOut }), [user, signIn, signOut])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
