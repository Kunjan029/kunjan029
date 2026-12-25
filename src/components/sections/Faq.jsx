import { Plus } from 'lucide-react'
import Container from '../ui/Container.jsx'
import './Faq.css'

const FAQ = [
  { q: 'How many revisions are included?', a: 'Two rounds. Extra rounds are charged separately, so if you expect more changes, tell me upfront and I will quote for it.' },
  { q: 'How does payment work?', a: 'One-time projects start with a 50% advance. Retainers run on a fixed contract with a fixed payment date each month.' },
  { q: 'How long will my project take?', a: 'A static post is usually 1 day, a carousel 2 days and a video 2–3 days. Amazon A+ content depends on how many modules you need.' },
  { q: 'How fast do you reply?', a: 'WhatsApp is the fastest, usually within 15–20 minutes. Email can be instant or take a little longer.' },
  { q: 'Do you sign NDAs?', a: 'Yes. I have worked under NDAs, which is why some projects are not shown publicly. I can share them privately when the agreement allows.' },
  { q: 'What files do I get at the end?', a: 'The approved design, ready to use in every format you need. Tell me where it will be used in the brief and I will export accordingly.' },
  { q: 'Can we work together remotely?', a: 'Yes. All my work is remote, with files, drafts and feedback shared online.' },
]

export default function Faq() {
  return (
    <section id="faq" className="faq">
      <Container>
        <p className="faq__label">FAQ</p>
        <h2 className="faq__title">Quick answers<span>.</span></h2>
        <div className="faq__list">
          {FAQ.map((f) => (
            <details key={f.q} className="faq__item">
              <summary><span>{f.q}</span><Plus size={20} aria-hidden="true" /></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  )
}
