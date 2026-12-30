import { useEffect, useRef } from 'react'
import wordmark from '../assets/ventasha-word-and-tree.png'

const GAP = 8 // px between the points of the water surface
const GRAVITY = 1500 // px/s² for the water in the air
const STEP = 1 / 60

// The sky and sea of the resort logo. After the intro, the wordmark drops into the sea, splashes and floats.
// Clicking the sea splashes too. With reduced motion it is one still picture.
export default function WaterScene({ className }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const image = new Image()
    const logo = { state: still ? 'floating' : 'waiting', offset: 0, speed: 0 } // offset: px below its floating place
    let W, H, level, sky, sea
    let height = [], speed = [] // the surface: px below level, and px per step
    let crowns = [], drops = []
    let time = 0, last = 0, frame = 0

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      W = canvas.clientWidth
      H = canvas.clientHeight
      canvas.width = W * ratio
      canvas.height = H * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.imageSmoothingQuality = 'high'
      const wide = W >= 1024 // same breakpoint as the card in Login.jsx
      level = wide ? H * 0.7 : 232
      logo.w = wide ? Math.min(W * 0.46, H * 0.8, 720) : 250
      logo.h = logo.w * 0.752
      logo.x = wide ? W * 0.3 : W / 2
      logo.top = level - logo.h * 0.9
      const count = Math.ceil(W / GAP) + 2
      height = Array(count).fill(0)
      speed = Array(count).fill(0)
      sky = ctx.createLinearGradient(0, 0, 0, level)
      ;[[0, '#f7941d'], [0.28, '#ffd400'], [0.45, '#fff04a'], [0.72, '#8cc97a'], [1, '#1fbb9c']].forEach((s) => sky.addColorStop(...s))
      sea = ctx.createLinearGradient(0, level, 0, H)
      ;[[0, '#0a7cc9'], [0.35, '#0062b1'], [1, '#124a8f']].forEach((s) => sea.addColorStop(...s))
      draw()
    }

    const surface = (x) => level + height[Math.max(0, Math.min(height.length - 1, Math.round(x / GAP)))] + Math.sin(x / 95 + time * 1.3) * 5 + Math.sin(x / 41 - time * 1.7) * 2.5

    // half: px from the middle to the edge. up: px/s the water shoots up.
    function splash(x, half, up) {
      height.forEach((_, i) => {
        const d = Math.abs(i * GAP - x) / half
        if (d < 1.5) speed[i] += (up / 110) * Math.cos(d * Math.PI) * (1 - (d / 1.5) ** 2) ** 2
      })
      for (const [front, share, color] of [[false, 1, '#00a9d4'], [false, 0.72, '#7fdcf0'], [true, 0.36, '#0a7cc9']]) {
        const count = 4 + Math.round(half / 55)
        const fingers = Array.from({ length: count }, (_, i) => {
          const side = ((i + 0.5 + (Math.random() - 0.5) * 0.8) / count) * 2 - 1
          return { side, tall: (0.25 + Math.random() * 0.75) * (0.65 + 0.35 * Math.sin(Math.abs(side) * Math.PI)), late: Math.random() * 0.1 }
        })
        crowns.push({ x, half: half * (0.85 + share * 0.15), up: up * Math.sqrt(share), fingers, front, color, t: 0 })
      }
      for (let i = 0; i < up / 16; i++) {
        const side = Math.random() * 2 - 1
        drops.push({ x: x + side * half * 0.8, y: level, vx: up * side * (0.25 + Math.random() * 0.3), vy: -up * (0.45 + Math.random() * 0.7), r: 1.5 + Math.random() ** 2 * up * 0.009, white: Math.random() < 0.5 })
      }
    }

    function step() {
      time += STEP
      const before = height.slice()
      height.forEach((h, i) => {
        const pull = (before[i - 1] ?? h) + (before[i + 1] ?? h) - 2 * h
        speed[i] = (speed[i] + 0.4 * pull - 0.012 * h) * 0.982
        height[i] += speed[i]
      })
      crowns.forEach((c) => { c.t += STEP })
      crowns = crowns.filter((c) => c.t < (2 * c.up) / GRAVITY + 0.1)
      drops = drops.filter((d) => {
        d.vy += GRAVITY * STEP
        d.x += d.vx * STEP
        d.y += d.vy * STEP
        if (d.vy < 0 || d.y < surface(d.x)) return true
        const i = Math.round(d.x / GAP)
        if (i in speed) speed[i] += d.r * 0.12
        return false
      })
      if (logo.state === 'waiting' && image.complete && !document.querySelector('.vt-intro')) {
        logo.state = 'falling'
        logo.offset = -logo.top - logo.h - 20
      } else if (logo.state === 'falling') {
        logo.speed += 2600 * STEP
        logo.offset += logo.speed * STEP
        if (logo.offset > -logo.h * 0.08) {
          logo.state = 'floating'
          logo.speed *= 0.4
          splash(logo.x, logo.w * 0.52, 420 + logo.w * 0.9)
        }
      } else if (logo.state === 'floating') {
        logo.speed += (-logo.offset * 38 - logo.speed * 6) * STEP
        logo.offset += logo.speed * STEP
      }
    }

    function wave(shift, scale, fill) {
      ctx.beginPath()
      ctx.moveTo(0, H)
      for (let x = 0; x <= W + GAP; x += GAP) ctx.lineTo(x, level + shift + (surface(x + shift * 9) - level) * scale)
      ctx.lineTo(W + GAP, H)
      ctx.fillStyle = fill
      ctx.fill()
    }

    // A crown of water: one shape with round valleys and fingers that lean outwards and let go of a drop.
    function drawCrowns(front) {
      for (const c of crowns) {
        if (c.front !== front) continue
        const spread = c.half * (1 + c.t * 0.25)
        const width = (spread * 2) / c.fingers.length
        const tips = c.fingers.map((f) => {
          const t = Math.max(0, c.t - f.late)
          const tall = Math.max(0, f.tall * (c.up * t - (GRAVITY * t * t) / 2))
          return { x: c.x + f.side * spread, tall, lean: f.side * tall * 0.5, r: Math.min(width * 0.13, 2 + tall * 0.05) }
        })
        let x = c.x - spread - width
        let y = level + 14
        ctx.beginPath()
        ctx.moveTo(x, H)
        ctx.lineTo(x, y)
        tips.forEach((tip, i) => {
          const next = tips[i + 1]
          const tipX = tip.x + tip.lean
          const tipY = level + 14 - tip.tall
          const neckX = tip.x + tip.lean * 0.35
          const neckY = level + 14 - tip.tall * 0.45
          ctx.bezierCurveTo(x + (tip.x - x) * 0.75, y, neckX - tip.r * 1.3, neckY, tipX - tip.r, tipY)
          ctx.bezierCurveTo(tipX - tip.r + tip.lean * 0.05, tipY - tip.r * 1.5, tipX + tip.r + tip.lean * 0.05, tipY - tip.r * 1.5, tipX + tip.r, tipY)
          x = next ? (tip.x + next.x) / 2 + (tip.lean + next.lean) * 0.12 : c.x + spread + width
          y = next ? level + 14 - Math.min(tip.tall, next.tall) * 0.3 : level + 14
          ctx.bezierCurveTo(neckX + tip.r * 1.3, neckY, x - (x - tip.x) * 0.75, y, x, y)
        })
        ctx.lineTo(x, H)
        ctx.closePath()
        for (const tip of tips) {
          const away = 1 + c.t * 0.35 // the drop leaves the tip
          const r = tip.r * 1.25
          const dropX = tip.x + tip.lean * away
          const dropY = level + 14 - tip.tall * away
          ctx.moveTo(dropX + r, dropY)
          ctx.arc(dropX, dropY, r, 0, 7)
        }
        ctx.fillStyle = c.color
        ctx.fill()
      }
    }

    function drawLogo() {
      if (logo.state === 'waiting' || !image.complete || !image.naturalWidth) return
      const floating = logo.state === 'floating'
      ctx.save()
      ctx.translate(logo.x, logo.top + logo.h + logo.offset + (floating ? (surface(logo.x) - level) * 0.5 : 0))
      if (floating) ctx.rotate(((surface(logo.x + 60) - surface(logo.x - 60)) / 120) * 0.25)
      ctx.drawImage(image, -logo.w / 2, -logo.h, logo.w, logo.h)
      ctx.restore()
    }

    function draw() {
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, W, H)
      wave(-20, 1.3, '#00a9d4')
      drawCrowns(false)
      drawLogo()
      drawCrowns(true)
      wave(0, 1, sea)
      // The part of the wordmark under water shows through a little (clipped to the wave just drawn).
      ctx.save()
      ctx.clip()
      ctx.globalAlpha = 0.16
      drawLogo()
      ctx.restore()
      for (const d of drops) {
        ctx.beginPath()
        ctx.ellipse(d.x, d.y, d.r * (1 + Math.hypot(d.vx, d.vy) / 1100), d.r, Math.atan2(d.vy, d.vx), 0, 7) // longer when faster
        ctx.fillStyle = d.white ? '#fff' : '#00a9d4'
        ctx.fill()
      }
    }

    function tick(now) {
      let left = Math.min((now - last) / 1000, 0.05)
      if (left >= STEP * 0.9) {
        last = now
        for (; left >= STEP * 0.5; left -= STEP) step()
        draw()
      }
      frame = requestAnimationFrame(tick)
    }

    const onPress = (e) => {
      const box = canvas.getBoundingClientRect()
      if (e.clientY - box.top > level - 20) splash(e.clientX - box.left, 46, 420)
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    if (still) image.onload = draw
    else {
      canvas.addEventListener('pointerdown', onPress)
      frame = requestAnimationFrame(tick)
    }
    image.src = wordmark
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener('pointerdown', onPress)
      image.onload = null
    }
  }, [])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
