// Shared by api/track.js (recording) and api/stats.js (dashboard)

// Clicks that count as "reached out" for the conversion rate: any WhatsApp button, email, Let's talk, resume, brief
export const isConversion = (n) =>
  /whatsapp/.test(n) || n.startsWith('project cta:') || ['email', "let's talk", 'resume download', 'cta strip: send a brief', 'brief sent'].includes(n)

// Time-on-page buckets: [upper limit in seconds, label]
export const TIME_BUCKETS = [[10, '0–10s'], [30, '10–30s'], [60, '30s–1m'], [180, '1–3m'], [600, '3–10m'], [Infinity, '10m+']]

// Page sections in their current order, for the scroll drop-off funnel (ids match src/utils/track.js)
export const SECTION_ORDER = [
  ['top', 'Hero (page loaded)'], ['work', 'Work'], ['cta', 'CTA strip'], ['why', 'Why hire me'], ['testimonials', 'Testimonials'],
  ['process', 'Process'], ['services', 'Services'], ['about', 'About'], ['contact', 'Contact'],
]

// Cloud data-centre cities (AWS/Microsoft/Google in Ashburn, Dulles, Sterling, Boardman...): LinkedIn / Outlook / Teams (mostly Microsoft, Des Moines) and WhatsApp / Instagram / Facebook
// (Meta: Luleå, Odense, Clonee, Prineville...) open every shared link from these servers to build the link preview.
// Not real people, so they are not recorded, and older ones are hidden on the dashboard.
export const SCANNER_PLACE = /^(?:(?:Des Moines|West Des Moines|Council Bluffs|Boydton|Ashburn|Dulles|Dulles Town Center|Sterling|Reston|Herndon|Chantilly|Manassas|Quincy|The Dalles|Santa Clara|San Jose|Boardman|Hillsboro|Umatilla|North Charleston|Moncks Corner|Lenoir|Prineville|Forest City|Altoona|Los Lunas|Papillion|Eagle Mountain|Mayes County|Pryor|Midlothian|Cheyenne|New Albany|Hilliard|Dublin), US|Lule(?:å|a), SE|Odense, DK|Clonee, IE|Hamina, FI|Eemshaven, NL|Middenmeer, NL|Saint-Ghislain, BE)$/
