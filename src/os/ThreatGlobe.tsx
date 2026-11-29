import { useEffect, useRef } from 'react'

// A rotating point-cloud globe with attack arcs, drawn on a 2D canvas with a simple
// perspective projection (no 3D library, so the landing page stays light).

type V3 = [number, number, number]

const DOTS = 1100
const ARC_EVERY_MS = 420
const ARC_LIFE_MS = 2600
const TILT = -0.38

// rough land mask: lat/lon boxes, enough to make continents readable as dots
const LAND: [number, number, number, number][] = [
  // [latMin, latMax, lonMin, lonMax]
  [15, 70, -165, -55], [8, 30, -115, -78], [-55, 12, -82, -35], [36, 70, -10, 40], [5, 37, -18, 51],
  [-35, 5, 8, 50], [10, 75, 40, 180], [-10, 25, 92, 140], [-44, -11, 113, 154], [60, 83, -60, -20], [50, 60, -10, 2],
]

function onLand(lat: number, lon: number) {
  return LAND.some(([a, b, c, d]) => lat >= a && lat <= b && lon >= c && lon <= d)
}

function fromLatLon(lat: number, lon: number): V3 {
  const p = (lat * Math.PI) / 180
  const l = (lon * Math.PI) / 180
  return [Math.cos(p) * Math.sin(l), Math.sin(p), Math.cos(p) * Math.cos(l)]
}

// fictional sensors / targets (Orbitae offices and data centres, plus attacker sources)
const NODES: V3[] = [
  [52.5, 13.4], [-23.5, -46.6], [40.7, -74], [51.5, -0.1], [35.7, 139.7], [1.3, 103.8], [-33.9, 151.2],
  [55.8, 37.6], [19.4, -99.1], [28.6, 77.2], [37.6, -122.4], [-26.2, 28], [31.2, 121.5], [59.3, 18.1],
].map(([a, b]) => fromLatLon(a, b))

function slerp(a: V3, b: V3, t: number): V3 {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))
  const om = Math.acos(dot)
  if (om < 1e-4) return a
  const s = Math.sin(om)
  const k1 = Math.sin((1 - t) * om) / s
  const k2 = Math.sin(t * om) / s
  return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2]
}

interface Arc { a: V3; b: V3; born: number; hue: 'red' | 'amber' | 'cyan' }

export function ThreatGlobe({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // fibonacci sphere, keep land points and a sparse sprinkling of ocean points
    const pts: { v: V3; land: boolean }[] = []
    for (let i = 0; i < DOTS * 3; i++) {
      const y = 1 - (i / (DOTS * 3 - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const th = i * 2.399963229728653
      const v: V3 = [Math.cos(th) * r, y, Math.sin(th) * r]
      const lat = (Math.asin(y) * 180) / Math.PI
      const lon = (Math.atan2(v[0], v[2]) * 180) / Math.PI
      const land = onLand(lat, lon)
      if (land || i % 9 === 0) pts.push({ v, land })
    }

    let w = 0
    let h = 0
    let dpr = 1
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
    }
    resize()

    const arcs: Arc[] = []
    let lastArc = 0
    let raf = 0
    const t0 = performance.now()

    const project = (v: V3, rot: number) => {
      // rotate around Y, then tilt around X
      const cy = Math.cos(rot)
      const sy = Math.sin(rot)
      const x1 = v[0] * cy + v[2] * sy
      const z1 = -v[0] * sy + v[2] * cy
      const ct = Math.cos(TILT)
      const st = Math.sin(TILT)
      const y2 = v[1] * ct - z1 * st
      const z2 = v[1] * st + z1 * ct
      const R = Math.min(w, h) * 0.4
      const cam = 3.2
      const k = cam / (cam - z2)
      return { x: w / 2 + x1 * R * k, y: h / 2 - y2 * R * k, z: z2, k }
    }

    const frame = (now: number) => {
      const t = now - t0
      const rot = still ? 0.6 : t * 0.00012
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      const R = Math.min(w, h) * 0.4

      // atmosphere
      const g = ctx.createRadialGradient(w / 2, h / 2, R * 0.75, w / 2, h / 2, R * 1.35)
      g.addColorStop(0, 'rgba(34,211,238,0.10)')
      g.addColorStop(1, 'rgba(34,211,238,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(w / 2, h / 2, R * 1.35, 0, Math.PI * 2)
      ctx.fill()

      // orbit rings
      ctx.lineWidth = 1
      for (let i = 0; i < 2; i++) {
        ctx.strokeStyle = i ? 'rgba(61,255,170,0.18)' : 'rgba(34,211,238,0.22)'
        ctx.beginPath()
        ctx.ellipse(w / 2, h / 2, R * (1.22 + i * 0.16), R * (0.3 + i * 0.06), -0.35 + i * 0.6, 0, Math.PI * 2)
        ctx.stroke()
      }

      // dots
      for (const p of pts) {
        const q = project(p.v, rot)
        const front = (q.z + 1) / 2
        const a = p.land ? 0.15 + front * 0.85 : 0.06 + front * 0.22
        ctx.fillStyle = p.land ? `rgba(61,255,170,${a.toFixed(3)})` : `rgba(34,211,238,${a.toFixed(3)})`
        const s = (p.land ? 1.5 : 1.1) * q.k
        ctx.fillRect(q.x - s / 2, q.y - s / 2, s, s)
      }

      // nodes
      for (const n of NODES) {
        const q = project(n, rot)
        if (q.z < -0.15) continue
        ctx.fillStyle = 'rgba(226,253,255,0.9)'
        ctx.beginPath()
        ctx.arc(q.x, q.y, 2.2 * q.k, 0, Math.PI * 2)
        ctx.fill()
      }

      // spawn arcs
      if (!still && t - lastArc > ARC_EVERY_MS && arcs.length < 12) {
        lastArc = t
        const a = NODES[Math.floor(Math.random() * NODES.length)]
        let b = a
        while (b === a) b = NODES[Math.floor(Math.random() * NODES.length)]
        const r = Math.random()
        arcs.push({ a, b, born: t, hue: r < 0.55 ? 'red' : r < 0.8 ? 'amber' : 'cyan' })
      }
      if (still && arcs.length === 0) {
        for (let i = 0; i < 5; i++) arcs.push({ a: NODES[i], b: NODES[(i * 5 + 3) % NODES.length], born: -ARC_LIFE_MS * 0.55, hue: i % 2 ? 'amber' : 'red' })
      }

      // draw arcs
      for (let i = arcs.length - 1; i >= 0; i--) {
        const arc = arcs[i]
        const life = (t - arc.born) / ARC_LIFE_MS
        if (!still && life > 1) { arcs.splice(i, 1); continue }
        const head = Math.min(1, life * 1.6)
        const tail = Math.max(0, life * 1.6 - 0.6)
        const col = arc.hue === 'red' ? '255,59,92' : arc.hue === 'amber' ? '255,183,77' : '34,211,238'
        const steps = 36
        ctx.lineWidth = 1.8
        ctx.lineCap = 'round'
        ctx.shadowColor = `rgba(${col},0.9)`
        ctx.shadowBlur = 8
        let prev: ReturnType<typeof project> | null = null
        for (let s = 0; s <= steps; s++) {
          const u = tail + ((head - tail) * s) / steps
          const v = slerp(arc.a, arc.b, u)
          const lift = 1 + Math.sin(u * Math.PI) * 0.35
          const q = project([v[0] * lift, v[1] * lift, v[2] * lift], rot)
          if (prev && q.z > -0.35 && prev.z > -0.35) {
            ctx.strokeStyle = `rgba(${col},${(0.15 + (s / steps) * 0.85).toFixed(3)})`
            ctx.beginPath()
            ctx.moveTo(prev.x, prev.y)
            ctx.lineTo(q.x, q.y)
            ctx.stroke()
          }
          prev = q
        }
        ctx.shadowBlur = 0
        // impact pulse
        if (head >= 1) {
          const q = project(arc.b, rot)
          if (q.z > -0.15) {
            const p = Math.min(1, (life - 0.62) / 0.38)
            ctx.strokeStyle = `rgba(${col},${(1 - p).toFixed(3)})`
            ctx.lineWidth = 1.4
            ctx.beginPath()
            ctx.arc(q.x, q.y, 3 + p * 16, 0, Math.PI * 2)
            ctx.stroke()
          }
        }
      }

      if (!still && !document.hidden) raf = requestAnimationFrame(frame)
    }

    const onVis = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden && !still) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    document.addEventListener('visibilitychange', onVis)
    const ro = new ResizeObserver(() => { resize(); if (still) frame(performance.now()) })
    ro.observe(canvas)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  return <canvas ref={ref} className={`threat-globe ${className}`} aria-hidden />
}
