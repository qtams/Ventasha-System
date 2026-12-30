import { useCallback, useEffect, useRef, useState } from 'react'
import api from '../api/client.js'
import { onChange } from '../lib/live.js'

const REFRESH_MS = 30_000 // in case a live update is missed

// Loads GET `url`. Keeps the old data on screen while a new url loads, and ignores late answers.
// live: also load again when someone changes something, for numbers other people change.
export default function useApi(url, live = false) {
  const [state, setState] = useState({ data: null, error: null, loadedUrl: null })
  const latest = useRef(0)

  const reload = useCallback(async () => {
    const id = ++latest.current
    try {
      const { data } = await api.get(url)
      if (id === latest.current) setState({ data, error: null, loadedUrl: url })
      return data
    } catch (error) {
      if (id === latest.current) setState((s) => ({ ...s, error, loadedUrl: url }))
      return null
    }
  }, [url])

  useEffect(() => {
    reload()
    const stop = live && onChange(reload)
    const timer = live && setInterval(reload, REFRESH_MS)
    return () => {
      if (stop) stop()
      clearInterval(timer)
      latest.current++
    }
  }, [reload, live])

  return { data: state.data, error: state.error, loading: state.loadedUrl !== url, reload }
}
