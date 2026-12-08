// Entry for the static blog pages: site styles, blog styles, and the same analytics as the main site.
import '../styles/index.css'
import './blog.css'
import { initClarity } from '../utils/clarity.js'
import { initTrack, trackEvent } from '../utils/track.js'

initClarity()
initTrack()

// Name the blog's own buttons in the dashboard, e.g. "blog: whatsapp"
document.querySelectorAll('[data-blog-cta]').forEach((a) => a.addEventListener('click', () => trackEvent(`blog: ${a.dataset.blogCta}`)))
document.getElementById('year')?.replaceChildren(String(new Date().getFullYear()))
