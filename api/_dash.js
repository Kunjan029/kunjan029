// Look & feel of the private dashboard (api/stats.js). Rendering only: no data is read or changed here.
// Files starting with "_" in /api are not public routes.

const nf = (n) => Number(n || 0).toLocaleString('en-IN')

// Country code -> flag emoji
export const flag = (code) => (/^[A-Z]{2}$/.test(code) ? String.fromCodePoint(...[...code].map((c) => 127397 + c.charCodeAt(0))) : '🌐')

// Tiny trend line (no axes): values -> SVG
export const spark = (values, { color = 'var(--acc)' } = {}) => {
  const v = values.map((n) => Number(n) || 0)
  if (v.length < 2 || Math.max(...v) === 0) return '<svg class="spark spark--flat" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="30" x2="100" y2="30"/></svg>'
  const max = Math.max(...v)
  const pts = v.map((n, i) => [(i / (v.length - 1)) * 100, 30 - (n / max) * 26])
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  return `<svg class="spark" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true" style="--sc:${color}"><polygon points="0,32 ${line} 100,32"/><polyline points="${line}"/><circle cx="${pts.at(-1)[0]}" cy="${pts.at(-1)[1].toFixed(1)}" r="2.2"/></svg>`
}

// Ring gauge for a percentage
export const ring = (pct) => {
  const p = Math.max(0, Math.min(100, Number(pct) || 0))
  return `<svg class="ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18"/><circle class="ring__v" cx="22" cy="22" r="18" pathLength="100" stroke-dasharray="${p} 100"/></svg>`
}

// Change vs a previous number, as a chip
export const chip = (a, b, suffix = '') => {
  if (!b) return `<span class="chip chip--n">${a ? 'new' : '–'}</span>`
  const d = Math.round(((a - b) / b) * 100)
  if (d === 0) return `<span class="chip chip--n">no change${suffix}</span>`
  return `<span class="chip ${d > 0 ? 'chip--up' : 'chip--down'}">${d > 0 ? '▲' : '▼'} ${Math.abs(d)}%${suffix}</span>`
}

// 14-day bars: visitors (accent) and clicks (blue), with a tooltip and a clean scale
export const trend = (series, short) => {
  const top = Math.max(...series.map((s) => Math.max(s.v, s.c)), 1)
  const step = top <= 4 ? 1 : 10 ** Math.floor(Math.log10(top / 4))
  const nice = [1, 2, 2.5, 5, 10].map((m) => m * step).find((s) => top / s <= 4) || step * 10
  const max = Math.ceil(top / nice) * nice
  const ticks = Array.from({ length: max / nice + 1 }, (_, i) => i * nice)
  const cols = series.map((s, i) => {
    const today = i === series.length - 1
    return `<div class="tc__col${today ? ' is-today' : ''}" tabindex="0" aria-label="${short(s.d)}: ${s.v} visitors, ${s.c} clicks">
<div class="tc__bars"><i class="tc__v" style="--h:${(s.v / max) * 100}%"></i><i class="tc__c" style="--h:${(s.c / max) * 100}%"></i></div>
<span class="tc__d">${short(s.d).split(' ')[0]}${i === 0 || short(s.d).startsWith('1 ') ? `<small>${short(s.d).split(' ')[1]}</small>` : ''}</span>
<div class="tc__tip"><b>${short(s.d)}${today ? ' · today' : ''}</b><span><i class="k k--v"></i>${nf(s.v)} visitors</span><span><i class="k k--c"></i>${nf(s.c)} clicks</span></div></div>`
  }).join('')
  return `<div class="tc"><div class="tc__y">${ticks.slice().reverse().map((t) => `<span style="--p:${(t / max) * 100}">${nf(t)}</span>`).join('')}</div><div class="tc__plot">${ticks.map((t) => `<hr style="--p:${(t / max) * 100}">`).join('')}<div class="tc__cols">${cols}</div></div></div>`
}

export const CSS = `
:root{--bg:#09090b;--bg2:#0e0e11;--card:#111114;--card2:#16161a;--line:#232329;--line2:#2d2d35;--text:#f3f1ea;--mute:#a09e97;--dim:#6f6d68;--acc:#c6ff4d;--acc2:#8fcb2c;--blue:#7fb3ff;--down:#ff8a7a;--warn:#ffd166;--r:16px;color-scheme:dark}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:76px}
body{margin:0;background:radial-gradient(1100px 520px at 85% -120px,rgb(198 255 77/.07),transparent 60%),var(--bg);color:var(--text);font:14px/1.5 Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:inherit}:focus-visible{outline:2px solid var(--acc);outline-offset:2px;border-radius:6px}
.wrap{max-width:1240px;margin:0 auto;padding:0 20px 64px}
code{background:var(--card2);border:1px solid var(--line);border-radius:6px;padding:1px 6px;font-size:12px}
em{font-style:normal;color:var(--mute);font-size:12px;margin-left:6px}em.up{color:var(--acc)}em.down{color:var(--down)}

/* ---------- top bar ---------- */
.bar{position:sticky;top:0;z-index:20;background:rgb(9 9 11/.82);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.bar__in{max-width:1240px;margin:0 auto;padding:10px 20px;display:flex;align-items:center;gap:18px}
.brand{font:700 18px 'Space Grotesk',sans-serif;letter-spacing:-.01em;white-space:nowrap;text-decoration:none}.brand span{color:var(--acc)}
.nav{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;flex:1;min-width:0}.nav::-webkit-scrollbar{display:none}
.nav a{padding:7px 12px;border-radius:999px;color:var(--mute);text-decoration:none;font-weight:500;white-space:nowrap;transition:color .2s,background .2s}
.nav a:hover{color:var(--text)}.nav a.is-on{color:#0b0b0d;background:var(--acc)}
.live{display:flex;align-items:center;gap:10px;white-space:nowrap;color:var(--mute);font-size:12px}
.live__dot{width:8px;height:8px;border-radius:50%;background:var(--acc);box-shadow:0 0 0 0 rgb(198 255 77/.5);animation:pulse 2s infinite}
@keyframes pulse{70%{box-shadow:0 0 0 8px rgb(198 255 77/0)}100%{box-shadow:0 0 0 0 rgb(198 255 77/0)}}
.btn{font:inherit;font-weight:600;font-size:12px;color:var(--text);background:var(--card2);border:1px solid var(--line2);border-radius:999px;padding:7px 14px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:6px;transition:border-color .2s,color .2s}
.btn:hover{border-color:var(--acc);color:var(--acc)}

/* ---------- page head ---------- */
.head{padding:34px 0 22px;display:flex;flex-wrap:wrap;gap:12px 24px;align-items:flex-end;justify-content:space-between}
.head h1{font:700 clamp(28px,4vw,40px)/1.05 'Space Grotesk',sans-serif;letter-spacing:-.03em;margin:0}.head h1 span{color:var(--acc)}
.sub{color:var(--mute);font-size:13px;margin-top:8px;max-width:62ch}
.note{display:flex;gap:8px;align-items:center;color:var(--mute);font-size:12px;border:1px solid var(--line);border-radius:999px;padding:6px 12px;background:var(--card)}

/* ---------- sections ---------- */
.sec{margin-top:44px}
.sec__h{display:flex;align-items:baseline;gap:12px;margin:0 0 16px}
.sec__h h2{font:700 22px 'Space Grotesk',sans-serif;letter-spacing:-.02em;margin:0;text-transform:none;color:var(--text);display:block}
.sec__h p{margin:0;color:var(--mute);font-size:13px}
.grid{display:grid;gap:14px}
.card,.kpi{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:20px;min-width:0}
.card{transition:border-color .25s}.card:hover{border-color:var(--line2)}
h2{font:600 12px Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--mute);margin:0 0 16px;display:flex;justify-content:space-between;gap:12px;align-items:baseline}
h2 small{letter-spacing:0;text-transform:none;font-weight:400;font-size:12px;color:var(--dim);text-align:right}

/* ---------- hero numbers ---------- */
.hero{grid-template-columns:repeat(4,minmax(0,1fr))}
.big{position:relative;overflow:hidden;padding:20px 20px 0;display:flex;flex-direction:column;min-height:176px}
.big__l{color:var(--mute);font-size:12px;font-weight:500;letter-spacing:.04em}
.big__n{font:700 46px/1 'Space Grotesk',sans-serif;letter-spacing:-.04em;margin:10px 0 8px;color:var(--text);font-variant-numeric:tabular-nums}
.big__s{display:flex;align-items:center;gap:8px;color:var(--mute);font-size:12px;flex-wrap:wrap}
.big .spark{margin:auto -20px 0;width:calc(100% + 40px);height:54px;display:block}
.big--acc .big__n{color:var(--acc)}
.big--ring{flex-direction:row;align-items:center;gap:14px;padding-bottom:20px}.big--ring>div{min-width:0}.big--ring .big__l{display:block;white-space:nowrap}.big--ring .big__n{font-size:40px;margin:6px 0}
.ring{width:76px;height:76px;flex:none;transform:rotate(-90deg)}.ring circle{fill:none;stroke:var(--line2);stroke-width:4.5}.ring__v{stroke:var(--acc)!important;stroke-linecap:round}
.spark polygon{fill:var(--sc,var(--acc));opacity:.12}.spark polyline{fill:none;stroke:var(--sc,var(--acc));stroke-width:1.6;vector-effect:non-scaling-stroke;stroke-linejoin:round}.spark circle{fill:var(--sc,var(--acc))}.spark--flat line{stroke:var(--line2);stroke-width:1.5;vector-effect:non-scaling-stroke;stroke-dasharray:3 4}
.chip{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:600;padding:3px 8px;border-radius:999px;line-height:1.3}
.chip--up{color:#0b0b0d;background:var(--acc)}.chip--down{color:#2a0d09;background:var(--down)}.chip--n{color:var(--mute);background:var(--card2);border:1px solid var(--line2)}

.tiles{grid-template-columns:repeat(auto-fill,minmax(168px,1fr));margin-top:14px}
.kpi{padding:16px 18px}.kpi span{display:block;color:var(--mute);font-size:12px;font-weight:500}
.kpi b{display:block;font:700 28px/1.15 'Space Grotesk',sans-serif;margin:6px 0 2px;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.kpi small{color:var(--dim);font-size:12px;display:block;line-height:1.35}
.kpi.hot b{color:var(--acc)}

/* ---------- trend chart ---------- */
.tc{display:grid;grid-template-columns:auto 1fr;gap:10px;height:260px}
.tc__y{position:relative;width:34px}.tc__y span{position:absolute;right:0;bottom:calc(28px + (100% - 28px) * var(--p) / 100);transform:translateY(50%);font-size:11px;color:var(--dim)}
.tc__plot{position:relative;padding-bottom:28px}
.tc__plot hr{position:absolute;left:0;right:0;bottom:calc(28px + (100% - 28px) * var(--p) / 100);border:0;border-top:1px dashed var(--line);margin:0}
.tc__cols{position:absolute;inset:0 0 0 0;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px}
.tc__col{position:relative;display:flex;flex-direction:column;justify-content:flex-end;min-width:0;outline-offset:-2px}
.tc__bars{flex:1;display:flex;align-items:flex-end;justify-content:center;gap:3px;padding:0 2px;margin-bottom:28px}
.tc__bars i{flex:1;max-width:22px;height:max(var(--h),2px);border-radius:5px 5px 2px 2px;transition:filter .2s,transform .3s;transform-origin:bottom}
.tc__v{background:linear-gradient(var(--acc),var(--acc2))}.tc__c{background:linear-gradient(#a9cdff,#5f94e6)}
.tc__d{position:absolute;left:0;right:0;bottom:0;height:28px;text-align:center;color:var(--mute);font-size:11px;line-height:1.1;padding-top:6px}.tc__d small{display:block;color:var(--dim);font-size:10px}
.tc__col.is-today .tc__d{color:var(--acc);font-weight:600}
.tc__col:hover .tc__bars i,.tc__col:focus-visible .tc__bars i{filter:brightness(1.2)}
.tc__col::before{content:'';position:absolute;inset:0 0 28px;border-radius:8px;background:rgb(255 255 255/.03);opacity:0;transition:opacity .2s}.tc__col:hover::before,.tc__col:focus-visible::before{opacity:1}
.tc__tip{position:absolute;left:50%;bottom:calc(100% - 40px);transform:translate(-50%,6px);z-index:5;background:var(--card2);border:1px solid var(--line2);border-radius:10px;padding:8px 11px;display:grid;gap:3px;white-space:nowrap;font-size:12px;box-shadow:0 12px 30px rgb(0 0 0/.5);opacity:0;pointer-events:none;transition:opacity .15s,transform .15s}
.tc__tip b{font-weight:600}.tc__tip span{color:var(--mute);display:flex;gap:7px;align-items:center}
.tc__col:hover .tc__tip,.tc__col:focus-visible .tc__tip{opacity:1;transform:translate(-50%,0)}
.tc__col:nth-child(-n+2) .tc__tip{left:0;transform:translate(0,6px)}.tc__col:nth-child(-n+2):hover .tc__tip{transform:translate(0,0)}
.tc__col:nth-last-child(-n+2) .tc__tip{left:auto;right:0;transform:translate(0,6px)}.tc__col:nth-last-child(-n+2):hover .tc__tip{transform:translate(0,0)}
.k{width:9px;height:9px;border-radius:3px;display:inline-block}.k--v{background:var(--acc)}.k--c{background:var(--blue)}
.legend{display:flex;gap:16px;color:var(--mute);font-size:12px;text-transform:none;letter-spacing:0;font-weight:400}.legend span{display:flex;gap:6px;align-items:center}

/* ---------- lists & bars ---------- */
.hb{list-style:none;margin:0;padding:0;display:grid;gap:13px}
.hb li{position:relative;display:flex;justify-content:space-between;gap:12px;padding-bottom:8px}
.hb li:after{content:'';position:absolute;left:0;right:0;bottom:0;height:4px;border-radius:4px;background:var(--line)}
.hb li i{position:absolute;left:0;bottom:0;height:4px;width:var(--w);border-radius:4px;background:linear-gradient(90deg,var(--acc2),var(--acc));z-index:1;transform-origin:left;animation:grow .8s cubic-bezier(.2,.7,.2,1) both}
@keyframes grow{from{transform:scaleX(0)}}
.hb__k{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.hb__v{font-weight:600;white-space:nowrap;font-variant-numeric:tabular-nums}
.empty,.feed li.empty{display:block;color:var(--dim);margin:0;padding:14px;text-align:center;border:1px dashed var(--line2);border-radius:12px}
.dev{display:flex;gap:22px;align-items:center}
.donut{position:relative;width:132px;height:132px;border-radius:50%;flex:none;background:var(--donut);-webkit-mask:radial-gradient(circle 40px,transparent 98%,#000 100%);mask:radial-gradient(circle 40px,transparent 98%,#000 100%)}
.dev__c{position:absolute;inset:0;display:grid;place-content:center;text-align:center}
.dev ul{list-style:none;margin:0;padding:0;display:grid;gap:10px;flex:1}.dev li{display:flex;align-items:center;gap:9px;text-transform:capitalize}.dev li i{width:10px;height:10px;border-radius:3px}.dev li b{margin-left:auto;font-variant-numeric:tabular-nums}
.donutw{position:relative;flex:none}.donutw .dev__c{font:700 20px 'Space Grotesk',sans-serif}.donutw .dev__c small{font:400 11px Inter,sans-serif;color:var(--dim)}

/* ---------- tables ---------- */
.tblw{overflow-x:auto;scrollbar-width:thin;scrollbar-color:var(--line2) transparent}.scroll10{max-height:420px;overflow:auto}
.gt{width:100%;border-collapse:separate;border-spacing:0;font-size:13px}
.gt th{position:sticky;top:0;z-index:1;background:var(--card);color:var(--mute);font-weight:500;text-align:right;padding:8px 12px;white-space:nowrap;border-bottom:1px solid var(--line2);font-size:12px}
.gt th:first-child,.gt td:first-child{text-align:left}
.gt td{text-align:right;padding:11px 12px;border-bottom:1px solid var(--line);font-weight:600;font-variant-numeric:tabular-nums}.gt td:first-child{font-weight:500}
.gt tbody tr{transition:background .15s}.gt tbody tr:hover{background:var(--card2)}.gt tr:last-child td{border-bottom:0}

/* ---------- activity ---------- */
.tool{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:-4px 0 14px}
.pill{font:inherit;font-size:12px;font-weight:600;color:var(--mute);background:transparent;border:1px solid var(--line2);border-radius:999px;padding:6px 13px;cursor:pointer;transition:all .2s}
.pill:hover{color:var(--text);border-color:var(--mute)}.pill[aria-pressed=true]{color:#0b0b0d;background:var(--acc);border-color:var(--acc)}
.tool__n{margin-left:auto;color:var(--dim);font-size:12px}
.feed{list-style:none;margin:0;padding:0;max-height:560px;overflow:auto;scrollbar-width:thin;scrollbar-color:var(--line2) transparent}
.feed>li{display:grid;grid-template-columns:10px 96px 180px 1fr;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
.feed>li:last-child{border-bottom:0}.feed li i{width:8px;height:8px;border-radius:50%;background:var(--blue)}.feed li.click i{background:var(--acc)}
.feed>li.rv{grid-template-columns:10px 1fr;row-gap:2px}.feed>li.rv .f__t{color:var(--text);font-weight:600}.feed>li.rv .f__p,.feed>li.rv .f__w{grid-column:2}.f__t,.f__p{color:var(--mute);font-size:13px}.rv .f__w{display:block}.mute{color:var(--mute)}
.again{color:var(--acc);font-weight:600;margin-left:6px}
.dlink{color:var(--acc);font-weight:600;text-decoration:underline;text-underline-offset:3px}.dlink:hover{color:#fff}
.vg{display:block!important;padding:14px 0!important}.vg[hidden]{display:none!important}
.vg__h{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center}.vg__h .f__t{min-width:96px}.vg__id{font-size:13px}
.src{--c:var(--acc);font-size:11px;font-weight:600;letter-spacing:.02em;line-height:1;padding:4px 9px;border-radius:999px;color:var(--c);border:1px solid color-mix(in srgb,var(--c) 45%,transparent);background:color-mix(in srgb,var(--c) 12%,transparent)}.src--d{--c:var(--mute)}
.vg__n{margin-left:auto;font-size:12px;color:var(--mute)}.vg--act .vg__n{color:var(--acc);font-weight:600}
.vg__l{list-style:none;margin:10px 0 0 6px;padding:0 0 0 16px;border-left:2px solid var(--line);display:grid;gap:6px}
.vg__l li{display:flex;gap:12px;align-items:baseline;padding:0;border:0;font-size:14px;grid-template-columns:none;position:relative}
.vg__l li i{position:absolute;left:-22px;top:7px;width:8px;height:8px}.vg__l li.click .vt{color:var(--acc)}
.vt{color:var(--dim);font-size:12px;min-width:96px;font-variant-numeric:tabular-nums}

/* ---------- daily report ---------- */
.dpick{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:16px}.dform{margin:0}
.dpick input[type=date]{background:var(--bg2);color:var(--text);border:1px solid var(--line2);border-radius:10px;padding:8px 10px;font:inherit;color-scheme:dark;height:36px}
.dbtn{display:inline-grid;place-items:center;min-width:36px;height:36px;padding:0 12px;border:1px solid var(--line2);border-radius:10px;color:var(--text);text-decoration:none;background:var(--bg2);transition:border-color .2s}
.dbtn:hover{border-color:var(--acc)}.dbtn.is-off{opacity:.35;pointer-events:none}.dbtn--t{color:var(--acc);font-weight:600}
.dpick__l{color:var(--text);font-weight:500;margin-left:8px}
.dcards{grid-template-columns:repeat(auto-fill,minmax(14rem,1fr))}.dcards>*{min-width:0}
.dk{background:var(--bg2)}.dk--zero b{color:var(--dim)!important}.dk--wide{grid-column:1/-1}.dk{overflow:hidden}
.dk__l{list-style:none;margin:10px 0 0;padding:10px 0 0;border-top:1px solid var(--line);display:grid;gap:6px;min-width:0}
.dk__l li{display:flex;justify-content:space-between;gap:8px;font-size:13px;align-items:baseline}
.dk__l li span{flex:1;min-width:0;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dk__l em{flex:0 0 auto;min-width:1.6em;text-align:right;margin:0;color:var(--acc);font-weight:600}
.hours{display:flex;align-items:flex-end;gap:4px;height:80px;margin-top:12px}
.hours i{flex:1;height:max(var(--h),5%);border-radius:4px 4px 2px 2px;background:linear-gradient(var(--acc),var(--acc2));opacity:.9;transition:filter .2s}.hours i:hover{filter:brightness(1.25)}
.hours__l{display:flex;justify-content:space-between;color:var(--dim);font-size:11px;margin-top:6px}

/* ---------- layout helpers ---------- */
.g2{grid-template-columns:1fr 1fr}.g3{grid-template-columns:repeat(3,minmax(0,1fr))}.g21{grid-template-columns:minmax(0,2fr) minmax(0,1fr)}
.mt{margin-top:14px}
.foot{margin-top:56px;padding-top:20px;border-top:1px solid var(--line);color:var(--dim);font-size:12px;display:flex;flex-wrap:wrap;gap:6px 20px;justify-content:space-between}

@media(max-width:1020px){.hero{grid-template-columns:repeat(2,minmax(0,1fr))}.g3{grid-template-columns:1fr 1fr}.g21,.g2{grid-template-columns:1fr}}
@media(max-width:700px){
  .wrap,.bar__in{padding-left:14px;padding-right:14px}.bar__in{flex-wrap:wrap;gap:8px 12px}.nav{order:3;flex-basis:100%}.live .live__t{display:none}
  html{scroll-padding-top:116px}.head{padding-top:22px}.sec{margin-top:34px}
  .hero{gap:10px}.big--ring{grid-column:1/-1;min-height:0}.big{min-height:150px;padding:16px 16px 0}.big__n{font-size:36px}.big .spark{margin:auto -16px 0;width:calc(100% + 32px);height:44px}
  .g3{grid-template-columns:1fr}.card,.kpi{padding:16px}.tc{height:220px}
  .tc__d small{display:none}.tc__col:nth-child(odd) .tc__d>:not(small){visibility:hidden}.tc__col:nth-child(odd).is-today .tc__d>:not(small){visibility:visible}
  .feed>li{grid-template-columns:10px 1fr}.feed>li .f__p,.feed>li .f__w{grid-column:2}.vg__n{margin-left:0;flex-basis:100%}
  .dev{flex-direction:column;align-items:flex-start}.sec__h{flex-direction:column;gap:2px}
}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
`

// Small client script: active section in the nav, activity filter, auto refresh that pauses while you are away
export const SCRIPT = `
(() => {
  const links = [...document.querySelectorAll('.nav a')]
  const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]))
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { links.forEach((a) => a.classList.remove('is-on')); map.get(e.target.id)?.classList.add('is-on') } })
  }, { rootMargin: '-30% 0px -60% 0px' })
  map.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el) })

  const pills = [...document.querySelectorAll('[data-f]')]
  const items = [...document.querySelectorAll('#people .vg')]
  const out = document.getElementById('pcount')
  const apply = (f) => {
    let n = 0
    items.forEach((li) => {
      const show = f === 'all' || (f === 'click' && li.classList.contains('vg--act')) || (f === 'again' && li.querySelector('.again'))
      li.hidden = !show; if (show) n++
    })
    pills.forEach((p) => p.setAttribute('aria-pressed', String(p.dataset.f === f)))
    if (out) out.textContent = n + ' of ' + items.length + ' people'
  }
  pills.forEach((p) => p.addEventListener('click', () => apply(p.dataset.f)))
  apply('all')

  const at = document.getElementById('upd')
  const t0 = Date.now(), EVERY = 120
  const tick = () => {
    const left = Math.max(0, EVERY - Math.round((Date.now() - t0) / 1000))
    if (at) at.textContent = 'next refresh in ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0')
    if (left === 0 && document.visibilityState === 'visible') location.reload()
  }
  setInterval(tick, 1000); tick()
})()
`
