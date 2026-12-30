import { useCallback, useEffect, useRef, useState } from 'react'
import { prepareZXingModule, readBarcodes } from 'zxing-wasm/reader'
import wasmUrl from 'zxing-wasm/reader/zxing_reader.wasm?url'

// Our own copy of the reader, not the package's default download from a public server.
prepareZXingModule({ overrides: { locateFile: (path, prefix) => (path.endsWith('.wasm') ? wasmUrl : prefix + path) } })

const READ_EVERY_MS = 100

// Shows the back camera in videoRef and reads barcodes inside frameRef.
// onRead(code) runs after every look: the code, or null when there is none.
// off: leave the camera alone (the preview).
// camera: 'starting' | 'on' | 'insecure' (needs https) | 'blocked'. light: null when the phone has none.
export default function useBarcodeCamera(videoRef, frameRef, onRead, off = false) {
  const [camera, setCamera] = useState('starting')
  const [light, setLight] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const track = useRef(null)
  const latest = useRef(onRead)
  useEffect(() => { latest.current = onRead })

  useEffect(() => {
    if (off) return
    let alive = true
    let timer, stream
    const video = videoRef.current
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d', { willReadFrequently: true })

    async function look() {
      if (video.readyState >= 2 && !document.hidden) {
        // The video covers the screen (object-cover): find the part of the picture that is behind the frame.
        const box = video.getBoundingClientRect()
        const frame = frameRef.current.getBoundingClientRect()
        const scale = Math.max(box.width / video.videoWidth, box.height / video.videoHeight)
        const w = frame.width / scale
        const h = frame.height / scale
        const x = (frame.left - box.left - box.width / 2) / scale + video.videoWidth / 2
        const y = (frame.top - box.top - box.height / 2) / scale + video.videoHeight / 2
        canvas.width = Math.round(w)
        canvas.height = Math.round(h)
        ctx.drawImage(video, x, y, w, h, 0, 0, canvas.width, canvas.height)
        const [found] = await readBarcodes(ctx.getImageData(0, 0, canvas.width, canvas.height), { formats: ['EAN13', 'UPCA', 'Code128'], maxNumberOfSymbols: 1 })
        if (alive) latest.current(found?.isValid ? found.text : null)
      }
      if (alive) timer = setTimeout(() => look().catch(stopped), READ_EVERY_MS)
    }

    function stopped() {
      if (alive) setCamera('blocked')
    }

    async function start() {
      setCamera('starting')
      if (!navigator.mediaDevices) return setCamera('insecure')
      stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } } })
      if (!alive) return stream.getTracks().forEach((t) => t.stop())
      track.current = stream.getVideoTracks()[0]
      track.current.onended = stopped // another app took the camera
      video.srcObject = stream
      await video.play()
      if (!alive) return
      setCamera('on')
      setLight(track.current.getCapabilities?.().torch ? false : null)
      await look()
    }

    start().catch(stopped)
    return () => {
      alive = false
      clearTimeout(timer)
      stream?.getTracks().forEach((t) => t.stop())
      video.srcObject = null
    }
  }, [videoRef, frameRef, attempt, off])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  const toggleLight = useCallback(() => {
    track.current.applyConstraints({ advanced: [{ torch: !light }] }).then(() => setLight(!light), () => setLight(null))
  }, [light])

  return { camera: off ? 'on' : camera, retry, light, toggleLight }
}
