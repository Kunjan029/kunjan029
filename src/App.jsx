import Header from './components/layout/Header.jsx'
import Hero from './components/sections/Hero.jsx'
import ToolsStrip from './components/sections/ToolsStrip.jsx'
import About from './components/sections/About.jsx'
import Work from './components/sections/Work.jsx'
import Services from './components/sections/Services.jsx'
import HowIWork from './components/sections/HowIWork.jsx'
import Testimonials from './components/sections/Testimonials.jsx'
import WorkCta from './components/sections/WorkCta.jsx'
import Faq from './components/sections/Faq.jsx'
import Community from './components/sections/Community.jsx'
import WhyHire from './components/sections/WhyHire.jsx'
import Contact from './components/sections/Contact.jsx'
import Footer from './components/layout/Footer.jsx'
import FloatingWhatsApp from './components/ui/FloatingWhatsApp.jsx'
import { useEffect } from 'react'
import { installMailtoFallback } from './utils/mailtoFallback.js'
import { initSmoothScroll } from './utils/smoothScroll.js'
import Cursor from './components/ui/Cursor.jsx'
import PenPath from './components/ui/PenPath.jsx'
import ZoomLightbox from './components/ui/ZoomLightbox.jsx'
import ResumeThanks from './components/ui/ResumeThanks.jsx'

export default function App() {
  useEffect(() => installMailtoFallback(), [])
  useEffect(() => initSmoothScroll(), [])
  return (
    <>
      <Cursor />
      <PenPath />
      <Header />
      <main id="main">
        <Hero />
        <ToolsStrip />
        <Work />
        <WorkCta />
        <WhyHire />
        <Testimonials />
        <HowIWork />
        <Services />
        <About />
        <Community />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <FloatingWhatsApp />
      <ZoomLightbox />
      <ResumeThanks />
    </>
  )
}
