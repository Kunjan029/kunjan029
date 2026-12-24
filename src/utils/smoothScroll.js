// Lenis smooth wheel scrolling: desktop (mouse/trackpad) only, never with reduced motion.
// Loaded after the page is ready, so it adds nothing to the first load or to phones.
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

let lenis = null
export const getLenis = () => lenis

const popupOpen = () => document.body.style.overflow === 'hidden' || !!document.querySelector('dialog[open]')

export function initSmoothScroll() {
  const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
  let dead = false
  let stop = null

  const start = async () => {
    if (dead || stop || !mq.matches) return
    const { default: Lenis } = await import('lenis')
    if (dead || stop || !mq.matches) return
    const root = document.documentElement
    root.style.scrollBehavior = 'auto' // the CSS smooth scroll would fight Lenis
    const l = new Lenis({
      lerp: 0.14, // light touch: smooth, but the page still answers the wheel right away
      // Popups, the open menu and text boxes keep the browser's own scrolling
      prevent: (node) => popupOpen() || node.tagName === 'TEXTAREA',
    })
    l.on('scroll', ScrollTrigger.update)
    const tick = (t) => l.raf(t * 1000)
    gsap.ticker.add(tick)
    lenis = l
    stop = () => {
      gsap.ticker.remove(tick)
      l.destroy()
      root.style.scrollBehavior = ''
      lenis = null
      stop = null
    }
  }
  const onChange = () => (mq.matches ? start() : stop?.())
  mq.addEventListener('change', onChange)
  if (document.readyState === 'complete') start()
  else window.addEventListener('load', start, { once: true })

  return () => {
    dead = true
    mq.removeEventListener('change', onChange)
    window.removeEventListener('load', start)
    stop?.()
  }
}
