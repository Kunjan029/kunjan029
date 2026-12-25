import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ArrowUpRight, GalleryHorizontal, ImageIcon, LayoutGrid, Megaphone, Plus, ShoppingBag } from 'lucide-react'
import Container from '../ui/Container.jsx'
import Reveal from '../ui/Reveal.jsx'
import { PROJECTS } from '../../data/projects.js'
import { startBrief } from '../../utils/brief.js'
import { trackEvent } from '../../utils/track.js'
import './Services.css'

const pad = (n) => String(n).padStart(3, '0')
const toBrief = (title) => (e) => { e.preventDefault(); trackEvent(`service brief: ${title}`); startBrief(title) }
const coverOf = (...ids) => {
  for (const id of ids) {
    const p = PROJECTS.find((x) => x.id === id)
    if (p?.cover?.src) return { src: p.cover.src, alt: `${p.title}, work by Kunjan Atara` }
  }
  return null
}

// Set `enabled: false` on an entry to hide a service. Numbers re-sequence automatically.
// `work` = project ids whose cover is shown as the hover preview (first one found is used).
const SERVICES = [
  { id: 'social', Icon: LayoutGrid, title: 'Social Media Creatives', work: ['festive', 'event-posters'], text: 'Posts for Instagram, Facebook and LinkedIn that look like one brand, not a pile of templates. Type, colours and layouts stay consistent, so the feed holds together.' },
  { id: 'carousel', Icon: GalleryHorizontal, title: 'Carousel Design', work: ['carousel'], text: 'Carousels where each slide earns the next swipe: a clear hook, one idea per slide, and a last slide that tells people what to do.' },
  { id: 'product', Icon: ShoppingBag, title: 'E-commerce Product Visuals', work: ['amazon-vitamin-c', 'ecommerce'], text: 'Amazon listing images, A+ content and marketplace visuals, planned so a buyer gets the answer from the images before reading a single bullet point.' },
  { id: 'ads', Icon: Megaphone, title: 'Advertising Creatives', work: ['banners', 'gitex'], text: 'Ad creatives for campaigns and events, in every size the plan needs, with the main message readable at a glance.' },
  {
    id: 'photo', Icon: ImageIcon, title: 'Photo Editing', work: ['wedding-photo-editing', 'photo-editing', 'product-retouching'],
    text: 'Retouching, cut-outs, background swaps, colour correction and composites. The kind of cleanup you only notice when it’s missing.',
    points: ['Professional photo retouching', 'Image manipulation', 'Background removal and replacement', 'Colour correction and enhancement', 'E-commerce product photo enhancement', 'Creative compositing'],
  },
].filter((s) => s.enabled !== false).map((s) => ({ ...s, preview: coverOf(...s.work) }))

// Floating work pieces beside the heading (desktop). Different pieces from the hero; clicking one opens its service.
const FLOATERS = [
  { svc: 'social', project: 'festive', label: 'Festive posts' },
  { svc: 'ads', project: 'gitex', label: 'GITEX campaign' },
  { svc: 'photo', project: 'wedding-photo-editing', label: 'Wedding photo editing' },
  { svc: 'product', project: 'amazon-kojithione', label: 'Amazon listing' },
].map((f) => ({ ...f, cover: coverOf(f.project) })).filter((f) => f.cover)

export default function Services() {
  const [open, setOpen] = useState(SERVICES[0].id)
  const [hover, setHover] = useState(null)
  const listRef = useRef(null)
  const tipRef = useRef(null)

  // Desktop only: a preview of real work follows the cursor while a row is hovered
  useEffect(() => {
    const list = listRef.current
    const tip = tipRef.current
    if (!list || !tip || !window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)').matches) return undefined
    const mx = gsap.quickTo(tip, 'x', { duration: 0.5, ease: 'power3' })
    const my = gsap.quickTo(tip, 'y', { duration: 0.5, ease: 'power3' })
    const move = (e) => { mx(e.clientX + 24); my(e.clientY - 90) }
    list.addEventListener('pointermove', move)
    return () => list.removeEventListener('pointermove', move)
  }, [])

  const openService = (id) => (e) => {
    e.preventDefault()
    setOpen(id)
    requestAnimationFrame(() => document.getElementById(`sv-${id}`)?.closest('.sv__row')?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
  }

  const tipSrc = SERVICES.find((s) => s.id === hover)?.preview

  return (
    <section id="services" className="svs">
      <Container>
        <div className="svs__intro">
          <p className="svs__label">WHAT I DO</p>
          <h2 className="svs__title">
            <span className="line"><Reveal text="WHAT I MAKE," /></span>
            <span className="line"><Reveal text="MOST DAYS." accentDots /></span>
          </h2>
          <p className="svs__lead">The five kinds of work I do most often. If your brief fits one of these, I’ve probably done something close to it before.</p>
        </div>

        {FLOATERS.length > 0 && (
          <ul className="svs__float" role="list" aria-label="Examples of my work">
            {FLOATERS.map((f, i) => (
              <li key={f.project} className={`fl fl--${i + 1}`}>
                <a href="#services" onClick={openService(f.svc)} data-cursor data-cursor-label="OPEN">
                  <img src={f.cover.src} alt={f.cover.alt} loading="lazy" decoding="async" draggable={false} />
                </a>
              </li>
            ))}
          </ul>
        )}

        <ul className="sv" ref={listRef} role="list" onPointerLeave={() => setHover(null)}>
          {SERVICES.map(({ id, Icon, title, text, points, preview }, i) => {
            const isOpen = open === id
            return (
              <li key={id} className={`sv__row${isOpen ? ' is-open' : ''}`} onPointerEnter={() => setHover(id)}>
                <h3 className="sv__h">
                  <button type="button" className="sv__bar" aria-expanded={isOpen} aria-controls={`sv-${id}`} onClick={() => setOpen(isOpen ? null : id)} data-cursor>
                    <span className="sv__badge" aria-hidden="true"><Icon size={14} strokeWidth={2.4} /><b>{pad(i + 1)}</b></span>
                    <span className="sv__dots" aria-hidden="true" />
                    <span className="sv__title">{title}</span>
                    <span className="sv__plus" aria-hidden="true"><Plus size={20} strokeWidth={1.6} /></span>
                  </button>
                </h3>
                <div className="sv__panel" id={`sv-${id}`} role="region" aria-label={title}>
                  <div className="sv__inner">
                    <div className="sv__copy">
                      <p>{text}</p>
                      {points && (
                        <ul className="sv__points" aria-label={`${title} includes`}>
                          {points.map((t) => <li key={t}>{t}</li>)}
                        </ul>
                      )}
                      <a href="#contact" className="sv__brief" onClick={toBrief(title)} data-cursor>I need this <ArrowUpRight size={16} aria-hidden="true" /></a>
                    </div>
                    {preview && <img className="sv__thumb" src={preview.src} alt={preview.alt} loading="lazy" decoding="async" draggable={false} />}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>

        <div className="sv__tip" ref={tipRef} aria-hidden="true" data-on={tipSrc ? '1' : '0'}>
          {tipSrc && <img src={tipSrc.src} alt="" draggable={false} />}
        </div>
      </Container>
    </section>
  )
}
