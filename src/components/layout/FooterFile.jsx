import { useEffect, useRef, useState } from 'react'
import { waLink } from '../../data/contact.js'
import './FooterFile.css'

// The sign-off: a small design file with live feedback on it. It plays once when it scrolls into view:
// a client leaves four familiar comments, the design changes after each one, and the first version wins.
// Then the visitor can leave the comments. Without script or with reduced motion: the name on an artboard.
const LETTERS = [...'KUNJAN']
const START = { big: 0, colour: 0, fun: 0 }
const change = {
  big: (d) => ({ ...d, big: Math.min(d.big + 1, 3) }),
  colour: (d) => ({ ...d, colour: (d.colour % 3) + 1 }),
  fun: (d) => ({ ...d, fun: (d.fun % 3) + 1 }),
  first: () => START,
}
const COMMENTS = [
  { id: 'big', label: 'Make it bigger', say: 'can it be bigger?', at: [20, 76], replies: ['bigger. done.', 'even bigger. done.', 'that’s the whole artboard now', 'there’s no more artboard left'] },
  { id: 'colour', label: 'Add some colour', say: 'maybe some colour?', at: [34, 76], replies: ['colour added.', 'different colours. done.', 'one more palette, sure.'] },
  { id: 'fun', label: 'More fun', say: 'can we make it more fun?', at: [50, 14], replies: ['ok, this is fun.', 'more fun. done.', 'maximum fun reached.'] },
  { id: 'first', label: 'The first one was better', say: 'hmm, the first one was better', at: [24, 76], replies: ['it always is.'] },
]
const wait = (ms) => new Promise((r) => { setTimeout(r, ms) })

const Pointer = ({ who, at, text }) => (
  <span className={`ff__cur ff__cur--${who}${at[0] > 100 ? ' is-out' : ''}`} style={{ '--x': `${at[0]}%`, '--y': `${at[1]}%` }}>
    <svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 2.5l15.5 9.2-6.9 1.6 3.9 7-2.9 1.6-3.9-7.1-4.9 4.9z" /></svg>
    <span className="ff__tag"><b>{who === 'me' ? 'Kunjan' : 'Client'}</b>{text && <span>{text}</span>}</span>
  </span>
)

export default function FooterFile() {
  const ref = useRef(null)
  const runRef = useRef(0) // a new run number cancels whatever was playing
  const [look, setLook] = useState(START)
  const [version, setVersion] = useState('v1')
  const [client, setClient] = useState({ at: [104, 80], text: '' })
  const [me, setMe] = useState({ at: [82, 78], text: '' })
  const [turn, setTurn] = useState(false) // the visitor's turn
  const count = useRef(1)
  const lookRef = useRef(START)

  const apply = (c) => {
    const before = lookRef.current
    lookRef.current = change[c.id](before)
    setLook(lookRef.current)
    count.current += 1
    setVersion(c.id === 'first' ? 'v1_FINAL' : `v${count.current}`)
    const nth = c.id === 'big' && before.big === 3 ? 3 : Math.max((lookRef.current[c.id] || 1) - 1, 0)
    setMe({ at: [70, 80], text: c.replies[Math.min(nth, c.replies.length - 1)] })
  }

  useEffect(() => {
    const el = ref.current
    if (!('IntersectionObserver' in window)) { setTurn(true); return undefined }
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (calm) setTurn(true)
    let played = calm

    const play = async () => {
      const run = ++runRef.current
      const live = () => run === runRef.current
      await wait(500)
      for (const c of COMMENTS) {
        if (!live()) return
        setMe((m) => ({ ...m, text: '' }))
        setClient({ at: c.at, text: '' })
        await wait(750)
        for (let i = 1; i <= c.say.length; i += 1) {
          if (!live()) return
          setClient({ at: c.at, text: c.say.slice(0, i) })
          await wait(34)
        }
        await wait(650)
        if (!live()) return
        apply(c)
        await wait(1350)
      }
      if (!live()) return
      setClient({ at: [104, 80], text: '' })
      setTurn(true)
    }

    const io = new IntersectionObserver(([e]) => {
      // The floating WhatsApp button would cover the corner of the file (there is a WhatsApp link right here)
      document.documentElement.classList.toggle('at-end', e.isIntersecting)
      if (e.isIntersecting && !played) { played = true; play() }
    }, { threshold: 0.45 })
    io.observe(el.querySelector('.ff__board'))
    return () => { runRef.current += 1; io.disconnect(); document.documentElement.classList.remove('at-end') }
  }, [])

  const comment = (c) => {
    runRef.current += 1 // stop the scene if it is still playing
    setTurn(true)
    setClient({ at: [104, 80], text: '' })
    apply(c)
  }

  return (
    <div className="ff" ref={ref}>
      <div className="ff__board" aria-hidden="true">
        <div className="ff__bar"><span>kunjan_{version}.psd</span><span>100%</span></div>
        <div className="ff__canvas">
          <div className={`ff__name ff__name--big${look.big}${look.colour ? ` is-colour c${look.colour}` : ''}${look.fun ? ` is-fun f${look.fun}` : ''}`}>
            {LETTERS.map((ch, i) => <span key={i} className="ff__l" style={{ '--i': i }}>{ch}</span>)}
            <span className="ff__l ff__dot" style={{ '--i': 6 }} />
            <i /><i /><i /><i />
          </div>
          <Pointer who="client" {...client} />
          <Pointer who="me" {...me} />
        </div>
      </div>

      <div className={`ff__turn${turn ? ' is-on' : ''}`}>
        <p className="ff__hand">your turn. any feedback?</p>
        <div className="ff__chips" role="group" aria-label="Give feedback on the design above">
          {COMMENTS.map((c) => <button key={c.id} type="button" className="chip" onClick={() => comment(c)} data-cursor>{c.label}</button>)}
        </div>
        <p className="ff__talk">Got a real one like this? <a href={waLink()} target="_blank" rel="noopener noreferrer" data-track="footer file: whatsapp" data-cursor>Send me the brief</a></p>
      </div>
    </div>
  )
}
