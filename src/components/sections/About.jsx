import Container from '../ui/Container.jsx'
import Reveal from '../ui/Reveal.jsx'
import portrait from '../../assets/images/kunjan-portrait.webp'
import portraitSm from '../../assets/images/kunjan-portrait-sm.webp'
import './About.css'

const INDUSTRIES = ['E-commerce', 'Skincare & wellness', 'Fashion & clothing', 'Perfume', 'Real estate', 'Events', 'Tech expos', 'Travel']

// Compact journey: one line per milestone
const MILESTONES = [
  { when: '2009', title: 'Started with Photoshop' },
  { when: '2011', title: 'Designing professionally: wedding albums, banners, print' },
  { when: '2019', title: 'Brand and campaign work at a graphics-focused IT company' },
  { when: 'Today', title: 'Open to full-time roles, freelance projects and retainers' },
]

export default function About() {
  return (
    <section id="about" className="about">
      <Container>
        {/* ---------- Intro ---------- */}
        <div className="about__intro">
          <p className="about__label">BEHIND THE PIXELS</p>
          <img className="about__portrait" src={portrait} srcSet={`${portraitSm} 450w, ${portrait} 900w`} sizes="(min-width: 1100px) 21rem, 14rem"
            width="900" height="1200" alt="Kunjan Atara, senior graphic designer based in Ahmedabad" loading="lazy" decoding="async" />
          <h2 className="about__title">
            <span className="line"><Reveal text="STILL HOOKED ON" /></span>
            <span className="line"><Reveal text="PHOTOSHOP." accentDots /></span>
          </h2>
          <p className="about__lead">I started out designing wedding albums in 2011, where families check every face and every page. I moved to a graphics-focused IT company in 2019, and these days I mostly design for e-commerce and social media. Sixteen years in, I still learn something on almost every project, and I still enjoy it.</p>
          <ul className="about__marks" role="list">
            <li>Photoshop expert, since 2009</li>
          </ul>
          <p className="about__alsolabel">Also working with</p>
          <ul className="about__marks about__tools" role="list" aria-label="Also working with">
            {[['Illustrator', 'Vectors & logos'], ['Figma', 'Frames & flows'], ['Canva', 'Fast turnarounds'], ['Premiere Pro', 'Motion & reels']].map(([t, q]) => (
              <li key={t} data-q={q}><span className="tl__n">{t}</span><span className="tl__q" aria-hidden="true">{q}</span></li>
            ))}
          </ul>
        </div>

        {/* ---------- Snapshot: journey + industries, compact ---------- */}
        <div className="snap">
          <div className="snap__col">
            <h3 className="snap__title">My creative journey</h3>
            <ol className="snap__tl" role="list">
              {MILESTONES.map((m) => (
                <li key={m.when}><b>{m.when}</b><span>{m.title}</span></li>
              ))}
            </ol>
          </div>
          <div className="snap__col">
            <h3 className="snap__title">Industries</h3>
            <ul className="snap__tags" role="list">
              {INDUSTRIES.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  )
}
