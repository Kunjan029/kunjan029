import { useEffect, useRef } from 'react'
import Container from '../ui/Container.jsx'
import Button from '../ui/Button.jsx'
import Reveal from '../ui/Reveal.jsx'
import { scrollToId } from '../../utils/scrollTo.js'
import HandNote from '../ui/HandNote.jsx'
import './WhyHire.css'

const REASONS = [
  { title: 'I learnt on wedding albums', text: 'My first paid work, in 2011, was wedding albums, where families check every face and every page. That taught me patience and detail early. Since then: an IT company from 2019, and years of brand, ad and e-commerce work.' },
  { title: 'I design listings to sell, not just to look nice', text: 'On Amazon an image has a few seconds to answer a buyer’s question. Main image, infographics, A+ content: I plan what each one has to say first, then make it look good.' },
  { title: 'Same designer, post to product page', text: 'Social posts, ads, carousels, retouching and listing images from one person. Your brand won’t look like five different freelancers made it.' },
]

const pad = (n) => String(n).padStart(2, '0')
const go = (id) => (e) => { e.preventDefault(); scrollToId(id) }

export default function WhyHire() {
  const gridRef = useRef(null)

  // Cards fade up as they come into view; without IntersectionObserver or with reduced motion they simply show
  useEffect(() => {
    const cards = gridRef.current?.querySelectorAll('.why__card')
    if (!cards?.length || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    cards.forEach((c) => c.classList.add('is-pending'))
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        e.target.classList.remove('is-pending')
        io.unobserve(e.target)
      })
    }, { rootMargin: '0px 0px -8% 0px' })
    cards.forEach((c, i) => { c.style.setProperty('--d', `${(i % 3) * 80}ms`); io.observe(c) })
    return () => io.disconnect()
  }, [])

  return (
    <section id="why" className="why" aria-labelledby="why-title">
      <Container>
        <p className="why__label">THE SHORT VERSION / 002</p>
        <h2 id="why-title" className="why__title">
          <span className="line"><Reveal text="WHY HIRE ME." accentDots /></span>
        </h2>
        <div className="why__leadrow">
          <p className="why__lead">Short answer: I’ve been doing this a long time, and I still care about the small stuff.</p>
          <HandNote arrow="down" tilt={4} className="why__note">three honest reasons, no buzzwords</HandNote>
        </div>

        <ol className="why__grid" ref={gridRef} role="list">
          {REASONS.map(({ title, text }, i) => (
            <li key={title} className="why__card">
              <span className="why__num" aria-hidden="true">{pad(i + 1)}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>

        <div className="why__cta">
          <Button href="#contact" size="lg" onClick={go('contact')}>Let’s talk</Button>
        </div>
      </Container>
    </section>
  )
}
