import './ToolsStrip.css'

// Scrolling band right under the hero that puts the daily tools front and centre.
// Photoshop is the core tool, so it is the one picked out in lime.
const TOOLS = [
  { name: 'Photoshop', note: 'Since 2009', key: true },
  { name: 'Illustrator', note: 'Vectors & logos' },
  { name: 'Figma', note: 'Frames & flows' },
  { name: 'Canva', note: 'Fast turnarounds' },
  { name: 'Premiere Pro', note: 'Reels & edits' },
]

function Row({ hidden = false }) {
  return (
    <ul className="tools__row" role="list" aria-hidden={hidden || undefined}>
      {TOOLS.map((t) => (
        <li key={t.name} className={`tools__item${t.key ? ' is-key' : ''}`}>
          <span className="tools__name">{t.name}</span>
          <span className="tools__note">{t.note}</span>
          <span className="tools__star" aria-hidden="true">✳</span>
        </li>
      ))}
    </ul>
  )
}

export default function ToolsStrip() {
  return (
    <section className="tools" aria-label="Tools I work in">
      <p className="tools__label">Tools I work in</p>
      <div className="tools__track">
        <Row />
        <Row hidden />
      </div>
    </section>
  )
}
