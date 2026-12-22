import { useEffect, useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import Container from '../ui/Container.jsx'
import Button from '../ui/Button.jsx'
import Reveal from '../ui/Reveal.jsx'
import { WhatsAppIcon } from '../ui/ContactIcons.jsx'
import { waLink } from '../../data/contact.js'
import { PROJECTS } from '../../data/projects.js'
import HandNote from '../ui/HandNote.jsx'
import './WhyHire.css'

// Client problem -> how I handle it -> the real project that shows it (id from data/projects.js, opens its popup).
// These are common problems in the visitor's words, not client quotes. A project that is hidden drops only its image.
const PROBLEMS = [
  { title: 'People open my Amazon listing, then leave without buying.', text: 'Usually the images look fine but don’t answer the buyer’s questions. I decide what each image has to say first: what it does, what’s inside, how to use it. Then I design it.', id: 'amazon-vitamin-c', see: 'See the listing images' },
  { title: 'We post regularly, but nobody enquires.', text: 'Most posts try to say everything at once. I give each slide one idea, so people keep swiping, and end with one clear thing to do next.', id: 'carousel', see: 'See the carousel' },
  { title: 'Our product photos look cheap next to competitors.', text: 'You may not need a new shoot. I clean up the product, fix light and colour, and place it in a scene that suits the brand.', id: 'product-retouching', see: 'See before and after' },
]
const REVIEW_TEXT = 'Hi Kunjan, I’d like the free review. Here is my listing / Instagram link: '

const openProject = (id) => window.dispatchEvent(new CustomEvent('open-project', { detail: id }))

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
        <p className="why__label">THE USUAL PROBLEMS / 002</p>
        <h2 id="why-title" className="why__title">
          <span className="line"><Reveal text="SOUND FAMILIAR?" accentDots /></span>
        </h2>
        <div className="why__leadrow">
          <p className="why__lead">If one of these is your problem, I already know where I’d start.</p>
          <HandNote arrow="down" tilt={4} className="why__note">tap an image to see the actual work</HandNote>
        </div>

        <ol className="why__grid" ref={gridRef} role="list">
          {PROBLEMS.map(({ title, text, id, see }) => {
            const project = PROJECTS.find((p) => p.id === id)
            return (
              <li key={id} className="why__card">
                <h3>{title}</h3>
                <div className="why__fix">
                  <p>{text}</p>
                  {project && (
                    <button type="button" className="why__see" onClick={() => openProject(id)} data-track={`problem: ${project.title}`} data-cursor>
                      {see} <ArrowUpRight size={16} aria-hidden="true" />
                    </button>
                  )}
                </div>
                {project?.cover?.src && (
                  <button type="button" className="why__thumb" onClick={() => openProject(id)} aria-label={`Open ${project.title}`} data-track={`problem: ${project.title}`} data-cursor data-cursor-label="VIEW">
                    <img src={project.cover.src} alt="" loading="lazy" decoding="async" draggable={false} />
                  </button>
                )}
              </li>
            )
          })}
        </ol>

        <div className="why__review">
          <div>
            <h3 className="why__reviewtitle">Not sure what’s wrong? Send it to me.</h3>
            <p>Send your Amazon listing or Instagram page. I’ll look at it myself and reply with the first 3 things I’d fix. Free, and you don’t have to hire me after.</p>
          </div>
          <Button href={waLink(REVIEW_TEXT)} size="lg" target="_blank" rel="noopener noreferrer" data-track="free review: whatsapp" data-cursor>
            <WhatsAppIcon size={20} /> Get my 3 fixes
          </Button>
        </div>
      </Container>
    </section>
  )
}
