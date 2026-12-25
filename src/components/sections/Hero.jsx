import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import Container from '../ui/Container.jsx'
import Button from '../ui/Button.jsx'
import Availability from '../ui/Availability.jsx'
import portraitSm from '../../assets/images/kunjan-portrait-sm.webp'
import velor from '../../assets/images/hero-velor.webp'
import vitc from '../../assets/images/hero-vitc.webp'
import carousel from '../../assets/images/hero-carousel.webp'
import neon from '../../assets/images/hero-neon.webp'
import { scrollToId } from '../../utils/scrollTo.js'
import './Hero.css'

const LINES = [
  { words: ['VISUALS', 'THAT'] },
  { words: ['STOP', 'THE', 'SCROLL'], outline: true },
  { words: ['AND', 'SELL.'] },
]

// Real work in the first screen. `id` = project in data/projects.js, opened in its popup.
// The images are small copies made for this spot, so the hero stays light.
const PIECES = [
  { id: 'ecommerce', src: velor, w: 640, h: 800, name: 'Velor watch', kind: 'E-commerce concept' },
  { id: 'banners', src: neon, w: 560, h: 420, name: 'Neon sign sale', kind: 'Banner' },
  { id: 'amazon-vitamin-c', src: vitc, w: 640, h: 640, name: 'Vitamin C gel', kind: 'Amazon listing' },
  { id: 'carousel', src: carousel, w: 560, h: 700, name: 'Stop posting every day', kind: 'Carousel' },
]

const go = (id) => (e) => {
  e.preventDefault()
  scrollToId(id)
}
const openProject = (id) => (e) => {
  e.preventDefault()
  window.dispatchEvent(new CustomEvent('open-project', { detail: id }))
}

export default function Hero() {
  const titleRef = useRef(null)

  // The headline entrance is plain CSS (Hero.css), so it runs before any script has loaded.
  // Script only adds the letter nudge on hover, desktop only.
  useEffect(() => {
    const title = titleRef.current
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
      const onOver = (e) => {
        const c = e.target.closest?.('.char')
        if (c) gsap.to(c, { yPercent: -10, rotation: gsap.utils.random(-8, 8), duration: 0.25, ease: 'power2.out', overwrite: true })
      }
      const onOut = (e) => {
        const c = e.target.closest?.('.char')
        if (c) gsap.to(c, { yPercent: 0, rotation: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)', overwrite: true })
      }
      title.addEventListener('pointerover', onOver)
      title.addEventListener('pointerout', onOut)
      return () => {
        title.removeEventListener('pointerover', onOver)
        title.removeEventListener('pointerout', onOut)
      }
    })
    return () => mm.revert()
  }, [])

  return (
    <section id="top" className="hero">
      <Container className="hero__inner">
        <div className="hero__statuses">
          <Availability label="Open to Full-time Roles & Freelance" className="hero__status" />
        </div>

        <h1 className="hero__title" ref={titleRef} aria-label="Visuals that stop the scroll and sell.">
          {LINES.map(({ words, outline }, li) => (
            <span key={li} className={`line${outline ? ' line--outline' : ''}`} style={{ '--l': li }} aria-hidden="true">
              {words.map((word, wi) => (
                <span key={wi}>
                  <span className="word">
                    {[...word].map((ch, ci) => (
                      <span key={ci} className={`char${ch === '.' ? ' char--dot' : ''}`} style={{ '--c': wi * 4 + ci }}>{ch}</span>
                    ))}
                  </span>
                  {wi < words.length - 1 && ' '}
                </span>
              ))}
            </span>
          ))}
        </h1>

        <p className="hero__sub">Amazon listing images, social media creatives and carousels for brands</p>

        <div className="hero__actions">
          <Button href="#work" size="lg" onClick={go('work')}>Explore My Work</Button>
          <Button href="#contact" variant="secondary" size="lg" onClick={go('contact')}>Let’s Connect</Button>
        </div>

        <div className="hero__work">
          <ul className="hero__pieces" role="list">
            {PIECES.map((p, i) => (
              <li key={p.id} className={`piece piece--${i + 1}`}>
                <a href="#work" onClick={openProject(p.id)} data-track={`hero: ${p.name}`} data-cursor data-cursor-label="VIEW">
                  <img src={p.src} width={p.w} height={p.h} alt={`${p.name}, ${p.kind.toLowerCase()} by Kunjan Atara`} fetchPriority={i === 0 || i === 2 ? 'high' : 'auto'} decoding="async" draggable={false} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <p className="hero__exp">
          <b >16</b>
          <span>YEARS OF EXPERIENCE<br />CREATING VISUAL IMPACT</span>
        </p>

        <div className="hero__me">
          <img src={portraitSm} width="450" height="600" alt="Kunjan Atara" decoding="async" />
          <p>Hi, I’m Kunjan. I opened Photoshop for the first time in 2009 and never really closed it. Today I design for brands from Ahmedabad.</p>
        </div>
      </Container>
    </section>
  )
}
