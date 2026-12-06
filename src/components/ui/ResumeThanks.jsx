import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import Button from './Button.jsx'
import { WhatsAppIcon } from './ContactIcons.jsx'
import { getResume, waLink } from '../../data/contact.js'
import './ResumeThanks.css'

// A small thank-you card that pops up the moment someone downloads the resume,
// with a one-tap WhatsApp button. This is when a recruiter or client is most interested,
// and it means the resume file itself never needs a call-to-action added to it.
const isResumeLink = (a) => {
  const h = a.getAttribute('href') || ''
  const resume = getResume()
  return (resume && h === resume) || /drive\.google\.com|\.pdf(\?|#|$)/i.test(h) || a.classList.contains('link--resume')
}

const HIDE_AFTER = 20000

export default function ResumeThanks() {
  const [open, setOpen] = useState(false)
  const timer = useRef(0)
  const hovering = useRef(false)
  const href = waLink('Hi Kunjan, I just downloaded your resume and would like to talk about a role / project.')

  useEffect(() => {
    const arm = () => {
      clearTimeout(timer.current)
      timer.current = setTimeout(() => { if (!hovering.current) setOpen(false) }, HIDE_AFTER)
    }
    const onClick = (e) => {
      const a = e.target instanceof Element ? e.target.closest('a[href]') : null
      if (!a || !isResumeLink(a)) return
      setOpen(true)
      arm()
    }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('click', onClick, true)
    document.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(timer.current)
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  if (!href) return null
  return (
    <>
    {/* Dimmed backdrop: a click anywhere outside the card closes it */}
    <div className={`rthx-bg${open ? ' is-open' : ''}`} onClick={() => setOpen(false)} aria-hidden="true" />
    <aside
      className={`rthx${open ? ' is-open' : ''}`}
      inert={!open}
      aria-live="polite"
      aria-label="Thanks for downloading the resume"
      onMouseEnter={() => { hovering.current = true }}
      onMouseLeave={() => { hovering.current = false }}
    >
      <button type="button" className="rthx__close" onClick={() => setOpen(false)} aria-label="Close" data-cursor>
        <X size={16} aria-hidden="true" />
      </button>
      <p className="rthx__kicker">Resume downloading ✓</p>
      <p className="rthx__title">Thanks for checking my resume!</p>
      <p className="rthx__text">Hiring for a role or have a project in mind? I usually reply on WhatsApp within 15–20 minutes.</p>
      <Button href={href} size="sm" className="rthx__cta" target="_blank" rel="noopener noreferrer" data-track="resume thanks: whatsapp" data-cursor onClick={() => setOpen(false)}>
        <WhatsAppIcon size={18} /> Let’s talk on WhatsApp
      </Button>
    </aside>
    </>
  )
}
