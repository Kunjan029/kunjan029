import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import './Cursor.css'

// Paint-brush cursor: a lime dot that leaves a fading brush stroke behind it.
// The stroke is thick when the mouse moves slowly and thins out at speed, like a real brush.
//   clickables -> the dot opens into a small ring
//   [data-cursor-label] (work cards) -> lime disc with the label ("VIEW")
// Text fields and the project modal get the normal system cursor back.
const LABELLED = '[data-cursor-label]'
const CLICKABLE = 'a[href], button, [role="button"], summary, label[for], select, [data-cursor]'
const TEXT_FIELD = 'input:not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=button]), textarea, [contenteditable="true"]'
const supportsPopover = typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype
const LIFE = 1200 // ms the canvas keeps fading after the last stroke
const ACCENT = '198, 255, 77'

export default function Cursor() {
  const canvasRef = useRef(null)
  const layerRef = useRef(null)
  const dotRef = useRef(null)
  const discRef = useRef(null)
  const labelRef = useRef(null)

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let teardown = null

    const setup = () => {
      const root = document.documentElement
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      const layer = layerRef.current
      const dot = dotRef.current
      const disc = discRef.current
      const labelEl = labelRef.current

      // Dot and label live in the top layer so they also show above the project modal
      const promote = () => {
        if (!supportsPopover) return
        try { layer.hidePopover() } catch { /* not open yet */ }
        try { layer.showPopover() } catch { /* unsupported */ }
      }
      promote()

      let last = null // previous brush point
      let lastPaint = 0
      let dpr = 1
      const resize = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2)
        canvas.width = Math.round(window.innerWidth * dpr)
        canvas.height = Math.round(window.innerHeight * dpr)
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        last = null
      }
      resize()

      let mx = -200, my = -200
      let dx = mx, dy = my // disc trails slightly behind
      let visible = false
      let mode = ''
      let dialogOpen = false
      let raf = 0

      // Each new segment is painted solid; the whole canvas then fades a little every frame.
      // Painting solid (not semi-transparent) keeps the stroke smooth where segments overlap.
      const paint = (x, y) => {
        const now = performance.now()
        if (last && now - last.t < 120) {
          const speed = Math.hypot(x - last.x, y - last.y)
          ctx.strokeStyle = `rgb(${ACCENT})`
          ctx.lineWidth = Math.max(2.5, 14 - speed * 0.35)
          ctx.lineCap = 'round'
          ctx.lineJoin = 'round'
          ctx.beginPath()
          ctx.moveTo(last.x, last.y)
          ctx.lineTo(x, y)
          ctx.stroke()
          lastPaint = now
        }
        last = { x, y, t: now }
      }

      const draw = () => {
        raf = 0
        const now = performance.now()
        if (now - lastPaint < LIFE) {
          ctx.globalCompositeOperation = 'destination-out'
          ctx.fillStyle = 'rgba(0, 0, 0, 0.08)'
          ctx.fillRect(0, 0, window.innerWidth, window.innerHeight)
          ctx.globalCompositeOperation = 'source-over'
        } else if (lastPaint) {
          ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
          lastPaint = 0
        }
        dx += (mx - dx) * 0.25
        dy += (my - dy) * 0.25
        disc.style.transform = `translate3d(${dx}px, ${dy}px, 0)`
        // Keep animating only while there is paint on screen or the disc is still catching up
        if (lastPaint || Math.hypot(mx - dx, my - dy) > 0.5) raf = requestAnimationFrame(draw)
      }
      const kick = () => { if (!raf) raf = requestAnimationFrame(draw) }

      const setMode = (m) => {
        if (m === mode) return
        mode = m
        layer.dataset.mode = m
      }
      const read = (el) => {
        if (!el || dialogOpen || el.closest(TEXT_FIELD)) return 'text'
        const lab = el.closest(LABELLED)
        if (lab) { labelEl.textContent = lab.getAttribute('data-cursor-label'); return 'label' }
        const c = el.closest(CLICKABLE)
        if (c && !c.matches(':disabled, [aria-disabled="true"]')) return 'hover'
        return ''
      }
      const syncSystemCursor = () => root.classList.toggle('cc', visible && !dialogOpen && mode !== 'text')

      const onMove = (e) => {
        if (e.pointerType === 'touch') return
        mx = e.clientX
        my = e.clientY
        dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`
        if (!visible) {
          visible = true
          dx = mx; dy = my
          layer.classList.add('is-visible')
        }
        setMode(read(e.target))
        // Paint only on the open page, not inside the modal or a text field
        if (!dialogOpen && mode !== 'text') paint(mx, my)
        else last = null
        syncSystemCursor()
        kick()
      }
      const onLeave = () => {
        visible = false
        last = null
        layer.classList.remove('is-visible')
        syncSystemCursor()
      }
      const onDown = (e) => { if (e.pointerType !== 'touch') layer.classList.add('is-down') }
      const onUp = () => layer.classList.remove('is-down')

      let sraf = 0
      const onScroll = () => {
        if (sraf || !visible) return
        sraf = requestAnimationFrame(() => {
          sraf = 0
          setMode(read(document.elementFromPoint(mx, my)))
          syncSystemCursor()
        })
      }
      const onKey = (e) => { if (e.key === 'Tab') onLeave() }

      const checkDialogs = () => {
        dialogOpen = !!document.querySelector('dialog[open]')
        if (dialogOpen) { last = null; lastPaint = 0; ctx.clearRect(0, 0, window.innerWidth, window.innerHeight) }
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
      window.addEventListener('resize', resize, { passive: true })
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
        window.removeEventListener('resize', resize)
        window.removeEventListener('keydown', onKey)
        root.removeEventListener('pointerleave', onLeave)
        root.classList.remove('cc')
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        layer.classList.remove('is-visible', 'is-down')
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
      <canvas ref={canvasRef} className="cursor-paint" aria-hidden="true" />
      <div ref={layerRef} className="cursor-layer" popover="manual" aria-hidden="true" data-mode="">
        <span ref={discRef} className="cursor-disc"><span ref={labelRef} className="cursor-disc__label" /></span>
        <span ref={dotRef} className="cursor-dot" />
      </div>
    </>,
    document.body,
  )
}
