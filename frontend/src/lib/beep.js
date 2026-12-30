let audio

// Short high beep = accepted, long low beep = refused. Silent if the browser blocks sound.
export function beep(ok) {
  try {
    audio ??= new AudioContext()
    const tone = audio.createOscillator()
    const volume = audio.createGain()
    tone.type = 'square'
    tone.frequency.value = ok ? 1200 : 220
    volume.gain.value = 0.12
    tone.connect(volume).connect(audio.destination)
    tone.start()
    tone.stop(audio.currentTime + (ok ? 0.1 : 0.5))
  } catch {
    // no sound available: the screen shows the result
  }
}
