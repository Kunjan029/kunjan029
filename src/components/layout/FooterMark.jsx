import { useEffect, useRef } from 'react'
import { waLink } from '../../data/contact.js'
import './FooterMark.css'

// The sign-off for people who scroll all the way down.
// The name rises, the lime full stop falls in and lands, and the impact runs through the letters as a wave of weight
// (the display font is variable, so letters really get bolder and thinner). After that the letters swell under the
// pointer; with no pointer a slow wave passes now and then. Click or tap the name to drop the full stop again.
// Without script or with reduced motion it is simply a big solid name.
const LETTERS = [...'KUNJAN']
const REST = 420 // resting weight
const PEAK = 900
const LAND = 0.42 // seconds the full stop falls before it lands (matches fm-drop in FooterMark.css)

export default function FooterMark() {
  const ref = useRef(null)
  const dropRef = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const mark = el.querySelector('.fm__name')
    const letters = [...el.querySelectorAll('.fm__l')]
    const now = letters.map(() => REST)
    let raf = 0
    let timer = 0
    let pointer = null // pointer position in letters (0 = K ... 5 = N)
    let hit = -1 // time the full stop landed
    let nextIdle = Infinity
    let played = false
    const near = (d, spread) => Math.exp(-(d * d) / (2 * spread * spread))

    const frame = (ms) => {
      const t = ms / 1000
      if (pointer === null && t > nextIdle) { hit = t; nextIdle = t + 7 }
      const wave = hit > 0 ? 6.5 - (t - hit) * 9 : -9 // travels right to left, away from the full stop
      letters.forEach((l, i) => {
        const swell = Math.max(pointer === null ? 0 : near(i - pointer, 0.95), near(i - wave, 0.9))
        now[i] += (REST + (PEAK - REST) * swell - now[i]) * 0.16
        l.style.fontVariationSettings = `'wght' ${now[i].toFixed(0)}`
      })
      raf = requestAnimationFrame(frame)
    }
    const drop = () => {
      el.classList.remove('is-dropped')
      void el.offsetWidth // restart the CSS animation
      el.classList.add('is-dropped')
      clearTimeout(timer)
      timer = setTimeout(() => { hit = performance.now() / 1000; nextIdle = hit + 7; el.classList.add('is-done') }, LAND * 1000)
    }
    dropRef.current = drop

    el.classList.add('is-armed')
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      // The floating WhatsApp button steps aside while the name is on screen (the note here links to WhatsApp too)
      document.documentElement.classList.toggle('at-end', e.isIntersecting)
      if (!e.isIntersecting) return
      raf = requestAnimationFrame(frame)
      if (played) return
      played = true
      el.classList.add('is-up')
      timer = setTimeout(drop, 650)
    }, { threshold: 0.45 })
    io.observe(mark)

    const onMove = (e) => {
      if (e.pointerType === 'touch') return
      const r = mark.getBoundingClientRect()
      pointer = ((e.clientX - r.left) / r.width) * 6.4 - 0.5
    }
    const onLeave = () => { pointer = null; nextIdle = performance.now() / 1000 + 7 }
    mark.addEventListener('pointermove', onMove, { passive: true })
    mark.addEventListener('pointerleave', onLeave)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      mark.removeEventListener('pointermove', onMove)
      mark.removeEventListener('pointerleave', onLeave)
      document.documentElement.classList.remove('at-end')
      el.classList.remove('is-armed', 'is-up', 'is-dropped', 'is-done')
    }
  }, [])

  return (
    <div className="fm" ref={ref}>
      <p className="fm__note">
        you made it all the way down here.{' '}
        <a href={waLink()} target="_blank" rel="noopener noreferrer" data-track="footer note: whatsapp" data-cursor>we should talk</a>
      </p>
      <div className="fm__name" aria-hidden="true" onClick={(e) => { e.stopPropagation(); dropRef.current?.() }}>
        {LETTERS.map((ch, i) => (
          <span key={i} className="fm__m"><span className="fm__l" style={{ '--i': i }}>{ch}</span></span>
        ))}
        <span className="fm__dot" />
      </div>
    </div>
  )
}
