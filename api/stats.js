import { configured, redis } from './_redis.js'
import { isConversion, TIME_BUCKETS, SECTION_ORDER, SCANNER_PLACE } from './_metrics.js'
import { CSS, SCRIPT, flag, spark, ring, chip, trend } from './_dash.js'

// Private dashboard: /api/stats?key=YOUR_STATS_KEY  (STATS_KEY is set in Vercel's Environment Variables)
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const strMap = (a) => { const o = {}; for (let i = 0; i + 1 < (a || []).length; i += 2) o[a[i]] = a[i + 1]; return o } // text values (pairs() turns values into numbers)
const pairs = (flat) => {
  const out = []
  for (let i = 0; i < (flat || []).length; i += 2) out.push([flat[i], Number(flat[i + 1])])
  return out.sort((a, b) => b[1] - a[1])
}
const istDay = (offset = 0) => new Date(Date.now() + 19800000 - offset * 86400000).toISOString().slice(0, 10)
const ist = (ms) => new Date(Number(ms) + 19800000).toISOString().slice(5, 16).replace('T', ' ')
const short = (day) => { const d = new Date(day + 'T00:00:00Z'); return `${d.getUTCDate()} ${d.toLocaleString('en', { month: 'short', timeZone: 'UTC' })}` }
const num = (n) => Number(n || 0).toLocaleString('en-IN')
const COUNTRY = { IN: 'India', US: 'United States', GB: 'United Kingdom', AE: 'UAE', CA: 'Canada', AU: 'Australia', DE: 'Germany', SG: 'Singapore', NL: 'Netherlands', FR: 'France' }
const DAYS = 14

const hbars = (list, { n = 8, total, fmt = (k) => k } = {}) => {
  const rows = list.slice(0, n)
  if (!rows.length) return '<p class="empty">No data yet</p>'
  const max = Math.max(...rows.map((r) => r[1]), 1)
  return `<ul class="hb">${rows.map(([k, v]) => `<li><span class="hb__k">${esc(fmt(k))}</span><span class="hb__v">${num(v)}${total ? `<em>${Math.round((v / total) * 100)}%</em>` : ''}</span><i style="--w:${Math.max(3, (v / max) * 100)}%"></i></li>`).join('')}</ul>`
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Robots-Tag', 'noindex')
  const key = process.env.STATS_KEY
  if (!key || !configured()) return res.status(503).send('Stats not configured.')
  if (req.query?.key !== key) return res.status(401).send('Not allowed.')
  try {
    const today0 = istDay()
    const sel = /^\d{4}-\d{2}-\d{2}$/.test(String(req.query?.date || '')) && req.query.date <= today0 ? req.query.date : today0 // day shown in the daily report
    const dayKeys = Array.from({ length: DAYS }, (_, i) => istDay(DAYS - 1 - i))
    const r = await redis([
      ['GET', 'visits:total'], ['HGETALL', 'visits:days'], ['HGETALL', 'visits:country'], ['HGETALL', 'visits:city'],
      ['HGETALL', 'visits:ref'], ['HGETALL', 'visits:device'], ['HGETALL', 'clicks:total'], ['HGETALL', 'sections:total'],
      ['LRANGE', 'events', 0, 199], ['HGETALL', 'visitors:count'], ['HGETALL', 'visitors:city'],
      ...dayKeys.map((d) => ['HGETALL', `clicks:${d}`]),
      ['HGETALL', `vd:${sel}`], ['HGETALL', `cd:${sel}`], ['HGETALL', `hd:${sel}`], ['HGETALL', `clicks:${sel}`], ['HGET', 'visits:days', sel], ['HGETALL', 'visitors:first'], ['HGETALL', 'visitors:last'],
      ...dayKeys.map((d) => ['HGETALL', `vd:${d}`]),
      ['HGETALL', 'clicks:ref'], ['HGETALL', 'conv:visitors'], ['HGETALL', 'conv:ref'], ['GET', 'time:sum'], ['GET', 'time:n'], ['HGETALL', 'time:buckets'], ['HGETALL', 'sections:v2'], ['HGETALL', 'sections:v3'],
    ])
    let [vt, vd, vc, vcity, vref, vdev, clicks, sections, events, vcount, vcityMap, ...tail] = r.map((x) => x.result)
    const clicksByDay = tail.slice(0, DAYS)
    let [selVd, selCd, selHd, selClicks, selVisits, vFirst, vLast] = tail.slice(DAYS, DAYS + 7)
    const vdByDay = tail.slice(DAYS + 7, DAYS * 2 + 7)
    const [refClicksRaw, convVisRaw, convRefRaw, timeSum, timeN, timeBucketsRaw, secV2Raw, secV3Raw] = tail.slice(DAYS * 2 + 7)

    // ---------- Link scanners (LinkedIn/Outlook servers in Des Moines etc.) are removed from every number on this page ----------
    // New ones are no longer recorded (api/track.js); older ones are taken out here, so the stored data itself stays untouched.
    const flat = (list) => list.flatMap(([k, n]) => [k, String(n)])
    const scanIn = (raw) => pairs(raw).filter(([pl]) => SCANNER_PLACE.test(pl)).reduce((a, [, n]) => a + n, 0)
    const dropPlaces = (raw) => flat(pairs(raw).filter(([pl]) => !SCANNER_PLACE.test(pl)))
    const minus = (raw, sub) => flat(pairs(raw).map(([k, n]) => [k, Math.max(0, n - (sub[k] || 0))]).filter(([, n]) => n > 0))
    const scanAll = scanIn(vcity)
    vt = Math.max(0, (Number(vt) || 0) - scanAll)
    vc = minus(vc, { US: scanAll })
    vcity = dropPlaces(vcity)
    const scanDay = Object.fromEntries(dayKeys.map((d, i) => [d, scanIn(vdByDay[i])]))
    scanDay[sel] = scanIn(selVd)
    vd = minus(vd, scanDay)
    selVisits = Math.max(0, (Number(selVisits) || 0) - scanDay[sel])
    selVd = dropPlaces(selVd)
    const scanIds = new Set(Object.entries(strMap(vcityMap)).filter(([, pl]) => SCANNER_PLACE.test(pl)).map(([id]) => id))
    vcount = flat(pairs(vcount).filter(([id]) => !scanIds.has(id)))
    // Source, device and hour aren't stored per city, so scanner visits still in the activity log are taken out of those
    const scanRef = {}, scanDev = {}, scanHour = {}
    ;(events || []).forEach((e) => {
      const [t, pl, what = ''] = String(e).split('|')
      const m = SCANNER_PLACE.test(pl) && what.match(/^visit via (.+?) \((\w+)\)/)
      if (!m) return
      scanRef[m[1]] = (scanRef[m[1]] || 0) + 1
      scanDev[m[2]] = (scanDev[m[2]] || 0) + 1
      const at = new Date(Number(t) + 19800000)
      if (at.toISOString().slice(0, 10) === sel) scanHour[at.getUTCHours()] = (scanHour[at.getUTCHours()] || 0) + 1
    })
    vref = minus(vref, scanRef)
    vdev = minus(vdev, scanDev)
    selHd = minus(selHd, scanHour)

    // ---------- Burst bots: link checkers from cities not in the list above ----------
    // 2+ brand-new IDs from the same city and the same link within 3 minutes, none of them ever clicking or coming back
    // (e.g. 3 IDs from Dulles Town Center in one minute = an email/LinkedIn security scanner). Removed from every number too.
    const bev = (events || []).map((e) => { const [t, pl, what = ''] = String(e).split('|'); return { t: Number(t), pl, what, id: (what.match(/· ID (\w+)/) || [])[1] || '', ref: (what.match(/^visit via (.+?) \(/) || [])[1] || '', dev: (what.match(/^visit via .+? \((\w+)\)/) || [])[1] || '' } })
    const realIds = new Set(bev.filter((x) => x.id && (x.what.startsWith('clicked') || / · returning/.test(x.what))).map((x) => x.id))
    const fresh = bev.filter((x) => x.id && x.what.startsWith('visit') && !realIds.has(x.id) && !SCANNER_PLACE.test(x.pl) && !/^Unknown/.test(x.pl))
    const burstIds = new Set()
    fresh.forEach((a) => {
      const near = fresh.filter((b) => b.pl === a.pl && b.ref === a.ref && Math.abs(b.t - a.t) <= 180000)
      if (new Set(near.map((b) => b.id)).size >= 2) near.forEach((b) => burstIds.add(b.id))
    })
    if (burstIds.size) {
      const bRef = {}, bDev = {}, bHour = {}, bDay = {}, bCountry = {}, bCity = {}, bSelCity = {}
      const inc = (o, k) => { o[k] = (o[k] || 0) + 1 }
      fresh.filter((x) => burstIds.has(x.id)).forEach((x) => {
        const at = new Date(x.t + 19800000), d = at.toISOString().slice(0, 10)
        inc(bRef, x.ref); inc(bDev, x.dev); inc(bDay, d); inc(bCountry, x.pl.split(', ').pop()); inc(bCity, x.pl)
        if (d === sel) { inc(bSelCity, x.pl); inc(bHour, at.getUTCHours()) }
      })
      const nB = Object.values(bCity).reduce((a, n) => a + n, 0)
      vt = Math.max(0, (Number(vt) || 0) - nB)
      vc = minus(vc, bCountry); vcity = minus(vcity, bCity); vd = minus(vd, bDay)
      selVisits = Math.max(0, (Number(selVisits) || 0) - (bDay[sel] || 0)); selVd = minus(selVd, bSelCity)
      vref = minus(vref, bRef); vdev = minus(vdev, bDev); selHd = minus(selHd, bHour)
      vcount = flat(pairs(vcount).filter(([id]) => !burstIds.has(id)))
    }
    const visitsByDay = Object.fromEntries(pairs(vd))
    const series = dayKeys.map((d, i) => ({ d, v: visitsByDay[d] || 0, c: pairs(clicksByDay[i]).reduce((a, [, n]) => a + n, 0) }))
    const total = Number(vt) || 0
    const today = series[DAYS - 1].v
    const yest = series[DAYS - 2].v
    const week = series.slice(-7).reduce((a, s) => a + s.v, 0)
    const prevWeek = series.slice(0, 7).reduce((a, s) => a + s.v, 0)
    const clickMap = Object.fromEntries(pairs(clicks))
    const clicksToday = series[DAYS - 1].c
    const resume = clickMap['resume download'] || 0
    const sumWhere = (fn) => Object.entries(clickMap).reduce((a, [k, n]) => a + (fn(k) ? n : 0), 0)
    const waAll = sumWhere((k) => /whatsapp/.test(k) || k.startsWith('project cta:')) // every WhatsApp button, incl. project CTAs
    const contact = sumWhere(isConversion) // all "reached out" clicks: WhatsApp, email, let's talk, resume, brief


    const dev = pairs(vdev)
    const devTotal = dev.reduce((a, [, n]) => a + n, 0) || 1
    const colors = ['#C6FF4D', '#7fb3ff', '#ff9f6b']
    let acc = 0
    const donut = dev.length ? `conic-gradient(${dev.map(([, n], i) => { const s = acc; acc += (n / devTotal) * 100; return `${colors[i % 3]} ${s}% ${acc}%` }).join(',')})` : '#26262b'
    const legend = dev.map(([k, n], i) => `<li><i style="background:${colors[i % 3]}"></i>${esc(k)}<b>${Math.round((n / devTotal) * 100)}%</b></li>`).join('')

    const vis = pairs(vcount)
    const cityOf = strMap(vcityMap)
    const repeaters = vis.filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1])

    // Recent activity, one card per person (anonymous ID): everything that person did, in order
    const evs = (events || []).map((e) => {
      const [t, place, what = ''] = String(e).split('|')
      return { t, place, what, kind: what.startsWith('visit') ? 'visit' : 'click', id: (what.match(/· ID (\w+)/) || [])[1] || '' }
    })
    const people = new Map()
    const strays = []
    evs.forEach((ev) => { // newest first
      if (!ev.id) { strays.push(ev); return }
      if (!people.has(ev.id)) people.set(ev.id, { id: ev.id, place: ev.place, last: ev.t, list: [] })
      people.get(ev.id).list.push(ev)
    })
    const href = (d) => `?key=${encodeURIComponent(key)}&date=${d}`
    const firstOf = strMap(vFirst)
    const nice = (ev) => {
      if (ev.kind === 'visit') {
        const m = ev.what.match(/^visit via (.+?) \((\w+)\)(?: · ID \w+)?(?: · day (\d+))?/) || []
        return `Visited via ${m[1] || 'direct'}${m[2] ? ` (${m[2]})` : ''}`
      }
      const name = ev.what.replace(/^clicked /, '').replace(/ · ID \w+$/, '')
      return name.startsWith('project: ') ? `Opened project: ${name.slice(9)}` : `Clicked ${name}`
    }
    // Returning visit: "Visited again · previous visit on 2 Nov" (the day links to that day's report)
    const again = (ev) => {
      if (ev.kind !== 'visit' || !/ · returning/.test(ev.what)) return ''
      const prev = (ev.what.match(/ · prev (\d{4}-\d{2}-\d{2})/) || [])[1] || firstOf[ev.id] || ''
      return ` <b class="again">↺ Visited again${prev ? ` · previous visit on <a class="dlink" href="${href(prev)}#daily">${esc(short(prev))}</a>` : ''}</b>`
    }
    // Each line shows its own date (1 Dec 16:37), since one person's visits can be days apart
    const when = (t) => { const d = new Date(Number(t) + 19800000).toISOString().slice(0, 10); return `${short(d)} ${ist(t).slice(6)}` }
    const step = (ev) => `<li class="${ev.kind}"><i></i><span class="vt">${esc(when(ev.t))}</span><span>${esc(nice(ev))}${again(ev)}</span></li>`
    // Traffic source pill for each person: the ?ref= tag (eventverse, designcommunity...) or a clean name for the referrer domain
    const SRC = [
      [/linkedin|lnkd\.in/, 'LinkedIn', '#7fb3ff'], [/instagram/, 'Instagram', '#ff7ac6'], [/threads/, 'Threads', '#d9d9d9'],
      [/facebook|^fb$/, 'Facebook', '#6b9bff'], [/android\.gm|gmail|mail/, 'Gmail', '#ff9f6b'], [/google/, 'Google', '#ffd166'],
      [/reddit/, 'Reddit', '#ff8a5c'], [/whatsapp/, 'WhatsApp', '#5fe08a'], [/behance/, 'Behance', '#7fa6ff'], [/dribbble/, 'Dribbble', '#ff86b5'],
      [/^direct$/, 'Direct', ''],
    ]
    // Every source this person came from, newest first (before, only the oldest was shown, so a new share tag looked like it went under an old one)
    const pill = (raw) => {
      const [, label = raw, color = 'var(--acc)'] = SRC.find(([re]) => re.test(raw)) || []
      return `<span class="src${label === 'Direct' ? ' src--d' : ''}"${color ? ` style="--c:${color}"` : ''} title="Source: ${esc(raw)}">${esc(label)}</span>`
    }
    const srcOf = (pp) => [...new Set(pp.list.filter((x) => x.kind === 'visit').map((v) => (v.what.match(/^visit via (.+?) \(/) || [])[1] || 'direct'))].map(pill).join('')
    // Cloud data-centre cities: visits from here with no clicks are almost always link-preview scanners
    // (LinkedIn / Outlook / Teams from Des Moines, WhatsApp / Instagram / Facebook from Luleå etc.), not real people
    const SCANNER = SCANNER_PLACE
    const botTag = (pp, clicks) => !clicks && SCANNER.test(pp.place) ? '<span class="src src--d" title="Opened from a cloud server right after the link was shared: usually LinkedIn/Outlook/WhatsApp/Instagram checking the link, not a person">Likely link scanner</span>' : ''
    // Link scanners (cloud server, no clicks) are hidden from the activity list; totals are left unchanged
    const isScanner = (pp) => burstIds.has(pp.id) || (SCANNER.test(pp.place) && !pp.list.some((x) => x.kind === 'click'))
    const hiddenScanners = [...people.values()].filter(isScanner).length
    const personCards = [...people.values()].filter((pp) => !isScanner(pp)).slice(0, 40).map((pp) => {
      const clicks = pp.list.filter((x) => x.kind === 'click').length
      const visits = pp.list.length - clicks
      const chrono = [...pp.list].reverse()
      const sum = [visits ? `${visits} visit${visits > 1 ? 's' : ''}` : '', clicks ? `${clicks} click${clicks > 1 ? 's' : ''}` : 'no clicks'].filter(Boolean).join(' · ')
      return `<li class="vg${clicks ? ' vg--act' : ''}"><div class="vg__h"><span class="f__t">${esc(ist(pp.last))}</span><span class="f__p">${esc(pp.place)}</span><span class="vg__id">ID ${esc(pp.id)}</span>${srcOf(pp)}${botTag(pp, clicks)}<span class="vg__n">${sum}</span></div><ol class="vg__l">${chrono.map(step).join('')}</ol></li>`
    }).join('')
    const strayRows = strays.slice(0, 15).map((ev) => `<li class="click"><i></i><span class="f__t">${esc(ist(ev.t))}</span><span class="f__p">${esc(ev.place)}</span><span class="f__w">${esc(nice(ev))} · ID not saved</span></li>`).join('')
    const feed = ((personCards + strayRows) || '<li class="empty">No activity yet</li>')

    // Daily report for one chosen day (?date=YYYY-MM-DD): a card per metric, with the cities behind each number
    const CORE = [['resume download', 'Resume downloads'], ['whatsapp', 'WhatsApp (contact links)'], ['floating whatsapp', 'WhatsApp (floating button)'], ['sticky whatsapp', 'WhatsApp (mobile sticky bar)'], ['cta strip: whatsapp', 'CTA strip: WhatsApp'], ['cta strip: send a brief', 'CTA strip: Send a brief'], ['brief sent', 'Contact form sent'], ['linkedin', 'LinkedIn'], ['email', 'Email'], ["let's talk", "Let's talk"]]
    const clickCity = {}, projects = [], projCta = []
    pairs(selCd).forEach(([k, n]) => {
      const [nm, ...pl] = k.split('|'), place = pl.join('|')
      if (nm.startsWith('project: ')) projects.push([`${nm.slice(9)} · ${place}`, n])
      else if (nm.startsWith('project cta: ')) projCta.push([`${nm.slice(13)} · ${place}`, n])
      else (clickCity[nm] ||= []).push([place, n])
    })
    const cm = Object.fromEntries(pairs(selClicks))
    const sum = (l) => (l || []).reduce((a, [, n]) => a + n, 0)
    const dcard = (label, total, list, hot = true) => `<div class="kpi dk${hot ? ' hot' : ''}${total ? '' : ' dk--zero'}"><span>${esc(label)}</span><b>${num(total)}</b>${list.length ? `<ul class="dk__l">${list.slice(0, 6).map(([c, n]) => `<li><span>${esc(c)}</span><em>${num(n)}</em></li>`).join('')}</ul>` : `<small>${total ? 'city not recorded' : 'none'}</small>`}</div>`
    const extra = Object.keys(clickCity).filter((k) => !CORE.some(([c]) => c === k)).map((k) => [k, k.charAt(0).toUpperCase() + k.slice(1)])
    const hours = Object.fromEntries(pairs(selHd).map(([h, n]) => [Number(h), n]))
    const hmax = Math.max(1, ...Object.values(hours))
    const hourCard = Object.keys(hours).length ? `<div class="kpi dk dk--wide"><span>Visitors by hour (IST) · busiest: ${Object.entries(hours).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([h]) => `${h}:00`).join(', ')}</span><div class="hours">${Array.from({ length: 24 }, (_, h) => `<i title="${h}:00 · ${hours[h] || 0} visitors" style="--h:${((hours[h] || 0) / hmax) * 100}%"></i>`).join('')}</div><div class="hours__l"><span>12am</span><span>6am</span><span>12pm</span><span>6pm</span><span>11pm</span></div></div>` : ''
    const selVisitsN = Number(selVisits) || 0
    const addDay = (d, n) => new Date(new Date(d + 'T00:00:00Z').getTime() + n * 86400000).toISOString().slice(0, 10)
    // Returning visitors: first day each ID was seen (falls back to the oldest event we still have); the day links to that day's report
    const lastOf = strMap(vLast)
    const oldestEv = {}
    evs.forEach((ev) => { if (ev.kind === 'visit' && ev.id) oldestEv[ev.id] = new Date(Number(ev.t) + 19800000).toISOString().slice(0, 10) })
    const dayLink = (d) => (d ? `<a class="dlink" href="${href(d)}#daily">${esc(short(d))}</a>` : '<span class="mute">before tracking</span>')
    const repeatList = repeaters.slice(0, 15).map(([id, n]) => {
      const first = firstOf[id] || oldestEv[id] || ''
      const last = lastOf[id] || ''
      return `<li class="click rv"><i></i><span class="f__t">ID ${esc(id)}</span><span class="f__p">${esc(cityOf[id] || '')}</span><span class="f__w"><b>${num(n)}</b> days · first came ${dayLink(first)}${last && last !== first ? ` · last ${dayLink(last)}` : ''}</span></li>`
    }).join('') || '<li class="empty">No one has come back yet</li>'
    const selLabel = new Date(sel + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    const daily = `<div class="dpick"><a class="dbtn" href="${href(addDay(sel, -1))}" aria-label="Previous day">‹</a>
<form method="get" class="dform"><input type="hidden" name="key" value="${esc(key)}"><input type="date" name="date" value="${sel}" max="${today0}" onchange="this.form.submit()"><noscript><button>Go</button></noscript></form>
<a class="dbtn${sel >= today0 ? ' is-off' : ''}" href="${sel >= today0 ? '#' : href(addDay(sel, 1))}" aria-label="Next day">›</a>
<a class="dbtn dbtn--t" href="${href(today0)}">Today</a><span class="dpick__l">${selLabel}</span></div>
<div class="grid dcards">${dcard('Visitors', selVisitsN, pairs(selVd))}${[...CORE, ...extra].map(([k, label]) => dcard(label, cm[k] || sum(clickCity[k]), clickCity[k] || [])).join('')}${dcard('Projects opened', sum(projects), projects)}${dcard('Project WhatsApp CTA', sum(projCta), projCta)}${hourCard}</div>`

    // ---------- Conversion rate: unique visitors who clicked WhatsApp / Email / Let's talk / Resume (or sent a brief) ----------
    const convIds = new Set(Object.keys(strMap(convVisRaw)))
    evs.forEach((ev) => { if (ev.kind === 'click' && ev.id && isConversion(ev.what.replace(/^clicked /, '').replace(/ · ID \w+$/, ''))) convIds.add(ev.id) }) // older clicks still in the activity log
    const uniq = vis.length
    const convRate = uniq ? (convIds.size / uniq) * 100 : 0
    const pct = (a, b) => (b ? `${(Math.round((a / b) * 1000) / 10).toLocaleString('en-IN')}%` : '–')

    // ---------- Time on page ----------
    const tN = Number(timeN) || 0
    const tAvg = tN ? Math.round((Number(timeSum) || 0) / tN) : 0
    const mmss = (sec) => (sec >= 60 ? `${Math.floor(sec / 60)}m ${String(sec % 60).padStart(2, '0')}s` : `${sec}s`)
    const tb = Object.fromEntries(pairs(timeBucketsRaw))
    const tbTotal = TIME_BUCKETS.reduce((a, [, l]) => a + Math.max(0, tb[l] || 0), 0)
    const tbMax = Math.max(1, ...TIME_BUCKETS.map(([, l]) => tb[l] || 0))
    const timeDist = TIME_BUCKETS.map(([, l]) => { const n = Math.max(0, tb[l] || 0); return `<li><span class="hb__k">${l}</span><span class="hb__v">${num(n)}<em>${tbTotal ? Math.round((n / tbTotal) * 100) : 0}%</em></span><i style="--w:${Math.max(3, (n / tbMax) * 100)}%"></i></li>` }).join('')


    // ---------- Traffic source (?ref=): visits, clicks, converted visitors ----------
    const refVisits = Object.fromEntries(pairs(vref))
    const refClicks = {}, refConvClicks = {}
    pairs(refClicksRaw).forEach(([k, n]) => { const [r, ...nm] = k.split('|'); refClicks[r] = (refClicks[r] || 0) + n; if (isConversion(nm.join('|'))) refConvClicks[r] = (refConvClicks[r] || 0) + n })
    const refConv = Object.fromEntries(pairs(convRefRaw))
    const refRows = [...new Set([...Object.keys(refVisits), ...Object.keys(refClicks)])]
      .sort((a, b) => (refVisits[b] || 0) - (refVisits[a] || 0) || (refClicks[b] || 0) - (refClicks[a] || 0))
      .slice(0, 15)
      .map((r) => `<tr><td>${esc(r)}</td><td>${num(refVisits[r])}</td><td>${num(refClicks[r])}</td><td>${num(refConvClicks[r])}</td><td>${num(refConv[r])}</td><td>${pct(refConv[r] || 0, refVisits[r] || 0)}</td></tr>`).join('')

    // ---------- CTA performance ----------
    const ctaList = [
      ['CTA strip: WhatsApp', clickMap['cta strip: whatsapp']], ['CTA strip: Send a brief', clickMap['cta strip: send a brief']],
      ['Mobile sticky bar', clickMap['sticky whatsapp']], ['Floating button (desktop)', clickMap['floating whatsapp']],
      ['Contact / header WhatsApp links', clickMap.whatsapp], ['Contact form sent', clickMap['brief sent']],
    ].map(([k, v]) => [k, v || 0])
    const projCtaAll = pairs(clicks).filter(([k]) => k.startsWith('project cta: ')).map(([k, n]) => [k.slice(13), n])

    const nowIst = new Date(Date.now() + 19800000).toISOString().slice(0, 16).replace('T', ' ')
    const bigCard = (label, value, foot, sp, cls = '') => `<div class="card big ${cls}"><span class="big__l">${label}</span><b class="big__n">${value}</b><div class="big__s">${foot}</div>${sp}</div>`
    const tile = (label, value, sub, hot) => `<div class="kpi${hot ? ' hot' : ''}"><span>${label}</span><b>${value}</b><small>${sub || ''}</small></div>`
    const devTotalN = dev.reduce((a, [, n]) => a + n, 0)
    const clicksYest = series[DAYS - 2].c
    const sec = (id, title, blurb, body) => `<section class="sec" id="${id}"><div class="sec__h"><h2>${title}</h2>${blurb ? `<p>${blurb}</p>` : ''}</div>${body}</section>`
    const noData = (txt) => `<p class="empty">${txt}</p>`
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    return res.status(200).send(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Dashboard · Kunjan Atara</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>${CSS}</style>
<body style="--donut:${donut}">
<div class="bar"><div class="bar__in">
<a class="brand" href="#overview">Kunjan<span>.</span> <span style="color:var(--mute);font-weight:500">dashboard</span></a>
<nav class="nav" aria-label="Sections"><a href="#overview" class="is-on">Overview</a><a href="#audience">Audience</a><a href="#engagement">Engagement</a><a href="#daily">Daily report</a><a href="#people">People</a></nav>
<div class="live"><i class="live__dot" aria-hidden="true"></i><span class="live__t">Live · ${nowIst} IST · <span id="upd"></span></span><button type="button" class="btn" onclick="location.reload()">↻ Refresh</button></div>
</div></div>

<main class="wrap">
<div class="head"><div><h1>How your portfolio <span>is doing</span></h1><p class="sub">kunjan029.vercel.app · times in IST · one count per visitor per day. Add <code>?me=1</code> to the site URL once to hide your own visits.</p></div>
<span class="note" title="Link-preview bots (LinkedIn, WhatsApp, Outlook...) are removed from every number">🛡 Bots filtered${hiddenScanners ? ` · ${num(hiddenScanners)} hidden from activity` : ''}</span></div>

${sec('overview', 'Overview', 'Last 14 days, compared with the period before', `
<div class="grid hero">
${bigCard('Visitors today', num(today), `${chip(today, yest)}<span>${num(yest)} yesterday</span>`, spark(series.map((x) => x.v)), 'big--acc')}
${bigCard('Last 7 days', num(week), `${chip(week, prevWeek)}<span>vs ${num(prevWeek)} before</span>`, spark(series.map((x) => x.v)))}
${bigCard('Clicks today', num(clicksToday), `${chip(clicksToday, clicksYest)}<span>${num(clicksYest)} yesterday</span>`, spark(series.map((x) => x.c), { color: 'var(--blue)' }))}
<div class="card big big--ring">${ring(convRate)}<div><span class="big__l">Conversion rate</span><b class="big__n">${convRate.toFixed(1)}%</b><div class="big__s"><span>${num(convIds.size)} of ${num(uniq)} visitors reached out</span></div></div></div>
</div>
<div class="grid tiles">
${tile('Visitors · all time', num(total), 'unique per day')}
${tile('Returning visitors', num(repeaters.length), `of ${num(vis.length)} unique, came on 2+ days`, true)}
${tile('Resume downloads', num(resume), 'all time', true)}
${tile('Reached out', num(contact), 'WhatsApp, email, let\'s talk, resume, brief', true)}
${tile('WhatsApp', num(waAll), 'all WhatsApp buttons')}
${tile('Email', num(clickMap.email || 0), 'clicks · tracked from 20 Nov')}
${tile('LinkedIn', num(clickMap.linkedin || 0), 'clicks')}
${tile('Let\'s talk', num(clickMap["let's talk"] || 0), 'clicks')}
${tile('Avg. time on page', tN ? mmss(tAvg) : '–', `${num(tN)} timed visits, from 20 Nov`)}
${tile('Reached out / 100 visits', total ? Math.round((contact / total) * 100) : 0, 'conversion clicks ÷ visits')}
</div>
<div class="card mt"><h2>Visitors and clicks · last ${DAYS} days <span class="legend"><span><i class="k k--v"></i>Visitors</span><span><i class="k k--c"></i>Clicks</span></span></h2>${trend(series, short)}</div>`)}

${sec('audience', 'Audience', 'Who is visiting and where they come from', `
<div class="grid g2">
<div class="card"><h2>Where they came from <small>by source</small></h2>${hbars(pairs(vref), { n: 8, total })}</div>
<div class="card"><h2>Devices</h2><div class="dev"><div class="donutw"><div class="donut"></div><div class="dev__c">${num(devTotalN)}<small>visits</small></div></div><ul>${legend || '<li class="empty">No data yet</li>'}</ul></div></div>
</div>
<div class="grid g2 mt">
<div class="card"><h2>Countries</h2>${hbars(pairs(vc), { n: 8, total, fmt: (k) => `${flag(k)}  ${COUNTRY[k] || k}` })}</div>
<div class="card"><h2>Top cities</h2>${hbars(pairs(vcity), { n: 8, total })}</div>
</div>`)}

${sec('engagement', 'Engagement', 'What visitors do once they are on the site', `
<div class="grid g2">
<div class="card"><h2>What they clicked <small>all time</small></h2>${hbars(pairs(clicks), { n: 10 })}</div>
<div class="card"><h2>CTA buttons <small>clicks, all time</small></h2>${hbars(ctaList.filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]), { n: 8 }).replace('No data yet', 'No CTA clicks yet')}</div>
</div>
<div class="grid g2 mt">
<div class="card"><h2>Time on page <small>avg ${tN ? mmss(tAvg) : '–'}</small></h2>${tN ? `<ul class="hb">${timeDist}</ul>` : noData('No timed visits yet')}</div>
<div class="card"><h2>Project WhatsApp CTA <small>per project</small></h2>${hbars(projCtaAll, { n: 8 }).replace('No data yet', 'No project CTA clicks yet')}</div>
</div>
<div class="card mt"><h2>By traffic source <small>use links like kunjan029.vercel.app/?ref=linkedin · clicks by source counted from 20 Nov</small></h2>${refRows ? `<div class="tblw scroll10"><table class="gt"><thead><tr><th>Source</th><th>Visits</th><th>Clicks</th><th>Reached-out clicks</th><th>Converted visitors</th><th>Conversion</th></tr></thead><tbody>${refRows}</tbody></table></div>` : noData('No data yet')}</div>`)}

${sec('daily', 'Daily report', 'Pick any day to see the cities behind each number. City and hour data exists from 4 Nov; earlier days show totals only', `<div class="card">${daily}</div>`)}

${sec('people', 'People', 'Anonymous IDs, newest first', `
<div class="grid g21">
<div class="card"><h2>Recent activity <span class="legend"><span><i class="k k--c"></i>visit</span><span><i class="k k--v"></i>click</span></span></h2>
<div class="tool"><button type="button" class="pill" data-f="all" aria-pressed="true">Everyone</button><button type="button" class="pill" data-f="click" aria-pressed="false">Clicked something</button><button type="button" class="pill" data-f="again" aria-pressed="false">Came back</button><span class="tool__n" id="pcount"></span></div>
<ul class="feed">${feed}</ul></div>
<div class="card"><h2>Returning visitors <small>same network, different days</small></h2><ul class="feed">${repeatList}</ul></div>
</div>`)}

<div class="foot"><span>Data refreshes automatically every 2 minutes while this tab is open.</span><span>Private page · not indexed</span></div>
</main>
<script>${SCRIPT}</script>`)
  } catch {
    return res.status(500).send('Failed to load stats.')
  }
}
