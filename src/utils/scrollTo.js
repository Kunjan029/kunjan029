import { getLenis } from './smoothScroll.js'

// Smooth-scroll to a section by id. Returns false if the section doesn't exist yet.
export function scrollToId(id) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const behavior = reduce ? 'auto' : 'smooth'

  const lenis = getLenis()

  if (id === 'top') {
    if (lenis) { lenis.scrollTo(0, { duration: 1.1, force: true }); return true }
    window.scrollTo({ top: 0, behavior })
    return true
  }

  const el = document.getElementById(id)
  if (!el) return false
  if (lenis) {
    history.replaceState(null, '', `#${id}`)
    // Lenis applies scroll-padding-top itself. Lazy images can move the target mid-scroll, so re-aim on arrival.
    let left = 4
    const aim = (duration) => lenis.scrollTo(el, {
      duration,
      force: true,
      onComplete: () => {
        const p = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
        const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
        if (left-- > 0 && !atEnd && Math.abs(el.getBoundingClientRect().top - p) > 8) aim(0.35)
      },
    })
    aim(1.1)
    return true
  }
  el.scrollIntoView({ behavior, block: 'start' }) // respects scroll-padding-top
  history.replaceState(null, '', `#${id}`)

  // Lazy images above the target can change the page height mid-scroll, so the
  // smooth scroll lands short. Once it settles, re-aim until the target is in place.
  let tries = 0
  let lastY = -1
  let still = 0
  const settle = () => {
    const y = window.scrollY
    still = Math.abs(y - lastY) < 1 ? still + 1 : 0
    lastY = y
    if (still >= 4) { // ~200ms without movement: scroll has stopped
      const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
      if (Math.abs(el.getBoundingClientRect().top - pad) > 8 && tries < 4) {
        tries += 1
        still = 0
        el.scrollIntoView({ behavior, block: 'start' })
      } else return
    }
    if (tries < 5) setTimeout(settle, 50)
  }
  setTimeout(settle, 100)
  return true
}
