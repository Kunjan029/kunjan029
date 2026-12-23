import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUp } from 'lucide-react'
import Container from '../ui/Container.jsx'
import { getChannels } from '../../data/contact.js'
import { scrollToId } from '../../utils/scrollTo.js'
import './Footer.css'

gsap.registerPlugin(ScrollTrigger)

export default function Footer() {
  const rootRef = useRef(null)
  const channels = getChannels()
  const [year, setYear] = useState(__BUILD_YEAR__) // same value in the prebuilt HTML; corrected in the browser after New Year
  useEffect(() => setYear(new Date().getFullYear()), [])

  useLayoutEffect(() => {
    const mm = gsap.matchMedia(rootRef.current)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.foot__mark', { yPercent: 18 }, { yPercent: -6, ease: 'none', scrollTrigger: { trigger: rootRef.current, scrub: true, start: 'top bottom', end: 'bottom bottom' } })
    })
    return () => mm.revert()
  }, [])

  return (
    <footer className="foot" ref={rootRef}>
      <Container>
        <div className="foot__row">
          <div className="foot__brand">
            <p className="foot__logo"><span className="foot__kd" aria-hidden="true">KD</span><span>KUNJAN<span className="dot">.</span></span></p>
            <p className="foot__loc"><a href="/graphic-designer-ahmedabad/" data-cursor>Senior Graphic Designer<br />Ahmedabad, India</a></p>
          </div>

          {channels.length > 0 && (
            <ul className="foot__social" role="list" aria-label="Social links">
              {channels.map((c) => (
                <li key={c.id}>
                  <a href={c.href} {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} data-cursor>{c.label}</a>
                </li>
              ))}
            </ul>
          )}

          <button type="button" className="foot__top" onClick={() => scrollToId('top')} data-cursor>
            Back to top <span className="foot__top-ic"><ArrowUp size={20} aria-hidden="true" /></span>
          </button>
        </div>

        <p className="foot__copy">© {year} Kunjan Atara. All rights reserved.</p>
      </Container>
      <div className="foot__mark" aria-hidden="true">KUNJAN.</div>
    </footer>
  )
}
