import './HandNote.css'

// A hand-written margin note, like a designer scribbling on a printout.
// arrow: where the little hand-drawn arrow points ('down', 'left', 'right' or none).
const ARROWS = {
  down: 'M6 4c10 6 16 18 14 34m0 0l-7-8m7 8l6-9',
  left: 'M44 10C30 4 16 8 6 20m0 0l2-10m-2 10l10-1',
  right: 'M4 22C16 8 32 6 44 14m0 0l-10-2m10 2l-3 10',
}

export default function HandNote({ children, arrow, className = '', tilt = -3 }) {
  return (
    <span className={`hnote hnote--${arrow || 'none'} ${className}`} style={{ '--tilt': `${tilt}deg` }} aria-hidden="true">
      <span className="hnote__text">{children}</span>
      {arrow && (
        <svg className="hnote__arrow" viewBox="0 0 50 44" fill="none">
          <path d={ARROWS[arrow]} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  )
}
