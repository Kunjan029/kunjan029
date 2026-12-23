/*
  HOW TO ADD YOUR WORK
  1. Put image files in src/assets/projects/  (exact sizes: see src/assets/projects/README.md)
  2. Add an entry to RAW_PROJECTS below. The moment ONE real project exists, every placeholder
     disappears automatically, and filter chips with no projects hide themselves.

  {
    id: 'my-project',                 // REQUIRED  unique, no spaces
    title: 'Real Project Title',      // REQUIRED
    category: 'social-media',         // REQUIRED  social-media | carousel | thumbnails | amazon | e-commerce | advertising | photo-editing | ui-ux
    line: 'What it is, in one line',  // shown under the thumbnail, e.g. 'Amazon A+ content for a skincare brand'
    method: 'non-ai',                 // REQUIRED  non-ai | ai-assisted | ai  (how the work was made)
    size: 'feature',                  // optional, no longer needed: the grid now alternates 7/5 columns by itself
    images: [                         // REQUIRED  gallery shown in the popup, never cropped there
      img('my-project-1.jpg'),
      { src: img('my-project-2.jpg'), alt: 'Describe the image', caption: 'Optional caption' },
    ],

    // HOW THE POPUP PRESENTS IT (real-world context, original images only):
    //   social-media  -> Instagram-style post (several images = several posts, picked with 01 02 ...)
    //   carousel      -> Instagram-style carousel, slides in exactly the order of `images`
    //   e-commerce    -> format: 'listing' | 'detail' | 'gallery' | 'ad'   (default: gallery if 2+ images, else listing)
    //   advertising   -> format: 'hero-banner' | 'promo-banner' | 'display-ad' | 'social-ad' | 'poster'  (default 'poster')
    //   photo-editing -> compare: [{ before: img('a-before.jpg'), after: img('a-after.jpg') }]  (no `images` needed)
    // Add `presentation: 'viewer'` to any project to skip the context view and use the plain image viewer.

    // everything below is OPTIONAL and simply hidden when left out
    cover: img('my-project-cover.jpg'), // separate card image at the exact size ratio (default: first gallery image)
    fit: 'cover',                     // 'cover' fills the card (crops) | 'contain' shows the whole artwork
    focus: 'center top',              // which part stays visible when cover crops, e.g. 'left center'
    year: 2024,
    client: 'Client or brand name',   // only if you have permission to show it
    role: 'Design',                   // e.g. 'Design and art direction'
    tools: ['Photoshop', 'Illustrator'],
    tags: ['Instagram', 'Carousel'],  // up to 4 shown on the card
    description: 'One or two lines.', // shown on the card and in the popup
    details: 'Longer text for the popup. Separate paragraphs with a blank line.',
    link: 'https://...',              // shows a "View case study" button
  }
*/

const files = import.meta.glob('../assets/projects/*.{png,jpg,jpeg,webp,avif,svg,gif}', {
  eager: true,
  query: '?url',
  import: 'default',
})

// img('file.jpg') -> resolved URL of src/assets/projects/file.jpg
export const img = (name) => {
  const url = files[`../assets/projects/${name}`]
  if (!url && import.meta.env.DEV) console.warn(`[projects] Image not found in src/assets/projects/: ${name}`)
  return url
}

export const CATEGORIES = [
  { id: 'all', label: 'All Work' },
  { id: 'social-media', label: 'Social Media' },
  { id: 'carousel', label: 'Carousel Design' },
  { id: 'thumbnails', label: 'YT Thumbnails' },
  { id: 'amazon', label: 'Amazon Listings' },
  { id: 'e-commerce', label: 'E-commerce' },
  { id: 'advertising', label: 'Advertising' },
  { id: 'ui-ux', label: 'UI/UX' },
  { id: 'photo-editing', label: 'Photo Editing' }, // chip appears automatically once a project uses it
]

export const METHODS = [
  { id: 'all', label: 'All' },
  { id: 'non-ai', label: 'Non-AI Design' },
  { id: 'ai-assisted', label: 'AI-Assisted' },
  { id: 'ai', label: 'AI Design' },
]


// "How I solved it": a short, qualitative case study per project (problem / approach / outcome).
// Design-rationale only: no clients, numbers or results are claimed. Edit freely.
const STORIES = {
  'amazon-vitamin-c': {
    problem: 'Shoppers swipe through the images before they read a word. So the images have to answer what it is, whether it suits their skin, whether to trust it and how to use it.',
    approach: 'Gave each of the ten images one job, in the order a buyer would ask. The same sunlit scene, serif headline and line icons run through all of them, so the set reads as one listing.',
    outcome: 'Ten images, one question each. Select any image above to see the job it does.',
  },
  amazon: {
    problem: 'On Amazon, shoppers decide from the image stack before they read a word, so every image has to answer one question: what it does, what is inside, and how to use it.',
    approach: 'Planned the stack like a sales conversation: a clean main image, then one idea per infographic (benefits, key actives with percentages, texture, routine, how to apply). Kept one colour system and icon style per product so the whole listing reads as one family, and sized the text to stay readable on a phone.',
    outcome: 'Listing sets that explain the product in a quick swipe and look consistent across the whole skincare range.',
  },
  ecommerce: {
    problem: 'Online fashion and lifestyle stores need product posts that stop the scroll without every post looking like a different brand.',
    approach: 'Built one repeatable layout per brand: a clean product-first frame, a consistent type scale, and brand colours pulled from the product itself. Offers and prices sit in a fixed zone so shoppers always know where to look.',
    outcome: 'A cohesive feed that looks like one store, and a template the team can reuse for every new drop.',
  },
  gitex: {
    problem: 'A tech-expo campaign has to feel futuristic and credible at the same time, across many formats, on a short timeline.',
    approach: 'Set a single visual direction first (dark base, glowing accent, strong headline), then used AI to explore imagery quickly and designed the layout, typography and hierarchy by hand so every slide stays on message.',
    outcome: 'A consistent multi-slide set where AI speeds up exploration but the final decisions are design-led.',
  },
  'event-posters': {
    problem: 'Event posters compete with everything else on a phone screen and must communicate date, place and mood in a second.',
    approach: 'Led with one dominant visual and a high-contrast headline, kept details in a clear secondary tier, and used AI-assisted imagery to reach the right mood faster before refining it manually.',
    outcome: 'Posters that read instantly at thumbnail size and still hold up when opened full screen.',
  },
  carousel: {
    problem: 'Most carousels lose people after the first slide because every slide tries to say everything.',
    approach: 'Gave each slide one idea and one big line, kept a fixed header, slide counter and progress bar so the series feels like one piece, and used simple UI-style illustrations instead of stock photos. The colour flips on slide 7 to mark the key takeaway before the call to action.',
    outcome: 'A carousel that reads in seconds per slide, pulls people to the last slide, and ends with one clear ask.',
  },
  'carousel-interior': {
    problem: 'Most people think interior design is furniture and paint, so the studio needs to show the thinking behind it without turning the post into a lecture.',
    approach: 'Followed one decision, a kitchen countertop, through seven disciplines, with one short line per slide. Slides 3 and 4 join into a single wide kitchen view to pull the swipe, and dark, light and line-drawing slides alternate to keep the pace.',
    outcome: 'An 11-slide story that explains a big idea through one familiar object and closes with a clear call to action.',
  },
  'youtube-thumbnails': {
    problem: 'A thumbnail is seen small, next to a dozen others, so the topic and the tension have to land before the title is read.',
    approach: 'Put large faces first, kept the text to a few big words, and used colour to split the two sides of the argument. Glow outlines and strong contrast keep the people separate from the background on a phone.',
    outcome: 'Thumbnails where the question is clear at a glance, even at small size.',
  },
  'republic-day': {
    problem: 'Festival posts all look alike; a national day needs to feel respectful and still stand out.',
    approach: 'Used the tricolour as the colour system, one strong central symbol, and generous space around the greeting so the message stays calm and legible.',
    outcome: 'A dignified, instantly recognisable greeting that fits the brand without shouting.',
  },
  festive: {
    problem: 'Festive posts land on days when every brand posts at once, so a greeting has to feel special and still look like the brand.',
    approach: 'Gave each festival its own palette and motifs, kept one clear focal element and short, centred text, and balanced the greeting against the decoration so neither fights for attention.',
    outcome: 'A set of festive posts that feel warm and celebratory while staying clean and readable on a small screen.',
  },
  navratri: {
    problem: 'Navratri creatives need energy and colour without becoming cluttered.',
    approach: 'Picked a vivid festive palette, framed the subject with traditional motifs, and kept text minimal and centred so the celebration feels rich but the greeting stays clear.',
    outcome: 'A festive post that feels warm and lively while remaining clean on a small screen.',
  },
  'travel-ad': {
    problem: 'A travel ad has to sell a feeling, not just a destination, in a single frame.',
    approach: 'Generated the scenery with AI, then composed it like an ad: clear focal point, headline placed in the calm area of the image, and a short call to action that is easy to find.',
    outcome: 'An aspirational ad where the visual draws attention and the offer is readable at a glance.',
  },
  banners: {
    problem: 'Sale banners get seconds of attention, and each one must carry an offer, a code and a button.',
    approach: 'Gave every banner one idea: a bold hero element (like the neon sign), the discount as the largest number, and the coupon and call to action on a clean dark ground for contrast.',
    outcome: 'Banners where the offer is understood first, with a clear next step.',
  },
  'ganesh-chaturthi': {
    problem: 'A religious festival post should feel devotional, not like a generic sale graphic.',
    approach: 'Centred the deity illustration, used warm gold and saffron tones, and kept the greeting simple and well spaced.',
    outcome: 'A respectful, polished greeting that fits comfortably in a brand feed.',
  },
  christmas: {
    problem: 'Christmas posts are everywhere; the brand needs a greeting that still feels its own.',
    approach: 'Kept to a restrained festive palette, one clear focal element, and balanced the greeting text against the decoration so neither fights for attention.',
    outcome: 'A clean seasonal post that feels festive without losing the brand look.',
  },
  'new-year': {
    problem: 'New Year posts need celebration and a premium feel at the same time.',
    approach: 'Used a black and gold palette, a mirror-ball detail inside the year number as the single highlight, and a calm script headline with a short wish below.',
    outcome: 'An elegant greeting that feels celebratory and upmarket.',
  },
  'independence-day': {
    problem: 'Independence Day posts often end up crowded with flags and clichés.',
    approach: 'Built the post around one illustrated scene on a soft tricolour wash, with a simple, well-spaced greeting underneath.',
    outcome: 'A patriotic post with character that stays easy to read.',
  },
  'product-retouching': {
    problem: 'Raw product photos look flat and inconsistent, which weakens trust on a store page.',
    approach: 'Cleaned the product, corrected colour and lighting, and placed it in a styled scene with soft shadows so it feels premium. Shown as before and after to make the difference clear.',
    outcome: 'Product shots that look consistent across a catalogue and ready for ads and listings.',
  },
  'wedding-photo-editing': {
    problem: 'Outdoor wedding photos come out of the camera with harsh sun, green colour casts and uneven skin tones, and each frame looks a little different.',
    approach: 'Balanced exposure and white balance, calmed the greens, kept skin tones warm and natural, and brought out the detail in the outfits and jewellery. Graded the set with one consistent look, with a black and white version where the moment suited it.',
    outcome: 'A soft, consistent album look that feels natural, not over-edited. Faces are blurred here to protect the couple\'s privacy.',
  },
  'photo-editing': {
    problem: 'Photos shot in imperfect light need to look natural, not over-edited.',
    approach: 'Worked on exposure, colour balance and detail first, then fine retouching, keeping the original character of the photo.',
    outcome: 'Clean, natural-looking results, shown side by side with the originals.',
  },
  'spotify-design-system': {
    problem: 'Interfaces drift apart as screens multiply unless the building blocks are defined once.',
    approach: 'Studied how a familiar product structures its UI, then defined reusable components, spacing and type styles so any new screen can be assembled from the same parts.',
    outcome: 'A small design system that keeps screens consistent and speeds up future design work.',
  },
  'all-veggies': {
    problem: 'A one-page site for fresh produce has to feel lively yet remain easy to scan.',
    approach: 'Used bold colour blocks, big type and a clear section order so the story flows from top to bottom, with hierarchy doing the guiding.',
    outcome: 'A vibrant landing page where the structure is obvious at a glance.',
  },
  'white-label': {
    problem: 'An e-commerce UI that must serve several brands cannot be hard-coded to one look.',
    approach: 'Designed it as components (colours, cards, forms, checkout steps) that can be re-themed, and mapped the full journey from signup to checkout.',
    outcome: 'A flexible, component-driven UI that scales across brands.',
  },
}

// What each Vitamin C listing image is there to do, shown under the image in the popup
const VITC_JOBS = [
  'Main image: the jar and the box on plain white, so the product is clear in search results.',
  'The summary: what it is, what it does and which skin types it suits, for people who stop at one image.',
  'Is it for me? Four skin concerns shown close up, so buyers can spot their own.',
  'Can I trust it? Formulation and safety points as five quick icons.',
  'How does it feel? Texture in three words, because nobody can touch it online.',
  'What makes it different: the two phases, introduced simply.',
  'The detail behind it: what is inside each phase.',
  'Ingredients, each with one line on what it does.',
  'How to use it, in four numbered steps.',
  'The close: the brand’s promise, with the pack in view.',
]

// Placeholder slots only: no real projects, clients or results are implied.
// `placeholderCount` just shows how many image slots the gallery will have.
const RAW_PROJECTS = [
  // ---- Real work. Client names stay out of the copy. Order = order on the page. ----
  // Top 6 (shown before "Show all work"): the work he sells most (e-commerce, Amazon listings, carousels, ads, social).
  {
    id: 'amazon-vitamin-c', title: 'Vitamin C Drop Gel', line: 'Vitamin C gel: Amazon listing images (main image, infographics, ingredients, how to use)', category: 'amazon', method: 'ai-assisted', fit: 'contain',
    tags: ['Amazon', 'Listing images', 'Skincare'],
    cover: img('amz-vitc-2.webp'),
    images: VITC_JOBS.map((caption, i) => ({ src: img(`amz-vitc-${i + 1}.webp`), caption })),
  },
  { id: 'ecommerce', title: 'Velor, Luxor & Veera', line: 'Launch visuals for three brand concepts: a watch, a perfume and a body lotion', category: 'e-commerce', method: 'non-ai', presentation: 'instagram', fit: 'contain', images: ['velor-1.webp', 'veera-1.webp', 'luxor-1.webp'].map((f) => img(f)) },
  // HIDDEN until the studio replies. To show it again: move carousel-interior-*.webp from src/assets/projects-hidden/ to
  // src/assets/projects/ and uncomment this entry.
  // {
  //   id: 'carousel-interior', title: 'What Is Interior Design?', line: '11-slide Instagram carousel for an interior design studio, made as a design test', category: 'carousel', method: 'ai-assisted', fit: 'contain',
  //   tags: ['Instagram', 'Carousel', 'Interior design'],
  //   images: Array.from({ length: 11 }, (_, i) => img(`carousel-interior-${i + 1}.webp`)),
  // },
  {
    id: 'carousel', title: 'Stop Posting Every Day', line: '8-slide Instagram carousel on social media strategy', category: 'carousel', method: 'non-ai', fit: 'contain',
    tags: ['Instagram', 'Carousel'],
    cover: img('carousel-posting-4.webp'), // strongest hook slide as the card image; the popup still starts at slide 1
    images: Array.from({ length: 8 }, (_, i) => img(`carousel-posting-${i + 1}.webp`)),
  },
  {
    id: 'youtube-thumbnails', title: 'Who’s Right?', line: 'YouTube thumbnails for a crypto news channel, made as a design test', category: 'thumbnails', method: 'non-ai', presentation: 'viewer', fit: 'contain', wide: true,
    tags: ['YouTube', 'Thumbnails'],
    images: Array.from({ length: 3 }, (_, i) => img(`yt-thumb-${i + 1}.webp`)),
  },
  {
    id: 'banners', title: 'Neon Sign Sale', line: 'Three sale banners for a custom neon sign store, each built around one offer and one coupon code', category: 'advertising', method: 'non-ai', presentation: 'instagram', format: 'display-ad', fit: 'contain',
    images: ['banners-1.jpg', 'banners-2.jpg', 'banners-3.jpg'].map((f) => img(f)),
  },
  {
    id: 'festive', title: 'Navratri to New Year', line: 'Festive social media posts for brands: Navratri, Ganesh Chaturthi, Independence Day, Republic Day, Christmas, New Year', category: 'social-media', method: 'non-ai',
    tags: ['Instagram', 'Festive', 'Social media'],
    images: [
      { src: img('keroluxe-festive-2.webp'), caption: 'Navratri' },
      { src: img('festive-1.webp'), caption: 'Ganesh Chaturthi' },
      { src: img('festive-4.jpg'), caption: 'Independence Day' },
      { src: img('keroluxe-festive-1.webp'), caption: 'Republic Day' },
      { src: img('festive-2.webp'), caption: 'Christmas' },
      { src: img('festive-3.jpg'), caption: 'New Year' },
    ],
  },
  // ---- After "Show all work" ----
  {
    id: 'amazon-acne-gel', title: 'Acne & Spot Gel', line: 'Acne and pigment gel: Amazon listing images (main image, infographics, ingredients, how to use)', category: 'amazon', method: 'ai-assisted', fit: 'contain',
    tags: ['Amazon', 'Listing images', 'Skincare'],
    cover: img('amz-acne-gel-2.webp'),
    images: Array.from({ length: 11 }, (_, i) => img(`amz-acne-gel-${i + 1}.webp`)),
  },
  {
    id: 'amazon-pigment-cream', title: 'Pigment Corrector Cream', line: 'Brightening cream: Amazon listing images (main image, infographics, ingredients, how to use)', category: 'amazon', method: 'ai-assisted', fit: 'contain',
    tags: ['Amazon', 'Listing images', 'Skincare'],
    cover: img('amz-pigment-2.webp'),
    images: Array.from({ length: 9 }, (_, i) => img(`amz-pigment-${i + 1}.webp`)),
  },
  {
    id: 'product-retouching', title: 'Product Retouching', line: 'Product photo retouching for e-commerce, before and after', category: 'photo-editing', method: 'non-ai', presentation: 'viewer', fit: 'contain', wide: true,
    images: ['retouching-1.jpg', 'retouching-2.jpg', 'retouching-3.jpg', 'retouching-4.jpg', 'retouching-5.jpg'].map((f) => img(f)),
  },
  {
    id: 'wedding-photo-editing', title: 'Wedding Photo Editing', line: 'Wedding photo colour grading and retouching, before and after (faces blurred for privacy)', category: 'photo-editing', method: 'non-ai', presentation: 'viewer', fit: 'contain',
    tags: ['Wedding', 'Colour grading', 'Retouching'],
    images: Array.from({ length: 5 }, (_, i) => img(`wedding-edit-${i + 1}.webp`)),
  },
  { id: 'amazon-a-plus', slot: true, title: 'Amazon A+ Content', line: 'Amazon A+ content for a skincare brand', category: 'e-commerce', method: 'non-ai', presentation: 'viewer', fit: 'contain', placeholderCount: 5, images: [] },
  {
    id: 'gitex', title: 'GITEX', line: 'Campaign creatives for the GITEX tech expo', category: 'advertising', method: 'ai-assisted', presentation: 'instagram', fit: 'contain',
    images: ['gitex-1.webp', 'gitex-2.webp', 'gitex-3.webp', 'gitex-4.webp', 'gitex-5.webp', 'gitex-6.webp'].map((f) => img(f)),
  },
  {
    id: 'amazon-kojithione', title: 'Kojithione-F Cream', line: 'Dark spot cream: Amazon listing images (main image, infographics, ingredients, how to use)', category: 'amazon', method: 'ai-assisted', fit: 'contain',
    tags: ['Amazon', 'Listing images', 'Skincare'],
    cover: img('amz-kojithione-2.webp'),
    images: Array.from({ length: 10 }, (_, i) => img(`amz-kojithione-${i + 1}.webp`)),
  },
  {
    id: 'event-posters', title: 'Event Posters', line: 'Social media posters for events', category: 'social-media', method: 'ai-assisted',
    images: ['event-posters-1.webp', 'event-posters-2.webp', 'event-posters-3.webp'].map((f) => img(f)),
  },
  {
    id: 'amazon-serum', title: 'Anti-Acne Serum', line: 'AHA serum: Amazon listing images (main image, infographics, ingredients, how to use)', category: 'amazon', method: 'ai-assisted', fit: 'contain',
    tags: ['Amazon', 'Listing images', 'Skincare'],
    cover: img('amz-serum-4.webp'),
    images: Array.from({ length: 7 }, (_, i) => img(`amz-serum-${i + 1}.webp`)),
  },
  {
    id: 'photo-editing', title: 'Photo Editing', line: 'Photo editing and colour correction, before and after', category: 'photo-editing', method: 'non-ai', presentation: 'viewer', fit: 'contain',
    images: ['photo-editing-1.webp', 'photo-editing-2.webp', 'photo-editing-3.webp'].map((f) => img(f)),
  },
  // ---- UI/UX (migrated from the Framer portfolio). Long pages: the card shows the top of the design, the popup scrolls the whole page ----
  {
    id: 'spotify-design-system', title: 'Spotify Design System', line: 'Reusable UI components, inspired by Spotify', category: 'ui-ux', method: 'non-ai', tall: true, fit: 'cover', focus: 'top',
    description: 'Reusable components, inspired by Spotify.',
    images: [img('uiux-spotify.webp')],
  },
  {
    id: 'all-veggies', title: 'All Veggies', line: 'One-page landing page UI for fresh produce', category: 'ui-ux', method: 'non-ai', tall: true, fit: 'cover', focus: 'top',
    description: 'A vibrant UI experiment inspired by veggies: one-page storytelling with bold structure and clear hierarchy.',
    images: [img('uiux-all-veggies.webp')],
  },
  {
    id: 'white-label', title: 'White Label', line: 'E-commerce UI from signup to checkout', category: 'ui-ux', method: 'non-ai', tall: true, fit: 'cover', focus: 'top',
    description: 'A bright, component-driven e-commerce UI covering the full journey from signup to checkout, built to scale across brands.',
    images: [img('uiux-white-label.webp')],
  },
  // ---- Placeholders (hidden automatically because real projects exist above) ----
  { id: 'placeholder-01', placeholder: true, placeholderCount: 3, title: 'Project Title 01', category: 'social-media', method: 'non-ai', size: 'feature', images: [] },
  { id: 'placeholder-02', placeholder: true, placeholderCount: 2, title: 'Project Title 02', category: 'e-commerce', method: 'non-ai', size: 'tall', images: [] },
  { id: 'placeholder-03', placeholder: true, title: 'Project Title 03', category: 'advertising', method: 'ai', size: 'small', images: [] },
  { id: 'placeholder-04', placeholder: true, title: 'Project Title 04', category: 'advertising', method: 'non-ai', size: 'wide', images: [] },
  { id: 'placeholder-05', placeholder: true, title: 'Project Title 05', category: 'social-media', method: 'ai', size: 'tall', images: [] },
  { id: 'placeholder-06', placeholder: true, title: 'Project Title 06', category: 'e-commerce', method: 'ai-assisted', size: 'feature', images: [] },
]

const ALT_KIND = {
  'social-media': 'social media post design',
  carousel: 'Instagram carousel design',
  thumbnails: 'YouTube thumbnail design',
  amazon: 'Amazon listing images',
  'e-commerce': 'e-commerce and Amazon product visual design',
  advertising: 'advertising creative design',
  'photo-editing': 'photo editing and retouching',
  'ui-ux': 'UI design',
}
const altBase = (p) => `${p.title}, ${ALT_KIND[p.category] || 'graphic design'} by Kunjan Atara`

/* ---------- Normalisation: components only ever see this clean shape ---------- */
const toImage = (v, fallbackAlt) => {
  if (!v) return null
  const o = typeof v === 'string' ? { src: v } : v
  return o.src ? { src: o.src, alt: o.alt || fallbackAlt, caption: o.caption || '' } : null
}

function normalize(p) {
  // Photo editing: each pair is shown side by side; the viewer gets them as original, edited, original, edited...
  const compare = (Array.isArray(p.compare) ? p.compare : [])
    .map((c, i) => {
      const before = toImage(c.before, `${altBase(p)}, original photo ${i + 1}`)
      const after = toImage(c.after, `${altBase(p)}, edited photo ${i + 1}`)
      return before && after ? { before: { ...before, caption: before.caption || 'Original' }, after: { ...after, caption: after.caption || 'Edited' } } : null
    })
    .filter(Boolean)
  const raw = compare.length ? compare.flatMap((c) => [c.before, c.after]) : Array.isArray(p.images) ? p.images : []
  const gallery = raw.map((v, i) => toImage(v, `${altBase(p)}, image ${i + 1}`)).filter(Boolean)
  const cover = toImage(p.cover, `${altBase(p)}, cover`) || (compare.length ? compare[0].after : null) || gallery[0] || null
  // A project with only a cover still gets a working one-image gallery in the popup
  const images = gallery.length ? gallery : cover ? [cover] : []
  return {
    ...p,
    compare,
    images,
    cover,
    fit: p.fit === 'contain' ? 'contain' : 'cover',
    focus: p.focus || 'center',
    tags: p.tags || [],
    tools: p.tools || [],
    story: p.story || STORIES[p.id] || (p.id.startsWith('amazon-') ? STORIES.amazon : null),
  }
}

// Development-only checks so a typo is caught immediately instead of silently misbehaving
function validate(list) {
  const seen = new Set()
  const cats = CATEGORIES.map((c) => c.id).filter((id) => id !== 'all')
  const methods = METHODS.map((m) => m.id).filter((id) => id !== 'all')
  list.forEach((p) => {
    const warn = (msg) => console.warn(`[projects] "${p.id || p.title || '?'}": ${msg}`)
    if (!p.id) warn('missing id')
    else if (seen.has(p.id)) warn('duplicate id')
    seen.add(p.id)
    if (!p.title) warn('missing title')
    if (!cats.includes(p.category)) warn(`category must be one of: ${cats.join(', ')}`)
    if (!methods.includes(p.method)) warn(`method must be one of: ${methods.join(', ')}`)
    if (!p.placeholder && !p.slot && !p.images.length) warn('no images found, check the file names in img()')
  })
}

// Empty SLOTS (A+ content, carousel) show as labelled image slots while you run `npm run dev`, and stay hidden on the
// live site until you add their images. Set this to true if you want the empty slots visible on the live site too.
const SHOW_EMPTY_SLOTS_LIVE = false
const showSlot = (p) => p.images.length > 0 || import.meta.env.DEV || SHOW_EMPTY_SLOTS_LIVE

const ALL = RAW_PROJECTS.map(normalize)
const REAL = ALL.filter((p) => !p.placeholder && (!p.slot || showSlot(p)))

export const HAS_REAL_WORK = REAL.length > 0
// As soon as one real project exists, every placeholder disappears automatically.
// Order on the page = order in RAW_PROJECTS above (strongest, most relevant work first).
export const PROJECTS = HAS_REAL_WORK ? REAL : ALL

if (import.meta.env.DEV) validate(ALL)
