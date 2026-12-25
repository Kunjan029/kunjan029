import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { CATEGORIES } from '../../data/projects.js'
import './Orbit.css'

// A ring of real work that turns slowly in 3D. Drag (or swipe) to spin it, hover to slow it down, click a piece to open it.
export default function Orbit({ items, onOpen }) {
  const rootRef = useRef(null)
  const worldRef = useRef(null)
  const n = items.length

  useEffect(() => {
    const root = rootRef.current
    const world = worldRef.current
    if (!root || !world || n === 0) return undefined
    const cards = [...world.children]
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let angle = 0
    let vel = 0
    let dragging = false
    let hovering = false
    let lastX = 0
    let moved = 0
    let radius = 420
    let tiltTarget = -7
    let tilt = -7
    let visible = true

    const layout = () => {
      const w = root.clientWidth
      const cardRem = w < 640 ? 6.4 : w < 1000 ? 8 : 9.5
      radius = Math.max(Math.min(w * 0.44, 560), (n * cardRem * 16 * 1.12) / (2 * Math.PI))
      root.style.setProperty('--card', `${cardRem}rem`)
      cards.forEach((c, i) => c.style.setProperty('--ry', `${(360 / n) * i}deg`))
      world.style.setProperty('--R', `${radius}px`)
    }
    layout()
    const ro = new ResizeObserver(layout)
    ro.observe(root)

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { rootMargin: '100px' })
    io.observe(root)

    const apply = () => {
      world.style.transform = `translateZ(${-radius}px) rotateX(${tilt}deg) rotateY(${angle}deg)`
      cards.forEach((c, i) => {
        const a = (((360 / n) * i + angle) * Math.PI) / 180
        const front = (Math.cos(a) + 1) / 2 // 1 = facing the viewer, 0 = on the far side
        c.style.filter = `brightness(${(0.32 + front * 0.68).toFixed(2)})`
        c.style.pointerEvents = front > 0.35 ? 'auto' : 'none'
        c.style.zIndex = String(Math.round(front * 100))
        c.firstChild.tabIndex = front > 0.35 ? 0 : -1
      })
    }
    apply()

    const tick = (_, dt) => {
      if (!visible) return
      const d = Math.min(dt, 50) / 1000
      if (!dragging) {
        const auto = reduce ? 0 : hovering ? 5 : 16
        vel += (auto - vel) * Math.min(1, d * 2.2) // eases back to the slow turn after a flick
        angle += vel * d
      }
      tilt += (tiltTarget - tilt) * Math.min(1, d * 4)
      apply()
    }
    gsap.ticker.add(tick)

    let captured = false
    const down = (e) => { dragging = true; moved = 0; captured = false; lastX = e.clientX }
    const move = (e) => {
      const r = root.getBoundingClientRect()
      tiltTarget = -7 + ((e.clientY - r.top) / r.height - 0.5) * -10
      if (!dragging) return
      const dx = e.clientX - lastX
      lastX = e.clientX
      moved += Math.abs(dx)
      // capture only once it is a real drag, so a plain click still reaches the card
      if (moved > 6 && !captured) { captured = true; root.setPointerCapture?.(e.pointerId) }
      angle += dx * 0.22
      vel = dx * 0.22 * 60 // keeps spinning with the flick, then eases back
    }
    const up = (e) => { dragging = false; if (captured) root.releasePointerCapture?.(e.pointerId) }
    const click = (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation() } }
    const enter = () => { hovering = true }
    const leave = () => { hovering = false; tiltTarget = -7 }
    root.addEventListener('pointerdown', down)
    root.addEventListener('pointermove', move)
    root.addEventListener('pointerup', up)
    root.addEventListener('pointercancel', up)
    root.addEventListener('click', click, true)
    root.addEventListener('pointerenter', enter)
    root.addEventListener('pointerleave', leave)
    return () => {
      gsap.ticker.remove(tick)
      ro.disconnect()
      io.disconnect()
      root.removeEventListener('pointerdown', down)
      root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerup', up)
      root.removeEventListener('pointercancel', up)
      root.removeEventListener('click', click, true)
      root.removeEventListener('pointerenter', enter)
      root.removeEventListener('pointerleave', leave)
    }
  }, [n])

  if (n === 0) return null
  return (
    <div className="orbit" ref={rootRef} role="group" aria-label="Selected work. Drag to spin, click to open a project.">
      <div className="orbit__world" ref={worldRef}>
        {items.map((p, i) => (
          <div key={p.id} className="orbit__card" style={{ '--bob': `${3 + (i % 3)}s`, '--del': `${-i * 1.3}s` }}>
            <a href="#work" onClick={(e) => { e.preventDefault(); onOpen(p) }} aria-label={`Open ${p.title}, ${CATEGORIES.find((c) => c.id === p.category)?.label || 'project'}`} data-cursor data-cursor-label="OPEN" draggable={false}>
              <img src={p.cover.src} alt="" loading={i < 5 ? 'eager' : 'lazy'} decoding="async" draggable={false} />
              <span className="orbit__name"><em>{CATEGORIES.find((c) => c.id === p.category)?.label}</em>{p.title}</span>
            </a>
          </div>
        ))}
      </div>
    </div>
  )
}
