import { useEffect, useRef } from 'react'
import './PenPath.css'

// Small easter egg that goes with the pen-tool cursor: clicking an empty part of the page drops an
// Illustrator-style anchor point; a few clicks in a row join up into a smooth Bezier path with handles,
// which fades away after a moment. Never on buttons, links, cards or fields. Desktop + motion allowed only.
const SKIP = 'a, button, input, textarea, select, label, summary, video, iframe, dialog, [role="button"], [data-cursor-label], [data-cursor], [contenteditable], img, .work-card, .cursor-layer, [class^="zl"]'
const NS = 'http://www.w3.org/2000/svg'
const MAX = 6 // anchors per path
const IDLE = 1500 // ms after the last click before the path fades

const el = (name, attrs) => {
  const n = document.createElementNS(NS, name)
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v))
  return n
}

// Smooth curve through the points (Catmull-Rom turned into cubic Beziers)
function pathD(p) {
  if (p.length < 2) return ''
  if (p.length === 2) {
    // two points: a gentle bow instead of a straight line
    const [a, b] = p
    const dx = b.x - a.x, dy = b.y - a.y
    const nx = -dy * 0.18, ny = dx * 0.18
    return `M${a.x},${a.y} C${a.x + dx / 3 + nx},${a.y + dy / 3 + ny} ${a.x + (2 * dx) / 3 + nx},${a.y + (2 * dy) / 3 + ny} ${b.x},${b.y}`
  }
  let d = `M${p[0].x},${p[0].y}`
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2
    d += ` C${p1.x + (p2.x - p0.x) / 6},${p1.y + (p2.y - p0.y) / 6} ${p2.x - (p3.x - p1.x) / 6},${p2.y - (p3.y - p1.y) / 6} ${p2.x},${p2.y}`
  }
  return d
}

export default function PenPath() {
  const svgRef = useRef(null)

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let teardown = null

    const setup = () => {
      const svg = svgRef.current
      let group = null
      let points = []
      let timer = 0

      // Points are kept in page coordinates, so the drawing stays put on the page while scrolling
      const follow = () => { svg.firstElementChild?.setAttribute('transform', `translate(${-window.scrollX} ${-window.scrollY})`) }
      const stage = el('g', {})
      svg.appendChild(stage)
      follow()

      const fade = () => {
        if (!group) return
        const g = group
        group = null
        points = []
        g.classList.add('pen-path--out')
        setTimeout(() => g.remove(), 700)
      }

      const draw = () => {
        const { curve, handles, anchors } = group.parts
        curve.forEach((c) => c.setAttribute('d', pathD(points)))
        anchors.replaceChildren(...points.map((p, i) => el('rect', { x: p.x - 4, y: p.y - 4, width: 8, height: 8, class: i === points.length - 1 ? 'pen-anchor pen-anchor--on' : 'pen-anchor' })))
        handles.replaceChildren()
        if (points.length >= 2) {
          // direction handles on the newest anchor, like dragging with the pen tool
          const a = points[points.length - 1], b = points[points.length - 2]
          const len = Math.hypot(a.x - b.x, a.y - b.y) || 1
          const ux = ((a.x - b.x) / len) * 30, uy = ((a.y - b.y) / len) * 30
          handles.append(
            el('line', { x1: a.x - ux, y1: a.y - uy, x2: a.x + ux, y2: a.y + uy, class: 'pen-handle' }),
            el('circle', { cx: a.x - ux, cy: a.y - uy, r: 3, class: 'pen-knob' }),
            el('circle', { cx: a.x + ux, cy: a.y + uy, r: 3, class: 'pen-knob' }),
          )
        }
      }

      const onClick = (e) => {
        if (e.button !== 0 || e.defaultPrevented) return
        const t = e.target instanceof Element ? e.target : null
        if (!t || t.closest(SKIP)) return
        if (!window.getSelection()?.isCollapsed) return // they were selecting text
        if (!group || points.length >= MAX) {
          fade()
          const curveUnder = el('path', { class: 'pen-curve pen-curve--under' })
          const curveTop = el('path', { class: 'pen-curve' })
          const handles = el('g', {})
          const anchors = el('g', {})
          group = el('g', { class: 'pen-path' })
          group.append(curveUnder, curveTop, handles, anchors)
          group.parts = { curve: [curveUnder, curveTop], handles, anchors }
          stage.appendChild(group)
        }
        points.push({ x: e.pageX, y: e.pageY })
        draw()
        clearTimeout(timer)
        timer = setTimeout(fade, IDLE)
      }

      document.addEventListener('click', onClick)
      window.addEventListener('scroll', follow, { passive: true })
      return () => {
        clearTimeout(timer)
        document.removeEventListener('click', onClick)
        window.removeEventListener('scroll', follow)
        stage.remove()
      }
    }

    const sync = () => {
      teardown?.()
      teardown = mq.matches ? setup() : null
    }
    sync()
    mq.addEventListener('change', sync)
    return () => { mq.removeEventListener('change', sync); teardown?.() }
  }, [])

  return <svg ref={svgRef} className="pen-layer" aria-hidden="true" />
}
