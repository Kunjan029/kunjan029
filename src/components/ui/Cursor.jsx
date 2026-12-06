import { useEffect, useRef } from 'react'
import './Cursor.css'

// Dot + trailing ring. The system arrow stays visible; the ring grows over anything clickable.
const HOVER = '[data-cursor-label], a[href], button, [role="button"], summary, label[for], input, textarea, select, .char, [data-cursor]'
const supportsPopover = typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype
const EASE = 0.18 // how quickly the ring catches up with the dot each frame

// Is the surface under the cursor light? (lime, peach, off-white...) Then the cursor flips to black so it stays visible.
const toneCache = new WeakMap()
function isLight(el) {
  for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
    if (toneCache.has(n)) return toneCache.get(n)
    const m = getComputedStyle(n).backgroundColor.match(/rgba?\(([^)]+)\)/)
    if (!m) continue
    const [r, g, b, a = 1] = m[1].split(/[\s,/]+/).filter(Boolean).map(Number)
    if (a < 0.6) continue
    const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
    const light = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b) > 0.4
    toneCache.set(n, light)
    return light
  }
  return false // page background is dark
}

// Desktop with a fine pointer and motion allowed only. Touch screens never see it.
export default function Cursor() {
  const layerRef = useRef(null)
  const ringRef = useRef(null)
  const dotRef = useRef(null)

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let teardown = null

    const setup = () => {
      const layer = layerRef.current
      const ring = ringRef.current
      const dot = dotRef.current

      // Cursor lives in the top layer so it stays visible above the project modal (a native <dialog>)
      const promote = () => {
        if (!supportsPopover) return
        try { layer.hidePopover() } catch { /* not open yet */ }
        try { layer.showPopover() } catch { /* unsupported */ }
      }
      promote()

      let tx = window.innerWidth / 2
      let ty = window.innerHeight / 2
      let rx = tx
      let ry = ty
      let raf = 0
      let lastRaw = null
      let lastHover = null

      const tick = () => {
        rx += (tx - rx) * EASE
        ry += (ty - ry) * EASE
        ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)

      const setTarget = (el) => {
        if (el !== lastRaw) {
          lastRaw = el
          layer.dataset.tone = el && isLight(el) ? 'light' : 'dark'
        }
        const h = el?.closest?.(HOVER) ?? null
        if (h === lastHover) return
        lastHover = h
        layer.classList.toggle('is-hover', !!h && !h.matches(':disabled, [aria-disabled="true"]'))
      }

      const onMove = (e) => {
        if (e.pointerType === 'touch') return
        tx = e.clientX
        ty = e.clientY
        dot.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -50%)`
        if (!layer.classList.contains('is-visible')) {
          rx = tx; ry = ty // first appearance: start the ring on the pointer, not mid-screen
          layer.classList.add('is-visible')
        }
        setTarget(e.target)
      }
      const onLeave = () => layer.classList.remove('is-visible')

      // The element under a still pointer changes while scrolling
      let sraf = 0
      const onScroll = () => {
        if (sraf || !layer.classList.contains('is-visible')) return
        sraf = requestAnimationFrame(() => { sraf = 0; setTarget(document.elementFromPoint(tx, ty)) })
      }

      // A dialog opened after the cursor was mounted would sit above it: bring the cursor back on top
      const obs = new MutationObserver((list) => {
        if (list.some((m) => m.target.matches?.('dialog[open]'))) promote()
      })
      obs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] })

      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('scroll', onScroll, { passive: true })
      document.documentElement.addEventListener('pointerleave', onLeave)

      return () => {
        obs.disconnect()
        cancelAnimationFrame(raf)
        cancelAnimationFrame(sraf)
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('scroll', onScroll)
        document.documentElement.removeEventListener('pointerleave', onLeave)
        layer.classList.remove('is-visible', 'is-hover')
        layer.dataset.tone = 'dark'
        if (supportsPopover) { try { layer.hidePopover() } catch { /* already closed */ } }
      }
    }

    const apply = () => {
      teardown?.()
      teardown = mq.matches ? setup() : null
    }
    apply()
    mq.addEventListener('change', apply)
    return () => { mq.removeEventListener('change', apply); teardown?.() }
  }, [])

  return (
    <div ref={layerRef} className="cursor-layer" popover="manual" aria-hidden="true" data-tone="dark">
      <span ref={ringRef} className="cursor__ring" />
      <span ref={dotRef} className="cursor__dot" />
    </div>
  )
}
