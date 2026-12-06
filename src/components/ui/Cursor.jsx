import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import './Cursor.css'

// Blend cursor: a circle that inverts whatever it passes over (mix-blend-mode: difference).
//   default   -> small inverting dot that trails the pointer and stretches with speed
//   headings  -> grows into a big lens that inverts the type underneath
//   [data-cursor-label] (work cards) -> solid lime disc with the label ("VIEW")
//   other clickables -> shrinks to a point + Figma-style selection frame with W × H
// Text fields and open dialogs get the normal system cursor back.
const LABELLED = '[data-cursor-label]'
const CLICKABLE = 'a[href], button, [role="button"], summary, label[for], select, [data-cursor]'
const LENS = 'h1, h2, [data-cursor-lens]'
const TEXT_FIELD = 'input:not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=button]), textarea, [contenteditable="true"]'
const supportsPopover = typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype
const PAD = 6
const BASE = 120 // px: the blend circle's real size; it is scaled down for each mode
const SCALE = { dot: 14 / BASE, lens: 1, point: 6 / BASE, label: 0, text: 0 }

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
  return false
}

export default function Cursor() {
  const blendRef = useRef(null)
  const layerRef = useRef(null)
  const discRef = useRef(null)
  const labelRef = useRef(null)
  const boxRef = useRef(null)
  const sizeRef = useRef(null)

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let teardown = null

    const setup = () => {
      const root = document.documentElement
      const blend = blendRef.current
      const layer = layerRef.current
      const disc = discRef.current
      const labelEl = labelRef.current
      const box = boxRef.current
      const size = sizeRef.current

      // Labels and frames live in the top layer so they also show above the project modal
      const promote = () => {
        if (!supportsPopover) return
        try { layer.hidePopover() } catch { /* not open yet */ }
        try { layer.showPopover() } catch { /* unsupported */ }
      }
      promote()

      let mx = -200, my = -200 // pointer
      let x = mx, y = my // trailing position
      let s = SCALE.dot // current scale
      let mode = 'dot'
      let visible = false
      let pressed = false
      let dialogOpen = false
      let frameEl = null
      let raf = 0

      const setMode = (m) => {
        mode = m
        layer.dataset.mode = m
        blend.dataset.mode = m
      }

      const frame = (t) => {
        if (t === frameEl) return
        frameEl = t
        if (!t) { layer.classList.remove('is-framing'); return }
        layer.dataset.boxTone = t.parentElement && isLight(t.parentElement) ? 'light' : 'dark'
        const fresh = !layer.classList.contains('is-framing')
        if (fresh) box.classList.add('no-anim')
        placeFrame()
        if (fresh) { void box.offsetWidth; box.classList.remove('no-anim') }
        layer.classList.add('is-framing')
      }
      const placeFrame = () => {
        if (!frameEl || !frameEl.isConnected) return
        const r = frameEl.getBoundingClientRect()
        box.style.transform = `translate3d(${r.left - PAD}px, ${r.top - PAD}px, 0)`
        box.style.width = `${r.width + PAD * 2}px`
        box.style.height = `${r.height + PAD * 2}px`
        size.textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`
      }

      const read = (el) => {
        if (!el || dialogOpen) { frame(null); return 'text' }
        if (el.closest(TEXT_FIELD)) { frame(null); return 'text' }
        const lab = el.closest(LABELLED)
        if (lab) {
          frame(null)
          labelEl.textContent = lab.getAttribute('data-cursor-label')
          return 'label'
        }
        const c = el.closest(CLICKABLE)
        if (c && !c.matches(':disabled, [aria-disabled="true"]')) {
          const r = c.getBoundingClientRect()
          // Very large clickable surfaces would just frame the screen: treat them as a lens instead
          if (r.width > window.innerWidth * 0.9 && r.height > window.innerHeight * 0.6) { frame(null); return 'lens' }
          frame(c)
          return 'point'
        }
        frame(null)
        if (el.closest(LENS)) return 'lens'
        return 'dot'
      }

      const syncSystemCursor = () => {
        root.classList.toggle('cc', visible && !dialogOpen && mode !== 'text')
      }

      const tick = () => {
        // Trail: the big lens floats a little more, the dot stays snappy
        const k = mode === 'lens' ? 0.14 : 0.24
        const dx = mx - x
        const dy = my - y
        x += dx * k
        y += dy * k
        const target = (pressed ? 0.8 : 1) * SCALE[mode]
        s += (target - s) * 0.16

        // Speed stretch: gently elongate along the direction of travel
        const v = Math.min(Math.hypot(dx, dy) / 60, 1)
        const angle = Math.atan2(dy, dx) * 180 / Math.PI
        const sx = s * (1 + v * 0.35)
        const sy = s * (1 - v * 0.2)
        blend.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${angle}deg) scale(${sx}, ${sy})`
        disc.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
        if (frameEl) placeFrame()
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)

      const onMove = (e) => {
        if (e.pointerType === 'touch') return
        mx = e.clientX
        my = e.clientY
        if (!visible) {
          visible = true
          x = mx; y = my
          blend.classList.add('is-visible')
          layer.classList.add('is-visible')
        }
        const m = read(e.target)
        if (m !== mode) setMode(m)
        syncSystemCursor()
      }
      const onLeave = () => {
        visible = false
        blend.classList.remove('is-visible')
        layer.classList.remove('is-visible')
        frame(null)
        syncSystemCursor()
      }
      const onDown = (e) => { if (e.pointerType !== 'touch') { pressed = true; layer.classList.add('is-down') } }
      const onUp = () => { pressed = false; layer.classList.remove('is-down') }

      let sraf = 0
      const onScroll = () => {
        if (sraf || !visible) return
        sraf = requestAnimationFrame(() => {
          sraf = 0
          const m = read(document.elementFromPoint(mx, my))
          if (m !== mode) setMode(m)
          syncSystemCursor()
        })
      }

      // Keyboard users: step aside until the mouse moves again
      const onKey = (e) => { if (e.key === 'Tab') onLeave() }

      // Inside the project modal the blend circle would sit underneath it: use the system cursor there
      const checkDialogs = () => {
        dialogOpen = !!document.querySelector('dialog[open]')
        blend.classList.toggle('is-muted', dialogOpen)
        syncSystemCursor()
      }
      const obs = new MutationObserver((list) => {
        if (list.some((m) => m.target.matches?.('dialog'))) { promote(); checkDialogs() }
      })
      obs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] })
      checkDialogs()

      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('pointerdown', onDown, { passive: true })
      window.addEventListener('pointerup', onUp, { passive: true })
      window.addEventListener('pointercancel', onUp, { passive: true })
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('keydown', onKey)
      root.addEventListener('pointerleave', onLeave)

      return () => {
        obs.disconnect()
        cancelAnimationFrame(raf)
        cancelAnimationFrame(sraf)
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerdown', onDown)
        window.removeEventListener('pointerup', onUp)
        window.removeEventListener('pointercancel', onUp)
        window.removeEventListener('scroll', onScroll)
        window.removeEventListener('keydown', onKey)
        root.removeEventListener('pointerleave', onLeave)
        root.classList.remove('cc')
        blend.classList.remove('is-visible', 'is-muted')
        layer.classList.remove('is-visible', 'is-framing', 'is-down')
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

  return createPortal(
    <>
      {/* Sits directly in <body> so the difference blend reaches the page underneath */}
      <span ref={blendRef} className="cursor-blend" aria-hidden="true" data-mode="dot" />
      <div ref={layerRef} className="cursor-layer" popover="manual" aria-hidden="true" data-mode="dot" data-box-tone="dark">
        <span ref={discRef} className="cursor-disc"><span ref={labelRef} className="cursor-disc__label" /></span>
        <div ref={boxRef} className="sel">
          <i className="sel__h sel__h--tl" />
          <i className="sel__h sel__h--tr" />
          <i className="sel__h sel__h--bl" />
          <i className="sel__h sel__h--br" />
          <span ref={sizeRef} className="sel__size" />
        </div>
      </div>
    </>,
    document.body,
  )
}
