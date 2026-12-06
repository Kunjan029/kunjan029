import { useEffect, useRef } from 'react'
import './Cursor.css'

// Design-tool cursor: a pen-tool pointer with live X/Y coordinates, and a Figma-style
// selection box (corner handles + W × H tag) that snaps around whatever is clickable.
const TARGETS = '[data-cursor-label], a[href], button, [role="button"], summary, label[for], select, [data-cursor]'
const TEXT_FIELD = 'input:not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=button]), textarea'
const supportsPopover = typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype
const PAD = 6 // breathing room between the element and its selection box

// Is the surface light? (lime, peach, off-white...) Then the overlays flip to near-black so they stay visible.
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

// Desktop with a fine pointer and motion allowed only. Touch screens keep the normal behaviour.
export default function Cursor() {
  const layerRef = useRef(null)
  const coordsRef = useRef(null)
  const boxRef = useRef(null)
  const sizeRef = useRef(null)

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let teardown = null

    const setup = () => {
      const root = document.documentElement
      const layer = layerRef.current
      const coords = coordsRef.current
      const box = boxRef.current
      const size = sizeRef.current

      // Lives in the top layer so it stays visible above the project modal (a native <dialog>)
      const promote = () => {
        if (!supportsPopover) return
        try { layer.hidePopover() } catch { /* not open yet */ }
        try { layer.showPopover() } catch { /* unsupported */ }
      }
      promote()
      root.classList.add('dc')

      let px = 0
      let py = 0
      let target = null
      let raf = 0

      // Keep the box glued to the target while the page scrolls or the element grows, shrinks or animates
      // (e.g. a stat card that reveals an extra line on hover): re-measured every frame while selected
      const place = () => {
        raf = 0
        if (!target || !target.isConnected) { select(null); return }
        const r = target.getBoundingClientRect()
        box.style.transform = `translate3d(${r.left - PAD}px, ${r.top - PAD}px, 0)`
        box.style.width = `${r.width + PAD * 2}px`
        box.style.height = `${r.height + PAD * 2}px`
        size.textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`
        raf = requestAnimationFrame(place)
      }
      const schedule = () => { if (!raf && target) raf = requestAnimationFrame(place) }

      const select = (t) => {
        if (t === target) return
        target = t
        if (!t) {
          cancelAnimationFrame(raf)
          raf = 0
          layer.classList.remove('is-selecting')
          root.classList.remove('dc-select')
          return
        }
        // Huge surfaces (full sections) would just frame the screen: skip them
        const r = t.getBoundingClientRect()
        if (r.width > window.innerWidth * 0.9 && r.height > window.innerHeight * 0.6) { target = null; return }
        // The box sits just outside the element, so its colour follows the surface around it
        layer.dataset.boxTone = t.parentElement && isLight(t.parentElement) ? 'light' : 'dark'
        const fresh = !layer.classList.contains('is-selecting')
        if (fresh) box.classList.add('no-anim') // first box appears in place instead of flying in from the last one
        cancelAnimationFrame(raf)
        place()
        if (fresh) { void box.offsetWidth; box.classList.remove('no-anim') }
        layer.classList.add('is-selecting')
        root.classList.add('dc-select')
      }

      const onMove = (e) => {
        if (e.pointerType === 'touch') return
        px = e.clientX
        py = e.clientY
        coords.style.transform = `translate3d(${px + 18}px, ${py + 20}px, 0)`
        coords.textContent = `X ${Math.round(px + window.scrollX)}  Y ${Math.round(py + window.scrollY)}`
        layer.classList.add('is-visible')
        layer.dataset.tone = isLight(e.target) ? 'light' : 'dark'
        const t = e.target.closest?.(TARGETS) ?? null
        select(t && !t.matches(':disabled, [aria-disabled="true"], ' + TEXT_FIELD) ? t : null)
      }
      const onLeave = () => { layer.classList.remove('is-visible'); select(null) }

      const onScroll = () => {
        if (!layer.classList.contains('is-visible')) return
        coords.textContent = `X ${Math.round(px + window.scrollX)}  Y ${Math.round(py + window.scrollY)}`
        // The element under a still pointer changes while scrolling
        const under = document.elementFromPoint(px, py)
        const t = under?.closest?.(TARGETS) ?? null
        select(t)
        schedule()
      }

      // Click: the selection box gives a quick "pressed" pulse
      const onDown = (e) => { if (e.pointerType !== 'touch') layer.classList.add('is-down') }
      const onUp = () => layer.classList.remove('is-down')

      // Keyboard users: hide the overlays until the mouse moves again
      const onKey = (e) => { if (e.key === 'Tab') { layer.classList.remove('is-visible'); select(null) } }

      const obs = new MutationObserver((list) => {
        if (list.some((m) => m.target.matches?.('dialog[open]'))) promote()
      })
      obs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] })

      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('pointerdown', onDown, { passive: true })
      window.addEventListener('pointerup', onUp, { passive: true })
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', schedule, { passive: true })
      window.addEventListener('keydown', onKey)
      root.addEventListener('pointerleave', onLeave)

      return () => {
        obs.disconnect()
        cancelAnimationFrame(raf)
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerdown', onDown)
        window.removeEventListener('pointerup', onUp)
        window.removeEventListener('scroll', onScroll)
        window.removeEventListener('resize', schedule)
        window.removeEventListener('keydown', onKey)
        root.removeEventListener('pointerleave', onLeave)
        root.classList.remove('dc', 'dc-select')
        layer.classList.remove('is-visible', 'is-selecting', 'is-down')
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
    <div ref={layerRef} className="cursor-layer" popover="manual" aria-hidden="true" data-tone="dark" data-box-tone="dark">
      <div ref={boxRef} className="sel">
        <i className="sel__h sel__h--tl" />
        <i className="sel__h sel__h--tr" />
        <i className="sel__h sel__h--bl" />
        <i className="sel__h sel__h--br" />
        <span ref={sizeRef} className="sel__size" />
      </div>
      <span ref={coordsRef} className="coords" />
    </div>
  )
}
