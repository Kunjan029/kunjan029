import { scrollToId } from '../../utils/scrollTo.js'
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Flip } from 'gsap/Flip'
import { ArrowUpRight, Images } from 'lucide-react'
import Container from '../ui/Container.jsx'
import Reveal from '../ui/Reveal.jsx'
import ProjectVisual, { imageCount } from '../ui/ProjectVisual.jsx'
import ProjectModal from '../ui/ProjectModal.jsx'
import CardPeek from '../ui/CardPeek.jsx'
import { CATEGORIES, METHODS, PROJECTS, HAS_REAL_WORK } from '../../data/projects.js'
import HandNote from '../ui/HandNote.jsx'
import './Work.css'

gsap.registerPlugin(ScrollTrigger, Flip)

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
// On phones the cards stack in one column, so a Flip layout morph only makes cards and text overlap mid-move
const isPhone = () => window.matchMedia('(max-width: 767px)').matches
const pad = (n) => String(n).padStart(3, '0')

// With real work, only offer filters that actually have projects behind them
const used = (key) => (o) => o.id === 'all' || !HAS_REAL_WORK || PROJECTS.some((p) => p[key] === o.id)
const CATS = CATEGORIES.filter(used('category'))
const METHS = METHODS.filter(used('method'))

// "GOOD" is dragged in like a text layer in a design tool: the line first reads "MORE DESIGN.",
// then a cursor brings the selected GOOD layer in from the side, DESIGN makes room and GOOD drops into place.
// Plays once when the title scrolls in. With reduced motion (or no JS) the line simply reads "MORE GOOD DESIGN.".
function GoodDrop() {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const root = ref.current
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const slot = root.querySelector('.gd__slot')
    const word = root.querySelector('.gd__word')
    const box = root.querySelector('.gd__box')
    const tag = root.querySelector('.gd__tag')
    const cur = root.querySelector('.gd__cursor')
    // Hidden start state right away; distances are measured when it plays (after the web fonts have loaded)
    gsap.set(slot, { width: 0 })
    gsap.set(word, { opacity: 0 })
    let tl = null
    const play = () => {
      const full = slot.scrollWidth
      const r = word.getBoundingClientRect()
      tag.textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`
      const fromX = Math.max(window.innerWidth - r.left + 40, 300) // just past the right edge of the screen
      gsap.set(word, { x: fromX, y: '-0.28em', rotation: 6, color: 'rgb(242 240 234 / 0.45)' }) // half-transparent ghost while dragged, like in Figma
      gsap.set([box, cur], { opacity: 1 })
      tl = gsap.timeline({ defaults: { ease: 'power3.inOut' }, delay: 1.1, onComplete: () => gsap.set(slot, { clearProps: 'width' }) })
      tl.to(word, { opacity: 1, duration: 0.2 }, 0)
        .to(word, { x: 0, rotation: -2, duration: 1.1 }, 0)
        .to(slot, { width: full, duration: 0.6, ease: 'power2.inOut' }, 0.4)
        .to(word, { y: 0, rotation: 0, duration: 0.45, ease: 'back.out(2.2)' }, 1.1)
        .to(word, { color: 'rgb(242 240 234 / 1)', duration: 0.15, ease: 'none' }, 1.1)
        .to(cur, { x: '0.5em', y: '0.4em', opacity: 0, duration: 0.5, ease: 'power2.in' }, 1.55)
        .to(box, { opacity: 0, duration: 0.35, ease: 'none' }, 1.7)
    }
    const st = ScrollTrigger.create({ trigger: root, start: 'top 80%', once: true, onEnter: () => (document.fonts?.ready || Promise.resolve()).then(play) })
    return () => { st.kill(); tl?.kill(); gsap.set([slot, word, box, cur], { clearProps: 'all' }) }
  }, [])
  return (
    <span ref={ref} className="gd">
      <span className="gd__slot">
        <span className="gd__word">
          GOOD
          <span className="gd__box" aria-hidden="true">
            <i /><i /><i /><i />
            <span className="gd__tag" />
          </span>
          <svg className="gd__cursor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 2.5l15.5 9.2-6.9 1.6 3.9 7-2.9 1.6-3.9-7.1-4.9 4.9z" />
          </svg>
        </span>{' '}
      </span>
    </span>
  )
}

export default function Work() {
  const rootRef = useRef(null)
  const gridRef = useRef(null)
  const stateRef = useRef(null)
  const flipRef = useRef(null)
  const ioRef = useRef(null)
  const [filter, setFilter] = useState('all')
  const [method, setMethod] = useState('all')
  const [selected, setSelected] = useState(null)
  const [expanded, setExpanded] = useState(false)

  const rawMatches = (p) => (filter === 'all' || p.category === filter) && (method === 'all' || p.method === method)
  // On the unfiltered view only the first few projects show; the rest open with "Show all work".
  const filtering = filter !== 'all' || method !== 'all'
  const PREVIEW = 6
  const total = PROJECTS.filter(rawMatches).length
  const limit = expanded || filtering ? Infinity : PREVIEW
  const visibleIds = new Set(PROJECTS.filter(rawMatches).slice(0, limit).map((p) => p.id))
  const matches = (p) => visibleIds.has(p.id)
  const shown = visibleIds.size
  const hiddenCount = total - shown

  // Art direction, computed on the VISIBLE order so every filter keeps its composition:
  //   1st card        -> lead   (full-width featured showcase)
  //   then in pairs   -> big (dominant) + sm (supporting), mirrored on every other pair
  //   a lone last one -> wide   (cinematic full-width closer)
  const roleOf = {}
  const visible = PROJECTS.filter(matches)
  visible.forEach((p, v) => {
    if (v === 0) roleOf[p.id] = 'lead'
    else {
      const k = v - 1
      roleOf[p.id] = ((k >> 1) + (k & 1)) % 2 === 0 ? 'big' : 'sm'
    }
  })
  const last = visible.length - 1
  if (last >= 1 && (last - 1) % 2 === 0) roleOf[visible[last].id] = 'wide'

  // How many projects each chip would show given the OTHER active filter
  const catCount = (id) => PROJECTS.filter((p) => (id === 'all' || p.category === id) && (method === 'all' || p.method === method)).length
  const methodCount = (id) => PROJECTS.filter((p) => (id === 'all' || p.method === id) && (filter === 'all' || p.category === filter)).length

  function capture() {
    if (reduceMotion()) return
    flipRef.current?.progress(1) // finish a running transition before measuring
    // Every screen size uses the simple fade. The Flip morph took cards out of the layout for ~1 s, so the grid
    // collapsed and the CTA box below slid up over the cards while old cards flew around.
    stateRef.current = 'fade'; return
    stateRef.current = Flip.getState(gridRef.current.querySelectorAll('.work-card'))
  }

  function change(setter, current, id) {
    if (id === current) return
    capture()
    setter(id)
  }

  function reset() {
    if (filter === 'all' && method === 'all') return
    capture()
    setFilter('all')
    setMethod('all')
  }

  // Animate the layout change after React has toggled which cards are hidden
  useLayoutEffect(() => {
    const state = stateRef.current
    if (!state) return
    stateRef.current = null
    // Cards shown by this filter change must end fully visible. Hand them over from the scroll-entrance
    // observer, otherwise a card that was never scrolled into view (or faded out by onLeave) stays at opacity 0.
    const shownCards = [...gridRef.current.querySelectorAll('.work-card:not(.is-hidden)')]
    shownCards.forEach((c) => ioRef.current?.unobserve(c))
    if (state === 'fade') {
      gsap.killTweensOf(shownCards)
      flipRef.current = gsap.fromTo(shownCards, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out', stagger: 0.06, clearProps: 'transform,opacity' })
      ScrollTrigger.refresh()
      return
    }
    const settle = () => gsap.to(shownCards, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'power2.out', overwrite: 'auto', clearProps: 'transform,opacity' })
    flipRef.current = Flip.from(state, {
      onComplete: settle,
      onInterrupt: settle,
      duration: 0.8,
      ease: 'power3.inOut',
      absolute: true,
      stagger: 0.05,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.6, delay: 0.25, ease: 'power3.out' }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.85, duration: 0.35, ease: 'power2.in' }),
    })
    ScrollTrigger.refresh()
  }, [filter, method, expanded])

  // A blurred extension of the same artwork fills the side areas, only on cards where the artwork does not already fill its frame
  useLayoutEffect(() => {
    const frames = [...rootRef.current.querySelectorAll('.work-card__media.has-img')]
    const update = (m) => {
      const im = m.querySelector('.pv__img--card')
      if (!im) return
      m.classList.toggle('is-loaded', im.complete && im.naturalWidth > 0)
      m.classList.toggle('has-mat', im.clientWidth > 0 && (im.clientWidth < m.clientWidth - 3 || im.clientHeight < m.clientHeight - 3))
    }
    const ro = new ResizeObserver((entries) => entries.forEach((e) => update(e.target.closest('.work-card__media') || e.target)))
    frames.forEach((m) => {
      const im = m.querySelector('.pv__img--card')
      ro.observe(m)
      if (im) { ro.observe(im); im.addEventListener('load', () => update(m)) }
      update(m)
    })
    return () => ro.disconnect()
  }, [])

  // Warm up the remaining card images once the visitor reaches the filters, one at a time so the
  // visible artwork keeps priority. On slow connections a filtered card then shows its image right away.
  useEffect(() => {
    const bar = rootRef.current?.querySelector('.work__bar')
    if (!bar || !('IntersectionObserver' in window)) return
    let stop = false
    const warm = async () => {
      const imgs = [...rootRef.current.querySelectorAll('.work-card .pv__img--card[loading="lazy"]')]
      for (const im of imgs) {
        if (stop) return
        if (im.complete && im.naturalWidth) continue
        im.loading = 'eager'
        await new Promise((res) => { im.addEventListener('load', res, { once: true }); im.addEventListener('error', res, { once: true }); setTimeout(res, 8000) })
      }
    }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); warm() } }, { rootMargin: '400px 0px' })
    io.observe(bar)
    return () => { stop = true; io.disconnect() }
  }, [])

  // Other sections (Sound familiar?) can open a project's popup by its id
  useEffect(() => {
    const open = (e) => { const p = PROJECTS.find((x) => x.id === e.detail); if (p) setSelected(p) }
    window.addEventListener('open-project', open)
    return () => window.removeEventListener('open-project', open)
  }, [])

  // Scroll entrances + image parallax
  useLayoutEffect(() => {
    const root = rootRef.current
    const mm = gsap.matchMedia(root)
    const st = (trigger, start = 'top 82%') => ({ trigger, start, once: true })
    const cleanups = []

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.work__label', { y: 16, opacity: 0, duration: 0.7, scrollTrigger: st('.work__intro') })
      gsap.from('.work__title .rv__in', { yPercent: 115, duration: 1, ease: 'power4.out', stagger: 0.07, scrollTrigger: st('.work__title') })
      gsap.from('.work__lead', { y: 24, opacity: 0, duration: 0.8, delay: 0.3, scrollTrigger: st('.work__title') })
      gsap.from('.work__filters .chip', { opacity: 0, scale: 0.92, duration: 0.5, stagger: 0.06, clearProps: 'all', scrollTrigger: st('.work__filters', 'top 90%') })

      // Projects fade in and rise 20px as they enter; cards entering together are staggered slightly
      const cards = gsap.utils.toArray('.work-card', root)
      gsap.set(cards, { y: 20, opacity: 0 })
      const io = new IntersectionObserver((entries) => {
        const hit = entries.filter((e) => e.isIntersecting).map((e) => e.target)
        if (!hit.length) return
        hit.forEach((c) => io.unobserve(c))
        gsap.to(hit, { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out', stagger: 0.09, clearProps: 'transform,opacity' })
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 })
      ioRef.current = io
      cards.forEach((c) => io.observe(c))
      cleanups.push(() => { io.disconnect(); ioRef.current = null })
      document.fonts?.ready.then(() => ScrollTrigger.refresh())
      return () => cleanups.forEach((f) => f())
    })

    return () => { mm.revert(); flipRef.current?.kill() }
  }, [])

  return (
    <section id="work" className="work" ref={rootRef}>
      <Container>
        <div className="work__intro">
          <p className="work__label">SELECTED WORK / 001</p>
          <h2 className="work__title">
            <span className="line"><Reveal text="LESS TALK." accentDots /></span>
            <span className="line line--drop"><Reveal text="MORE" />{' '}<GoodDrop /><Reveal text="DESIGN." accentDots /></span>
          </h2>
          <p className="work__lead">Amazon listings, social media creatives and campaigns for real brands, plus a few personal brand concepts.</p>
          <HandNote arrow="down" tilt={-3} className="work__note">layouts and type are done by me, by hand. where AI helped, the card says so</HandNote>
        </div>

        <div className="work__bar">
          <div className="work__controls">
          {CATS.length > 2 && (
            <div className="work__filters" role="group" aria-label="Filter projects by category">
              {CATS.map((c) => {
                const n = catCount(c.id)
                return (
                  <button key={c.id} type="button" className={`chip${filter === c.id ? ' is-on' : ''}`} aria-pressed={filter === c.id} disabled={n === 0 && filter !== c.id} onClick={() => change(setFilter, filter, c.id)}>
                    {c.label}<span className="chip__n" aria-hidden="true">{n}</span>
                    <span className="sr-only"> ({n})</span>
                  </button>
                )
              })}
            </div>
          )}
          {/* "Made with" filter hidden: each card still shows how it was made */}
          {false && METHS.length > 2 && (
            <div className="work__methods" role="group" aria-label="Filter projects by how they were made">
              <span className="work__methods-label">Made with</span>
              <div className="seg">
                {METHS.map((m) => {
                  const n = methodCount(m.id)
                  return (
                    <button key={m.id} type="button" className={method === m.id ? 'is-on' : ''} aria-pressed={method === m.id} disabled={n === 0 && method !== m.id} onClick={() => change(setMethod, method, m.id)}>
                      {m.label}<span className="seg__n" aria-hidden="true">{n}</span>
                      <span className="sr-only"> ({n})</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
          </div>
          <p className="work__count" aria-live="polite">
            <span className="sr-only">Showing </span>{String(shown).padStart(2, '0')} {hiddenCount > 0 ? `of ${String(total).padStart(2, '0')} projects` : shown === 1 ? 'project' : 'projects'}
          </p>
        </div>

        <div className="work__grid" ref={gridRef}>
          {PROJECTS.map((p, i) => {
            const n = imageCount(p)
            const cat = CATEGORIES.find((c) => c.id === p.category)?.label
            const role = roleOf[p.id] || 'sm'
            return (
              <Fragment key={p.id}>
                <article className={`work-card work-card--${role}${matches(p) ? '' : ' is-hidden'}`}>
                  <button type="button" className={`work-card__media${p.cover?.src && !p.tall ? ' has-img' : ''}${p.tall ? ' is-tall' : ''}`} onClick={() => setSelected(p)} aria-label={`Explore ${p.title}`} data-cursor data-cursor-label="VIEW">
                    {p.cover?.src && <img className="work-card__bg" src={p.cover.src} alt="" aria-hidden="true" draggable={false} loading={i < PREVIEW ? 'eager' : 'lazy'} decoding="async" />}
                    <span className="work-card__fill"><ProjectVisual project={p} index={0} number={i + 1} eager={i < PREVIEW} /></span>
                    {!p.tall && !p.placeholder && <CardPeek project={p} />}
                    {role === 'lead' && <span className="work-card__flag">Featured Project</span>}
                    {p.slot && !p.images.length && <span className="work-card__flag">Slot: add images in projects.js</span>}
                    {n > 1 && <span className="work-card__count"><Images size={14} aria-hidden="true" />{n}</span>}
                    {p.method && <span className={`work-card__method is-${p.method}`}>{METHODS.find((m) => m.id === p.method)?.label}</span>}
                    <span className="work-card__pill">Explore Project <ArrowUpRight size={16} aria-hidden="true" /></span>
                  </button>
                  <div className="work-card__meta">
                    <p className="work-card__cat">
                      <span className="work-card__no">{pad(i + 1)}</span>
                      <span>{cat}</span>
                      {p.year ? <span>{p.year}</span> : null}
                    </p>
                    <h3>{p.title}</h3>
                    {p.line && <p className="work-card__line">{p.line}</p>}
                    <div className="work-card__side">
                      {!p.line && (p.description || p.placeholder) && <p className="work-card__desc">{p.description || 'Short description goes here.'}</p>}
                      {p.tags.length > 0 && (
                        <ul className="work-card__tags" role="list">
                          {p.tags.slice(0, 4).map((t) => <li key={t}>{t}</li>)}
                        </ul>
                      )}
                      <button type="button" className="work-card__link" onClick={() => setSelected(p)} data-cursor data-cursor-label="VIEW">
                        Explore Project <ArrowUpRight size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              </Fragment>
            )
          })}
        </div>

        {hiddenCount > 0 && (
          <div className="work__more">
            <button type="button" className="chip work__morebtn" onClick={() => { capture(); setExpanded(true) }} data-cursor>
              Show all work ({total}) <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </div>
        )}

        <p className="work__nda">
          A lot of my client work is under NDA and can’t be shown publicly. I’m happy to walk you through relevant projects on a call.{' '}
          <a href="#contact" onClick={(e) => { e.preventDefault(); scrollToId('contact') }} data-cursor>Get in touch</a>
        </p>

        {shown === 0 && (
          <div className="work__empty">
            <p>Nothing matches these filters yet.</p>
            <button type="button" className="chip" onClick={reset}>Show all work</button>
          </div>
        )}
      </Container>

      <ProjectModal project={selected} onClose={() => setSelected(null)} />
    </section>
  )
}
