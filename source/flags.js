// The flags of the marks panel's menu: one click gives the three marks a country's colours. Which colours those are is in lockdown_marks/settings.py.
//   node source/flags.js [country ...]   writes flag_<country>.png (120 x 80 for a place of 60 x 40) into the mod
// Every flag is drawn on 60 x 40. Coats of arms are a hint of the real ones: they are ten pixels high here.
const fs = require('fs'), path = require('path'), Q = require('./raster2'), W = 60, H = 40;
const rect = (x, y, w, h, c) => `<path d="M${x} ${y}h${w}v${h}h${-w}Z" fill="${c}"/>`, disc = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const across = (...c) => { let y = 0; const all = c.reduce((n, q) => n + (q[1] || 1), 0); return c.map((q) => { const [k, n] = Array.isArray(q) ? q : [q, 1], h = H * n / c.reduce((m, z) => m + (Array.isArray(z) ? z[1] : 1), 0), o = rect(0, y, W, h + .02, k); y += h; return o; }).join(''); };
const along = (...c) => { let x = 0; const all = c.reduce((m, z) => m + (Array.isArray(z) ? z[1] : 1), 0); return c.map((q) => { const [k, n] = Array.isArray(q) ? q : [q, 1], w = W * n / all, o = rect(x, 0, w + .02, H, k); x += w; return o; }).join(''); };
const star = (x, y, r, c, points = 5, inner = .382, turn = 0) => `<path d="${Array.from({ length: points * 2 }, (_, i) => { const a = -Math.PI / 2 + turn + i * Math.PI / points, q = i % 2 ? r * inner : r; return (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(3) + ' ' + (y + Math.sin(a) * q).toFixed(3); }).join('')}Z" fill="${c}"/>`;
// a cross with its upright nearer to the pole, as in the north
const nordic = (field, ...arms) => rect(0, 0, W, H, field) + arms.map(([w, c]) => rect(21.5 - w / 2, 0, w, H, c) + rect(0, 20 - w / 2, W, w, c)).join('');
const shield = (x, y, w, h, c, inside = '', edge = '') => { const d = `M${x - w / 2} ${y - h / 2}h${w}v${h * .5}q0 ${h * .32} ${-w / 2} ${h * .5}q${-w / 2} ${-h * .18} ${-w / 2} ${-h * .5}Z`, k = 'k' + Math.round((x * 7 + y) * 100); return `<path d="${d}" fill="${c}"/><clipPath id="${k}"><path d="${d}"/></clipPath><g clip-path="url(#${k})">${inside}</g>` + (edge ? `<path d="${d}" fill="none" stroke="${edge}" stroke-width=".9"/>` : ''); };
const union = (w, h) => { const r = '#c8102e', b = '#012169', l = Math.hypot(w, h), t = h / 40; return `<clipPath id="u${w}"><path d="M0 0H${w}V${h}H0Z"/></clipPath><g clip-path="url(#u${w})">${rect(0, 0, w, h, b)}<path d="M0 0L${w} ${h}M${w} 0L0 ${h}" stroke="#fff" stroke-width="${8 * t}"/>`
  + [[0, 0, 1], [w, h, 1], [w, 0, -1], [0, h, -1]].map(([x, y]) => { const dx = (w / 2 - x) / l * 2, dy = (h / 2 - y) / l * 2, s = 1.35 * t; return `<path d="M${x - dy * s} ${y + dx * s}L${w / 2 - dy * s} ${h / 2 + dx * s}" stroke="${r}" stroke-width="${2.7 * t}"/>`; }).join('')
  + `<path d="M${w / 2} 0V${h}M0 ${h / 2}H${w}" stroke="#fff" stroke-width="${13.4 * t}"/><path d="M${w / 2} 0V${h}M0 ${h / 2}H${w}" stroke="${r}" stroke-width="${8 * t}"/></g>`; };
const crescent = (x, y, r, c, back) => disc(x, y, r, c) + disc(x + r * .25, y, r * .8, back);

// drawn around 0, 0 and then put in its place; twin: the right half, and the same again as its mirror image
const at = (x, y, k, inside) => `<g transform="translate(${x} ${y}) scale(${k})">${inside}</g>`, twin = (d, c) => `<path d="${d}" fill="${c}"/><path d="${d}" fill="${c}" transform="scale(-1 1)"/>`;
const eagle = (x, y, k, c) => at(x, y, k, twin('M-.1 -6L1.300 -7.600L1.200 -10.400L2.600 -12.800L4.600 -13.600L6.200 -12.700L8.800 -11.400L6.200 -10.700L4.700 -9.200L4.500 -7.400L6 -6.800L9.200 -10.600L10.200 -8.700L13.600 -9.400L12.300 -6.800L15 -5.900L12.600 -4L14.600 -2L11.700 -1.100L12.900 1.600L9.800 1.300L10.200 4.300L7.300 3L6.800 5.600L4.900 4.600L5.300 6.400L8.300 7.600L10.300 6.900L9.700 8.900L11 10.200L8.300 10.300L6.900 11.800L6.300 9.600L3.700 8.400L5.800 12.200L3.300 11.800L2.700 14.200L1.200 12.900L0 15.400L-.1 15.400Z', c));
const patty = (x, y, k, c) => at(x, y, k, `<path d="M-1 -1L-1.700 -5H1.700L1 -1L5 -1.700V1.700L1 1L1.700 5H-1.700L-1 1L-5 1.700V-1.700Z" fill="${c}"/>`);
const crown = (x, y, k, c, gem = '') => at(x, y, k, `<path d="M-7 5L-8.600 -2.600L-4.800 .2L-3.600 -4.400L0 -1L3.600 -4.400L4.800 .2L8.600 -2.600L7 5Z" fill="${c}"/>` + [[-8.6, -3], [-3.6, -4.8], [3.6, -4.8], [8.6, -3]].map(([a, b]) => disc(a, b, 1.100, c)).join('') + rect(-.5, -5.400, 1, 4.600, c) + rect(-1.600, -4.300, 3.200, 1, c) + (gem ? rect(-6.400, 2.700, 12.800, 1, gem) : ''));

const FLAGS = {
  // the marks as they are in the game
  classic: rect(0, 0, W, H, '#18202d') + rect(0, 14.500, W, 11, '#33415a') + [13, 30, 47].map((x) => `<path d="M${x - 5} 11.500h10v17h-10Z" fill="#fff" stroke="#0d1420" stroke-width="2.400" stroke-linejoin="round" paint-order="stroke"/>` + rect(x - 5, 22, 10, 6.500, '#b9cbd9')).join(''),
  ro: along('#002b7f', '#fcd116', '#ce1126'),
  de: across('#000000', '#dd0000', '#ffce00'),
  at: across('#c8102e', '#ffffff', '#c8102e'),
  pl: across('#ffffff', '#dc143c'),
  fr: along('#0a3a8c', '#ffffff', '#e1000f'),
  be: along('#000000', '#fdda24', '#ef3340'),
  bg: across('#ffffff', '#00966e', '#d62612'),
  hr: across('#e4002b', '#ffffff', '#1a3e9c') + shield(30, 20, 13, 16, '#ffffff', Array.from({ length: 30 }, (_, i) => { const a = i % 5, b = Math.floor(i / 5); return (a + b) % 2 ? '' : rect(23.5 + a * 2.6, 12 + b * 2.7, 2.62, 2.72, '#e4002b'); }).join(''), '#c30024') + `<path d="M23.500 12L24.500 8.500L27 10L30 8L33 10L35.500 8.500L36.500 12Z" fill="#3f7fd0"/>`,
  cz: across('#ffffff', '#d7141a') + `<path d="M0 0L30 20L0 40Z" fill="#11457e"/>`,
  dk: nordic('#c8102e', [5.700, '#ffffff']),
  ee: across('#0072ce', '#000000', '#ffffff'),
  fi: nordic('#ffffff', [10.500, '#002f6c']),
  gr: Array.from({ length: 9 }, (_, i) => rect(0, i * H / 9, W, H / 9 + .02, i % 2 ? '#ffffff' : '#0d5eaf')).join('') + rect(0, 0, 22.2, 22.2, '#0d5eaf') + rect(8.900, 0, 4.440, 22.2, '#ffffff') + rect(0, 8.900, 22.2, 4.440, '#ffffff'),
  hu: across('#ce2939', '#ffffff', '#477050'),
  ie: along('#169b62', '#ffffff', '#ff883e'),
  it: along('#009246', '#ffffff', '#ce2b37'),
  lv: across(['#9e3039', 2], ['#ffffff', 1], ['#9e3039', 2]),
  lt: across('#fdb913', '#006a44', '#c1272d'),
  lu: across('#ea141d', '#ffffff', '#51adda'),
  md: along('#0046ae', '#ffd200', '#cc092f') + `<path d="M30 10.500q1.500 0 2 1.700l3.200 -1.200l3.300 1l-1.200 7l-3.300 4l1 4.500h-10l1 -4.500l-3.300 -4l-1.200 -7l3.300 -1l3.200 1.200q.5 -1.700 2 -1.700Z" fill="#a77b3b"/>` + shield(30, 19.500, 7, 9, '#cc092f', rect(26, 19.500, 8, 6, '#0046ae') + disc(30, 19.500, 2, '#ffd200')),
  nl: across('#ae1c28', '#ffffff', '#21468b'),
  no: nordic('#ba0c2f', [10, '#ffffff'], [5, '#00205b']),
  pt: along(['#046a38', 2], ['#da291c', 3]) + `<circle cx="24" cy="20" r="8.200" fill="none" stroke="#ffe900" stroke-width="2"/><path d="M15.800 20H32.200M24 11.800V28.200" stroke="#ffe900" stroke-width="1.300"/>` + shield(24, 20, 8.6, 10.6, '#da291c', rect(21.4, 14, 5.2, 10, '#ffffff') + rect(23, 16.300, 2, 5, '#003399')),
  rs: across('#c6363c', '#0c4076', '#ffffff') + `<path d="M22 8.500l1.500 -3l2.500 1.500l1.500 -2l1.500 2l2.500 -1.500l1.500 3Z" transform="translate(-5 0)" fill="#edb92e"/>` + shield(22.5, 18.5, 12, 16, '#c6363c', `<path d="M22.500 12q1 0 1.300 1.200l3.600 -.6l-1 6.400l-2.300 3h-3.200l-2.300 -3l-1 -6.400l3.600 .6q.3 -1.200 1.300 -1.200Z" fill="#ffffff"/>` + rect(21.6, 15, 1.8, 5, '#c6363c') + rect(20, 16.600, 5, 1.8, '#c6363c'), '#edb92e'),
  sk: across('#ffffff', '#0b4ea2', '#ee1c25') + shield(20, 20, 15.5, 19, '#ee1c25', disc(15.500, 29.500, 4, '#0b4ea2') + disc(24.500, 29.500, 4, '#0b4ea2') + disc(20, 28, 4.400, '#0b4ea2') + rect(19, 12, 2, 13, '#ffffff') + rect(16, 14, 8, 1.900, '#ffffff') + rect(14.800, 18, 10.400, 1.900, '#ffffff'), '#ffffff'),
  si: across('#ffffff', '#005da4', '#ed1c24') + shield(16, 13, 8.6, 11, '#005da4', `<path d="M10 17.500L13.500 12.800L14.600 13.800L16 10.500L17.400 13.800L18.500 12.800L22 17.500V20H10Z" fill="#ffffff"/><path d="M11 16.900q1.300 -.9 2.500 0t2.500 0t2.500 0t2.500 0" fill="none" stroke="#005da4" stroke-width=".8"/>`, '#ed1c24'),
  es: across(['#c60b1e', 1], ['#ffc400', 2], ['#c60b1e', 1]) + rect(12.200, 15, 1.700, 10.500, '#d9d4cc') + rect(22.100, 15, 1.700, 10.500, '#d9d4cc') + shield(18, 20.500, 7, 9, '#c60b1e', rect(18, 15, 4, 5.300, '#ffffff') + rect(14, 20.300, 4, 6, '#ffb400')) + rect(15, 13.700, 6, 1.900, '#c9971c'),
  se: nordic('#006aa7', [8, '#fecc02']),
  ch: rect(0, 0, W, H, '#da291c') + rect(26, 8, 8, 24, '#ffffff') + rect(18, 16, 24, 8, '#ffffff'),
  tr: rect(0, 0, W, H, '#e30a17') + crescent(22, 20, 10, '#ffffff', '#e30a17') + star(35.500, 20, 5, '#ffffff', 5, .382, -Math.PI / 2),
  ua: across('#0057b7', '#ffd700'),
  gb: union(60, 40),
  // the rest of Europe, and the countries at its edge
  al: rect(0, 0, W, H, '#f5000a') + eagle(30, 19.500, 1.160, '#000000'),
  ad: along(['#10069f', 8], ['#fedd00', 9], ['#d50032', 8]) + shield(30, 20.500, 13, 16, '#fedd00', rect(23, 12, 7, 8.500, '#d50032') + '<path d="M26.700 14L28.200 16.600V18.600H25.200V16.600Z" fill="#fedd00"/>' + [31, 33.2, 35.4].map((x) => rect(x, 12, 1.150, 8.500, '#d50032')).join('') + [24, 26, 28].map((x) => rect(x, 20.500, 1.050, 9, '#d50032')).join('') + rect(31.300, 22, 3.600, 1.700, '#d50032') + rect(31, 25, 3.200, 1.600, '#d50032'), '#9b6b1c'),
  am: across('#d90012', '#0033a0', '#f2a800'),
  az: across('#00b5e2', '#ef3340', '#509e2f') + crescent(27.500, 20, 5.100, '#ffffff', '#ef3340') + star(33.600, 20, 2.900, '#ffffff', 8, .56),
  by: across(['#ce1720', 2], ['#007c30', 1]) + rect(0, 0, 8.400, H, '#ffffff') + [0, 1, 2, 3].map((i) => { const y = 5 + i * 10; return `<path d="M4.200 ${y - 4.200}L7.300 ${y}L4.200 ${y + 4.200}L1.100 ${y}Z" fill="#ce1720"/><path d="M4.200 ${y - 1.700}L5.500 ${y}L4.200 ${y + 1.700}L2.900 ${y}Z" fill="#ffffff"/>`; }).join('') + [0, 1, 2, 3, 4].map((i) => `<path d="M0 ${i * 10 - 2.600}L1.900 ${i * 10}L0 ${i * 10 + 2.600}ZM8.400 ${i * 10 - 2.600}L6.500 ${i * 10}L8.400 ${i * 10 + 2.600}Z" fill="#ce1720"/>`).join(''),
  ba: rect(0, 0, W, H, '#002395') + '<path d="M13.500 0H53.500V40Z" fill="#fecb00"/>' + Array.from({ length: 9 }, (_, i) => star(7.200 + i * 5, i * 5 + .2, 2.900, '#ffffff')).join(''),
  cy: rect(0, 0, W, H, '#ffffff') + '<path d="M15.500 19.600L16 16.800L18.600 17.600L21.700 17.400L22.500 13.700L27 14.400L32 13.300L37 11L44.600 6.700L45 7.900L39.600 12.600L37.600 14.900L38.400 17.200L40 18.100L35.600 18.700L33.900 20.300L31.500 22.200L28.700 23.300L28.300 25.300L26.300 25.100L25.800 23.800L21.500 23.700L17.600 22.300Z" fill="#d57800"/>' + at(30, 26.500, 1, twin('M-.4 6.800Q7.500 7.200 12.200 .8L13 1.400Q8 8.300 -.4 7.900Z', '#4e5b31') + [[3.4, 5.6, 20], [6.6, 4.2, 5], [9.4, 1.8, -10], [5.6, 8.6, 75], [9.2, 6.6, 60], [12.2, 3.2, 45]].map(([x, y, a]) => [1, -1].map((m) => `<ellipse cx="0" cy="0" rx="1.050" ry="2.200" transform="scale(${m} 1) translate(${x} ${y}) rotate(${a})" fill="#4e5b31"/>`).join('')).join('')),
  ge: rect(0, 0, W, H, '#ffffff') + rect(26, 0, 8, H, '#ff0000') + rect(0, 16, W, 8, '#ff0000') + [[13, 8], [47, 8], [13, 32], [47, 32]].map(([x, y]) => patty(x, y, .9, '#ff0000')).join(''),
  is: nordic('#02529c', [8.900, '#ffffff'], [4.450, '#dc1e35']),
  kz: rect(0, 0, W, H, '#00abc2') + star(32, 15.500, 9.600, '#ffec2d', 24, .74) + `<circle cx="32" cy="15.500" r="6.600" fill="none" stroke="#00abc2" stroke-width=".9"/>` + '<path d="M15 17.500Q19 25.200 28.300 26.200Q30 23.600 32.600 23.900L34.400 25L33.600 26.400Q44.500 26 49 17.500Q48 29.500 35.400 30.200L36.200 34L32 32.300L27.800 34L28.600 30.200Q16 29.500 15 17.500Z" fill="#ffec2d" stroke="#00abc2" stroke-width=".8" paint-order="stroke"/>' + [0, 1, 2, 3, 4].map((i) => { const y = 4 + i * 8; return `<path d="M5 ${y - 3.700}L7.600 ${y}L5 ${y + 3.700}L2.400 ${y}Z" fill="#ffec2d"/><path d="M5 ${y - 1.500}L6.100 ${y}L5 ${y + 1.500}L3.900 ${y}Z" fill="#00abc2"/>`; }).join(''),
  xk: rect(0, 0, W, H, '#244aa5') + '<path d="M26.800 13.600L29.300 14L31.500 17L35.200 18.600L36.300 21L39.600 23L38.300 25.600L37 26.200L37.300 29.200L33.400 30.200L31.600 33L30.800 36.200L28.300 36L27.900 31.900L24.600 28.900L22.600 28.300L20.600 24.200L22.600 21.200L25.800 20.600L27.400 18Z" fill="#d0a650"/>' + Array.from({ length: 6 }, (_, i) => { const q = i - 2.5; return star(30 + q * 6, 6.900 + q * q * .46, 2.700, '#ffffff'); }).join(''),
  li: across('#002b7f', '#ce1126') + crown(16, 11, 1.050, '#ffd83d', '#b98a16'),
  mk: rect(0, 0, W, H, '#d82126') + '<path d="M26.700 0H33.300L26.700 40H33.300ZM0 15.600V24.400L60 15.600V24.400ZM0 0H9L51 40H60ZM60 0H51L9 40H0Z" fill="#f8e92e"/>' + disc(30, 20, 6.700, '#d82126') + disc(30, 20, 5.300, '#f8e92e'),
  mt: along('#ffffff', '#cf142b') + '<path d="M8 3.500H12V8H16.500V12H12V16.500H8V12H3.500V8H8Z" fill="#dfe2e4" stroke="#cf142b" stroke-width="1.100"/>' + disc(10, 10, 2.900, '#9da3a8') + disc(10, 10, 1.700, '#dfe2e4'),
  mc: across('#ce1126', '#ffffff'),
  me: rect(0, 0, W, H, '#ffbe00') + rect(2.200, 2.200, W - 4.400, H - 4.400, '#e00000') + eagle(30, 20.800, .96, '#ffbe00') + crown(30, 6.900, .42, '#ffbe00') + shield(30, 20.600, 6.800, 8.400, '#1f6fb5', rect(26, 22.200, 8, 5, '#5fa83c') + '<path d="M27.800 22.200Q28.700 19.300 32.200 20V22.200Z" fill="#ffbe00"/>'),
  ru: across('#ffffff', '#0039a6', '#d52b1e'),
  sm: across('#ffffff', '#5eb6e4') + '<path d="M22.600 13Q19.400 24.500 28.800 31.500M37.400 13Q40.600 24.500 31.200 31.500" fill="none" stroke="#3f7d3a" stroke-width="2.300" stroke-linecap="round"/>' + shield(30, 20.700, 11.600, 14.600, '#3a9fdb', '<path d="M22 29V25.200L26.300 21.500L28.300 23.300L30 20.600L31.700 23.300L33.700 21.500L38 25.200V29Z" fill="#3f8f3a"/>' + [[26.2, 18], [30, 16.6], [33.8, 18]].map(([x, y]) => rect(x - .9, y, 1.800, 4.600, '#ffffff') + rect(x - 1.300, y - .4, 2.600, 1.100, '#ffffff')).join(''), '#d9a520') + crown(30, 9.500, .62, '#e3ac2b', '#a8740f'),
  va: along('#fff000', '#ffffff') + [['#9aa4ad', -1], ['#e2a71e', 1]].map(([c, m]) => at(45, 22, 1, `<g transform="scale(${m} 1) rotate(38)"><path d="M0 -10.500V7" stroke="${c}" stroke-width="2.100"/><path d="M.8 -10.500h3.600v5h-3.600v-1.400h1.500v-2.100h-1.500Z" fill="${c}"/><circle cx="0" cy="9.300" r="2.500" fill="none" stroke="${c}" stroke-width="1.900"/></g>`)).join('') + '<path d="M45 22V34.500M45 22.500Q42 29 40.500 30.500M45 22.500Q48 29 49.500 30.500" fill="none" stroke="#b3202c" stroke-width="1.100" stroke-linecap="round"/><path d="M41.700 14.800Q40.300 6.600 45 4.300Q49.700 6.600 48.300 14.800Z" fill="#f3f1ea" stroke="#b9851a" stroke-width=".8"/>' + rect(41.500, 12.500, 7, 1.500, '#e2a71e') + rect(41.300, 9.600, 7.400, 1.400, '#e2a71e') + rect(42.400, 6.900, 5.200, 1.300, '#e2a71e') + disc(45, 3.600, 1.100, '#e2a71e'),
  us: Array.from({ length: 13 }, (_, i) => rect(0, i * H / 13, W, H / 13 + .02, i % 2 ? '#ffffff' : '#b31942')).join('') + rect(0, 0, 26, H * 7 / 13, '#0a3161') + Array.from({ length: 23 }, (_, i) => { const r = Math.floor((i * 2) / 9), c = i * 2 - r * 9; return star(3.3 + c * 2.42, 2.6 + r * 4.05, 1.25, '#ffffff'); }).join(''),
  ca: along(['#d80621', 1], ['#ffffff', 2], ['#d80621', 1]) + `<path d="M30 7L32.200 11.200L35 9.700L34 16.200L37.100 13L37.800 14.900L41.600 14.200L40.200 18.200L41.700 19.100L35.900 23.900L36.500 26.200L30.700 25.400L30.900 32H29.100L29.300 25.400L23.500 26.200L24.100 23.900L18.300 19.100L19.800 18.200L18.400 14.200L22.200 14.900L22.900 13L26 16.200L25 9.700L27.800 11.200Z" fill="#d80621"/>`,
  br: rect(0, 0, W, H, '#009739') + `<path d="M30 4.500L54.500 20L30 35.500L5.500 20Z" fill="#fedd00"/>` + disc(30, 20, 8.600, '#012169') + `<clipPath id="br"><circle cx="30" cy="20" r="8.600"/></clipPath><path d="M20 19.500Q31 15.500 41 25" fill="none" stroke="#ffffff" stroke-width="1.700" clip-path="url(#br)"/>` + [[27, 22.500], [31, 24], [29, 26], [34, 24.800], [25, 20.900]].map(([x, y]) => disc(x, y, .5, '#ffffff')).join(''),
  ar: across('#74acdf', '#ffffff', '#74acdf') + star(30, 20, 5.600, '#f6b40e', 16, .6) + disc(30, 20, 3, '#f6b40e') + `<circle cx="30" cy="20" r="3" fill="none" stroke="#b5791a" stroke-width=".5"/>`,
  jp: rect(0, 0, W, H, '#ffffff') + disc(30, 20, 12, '#bc002d'),
  au: rect(0, 0, W, H, '#012169') + union(30, 20) + star(15, 30.500, 5, '#ffffff', 7, .45) + star(45, 33.500, 3, '#ffffff', 7, .45) + star(37.700, 18.500, 3, '#ffffff', 7, .45) + star(45, 7.500, 3, '#ffffff', 7, .45) + star(51.700, 15.500, 3, '#ffffff', 7, .45) + star(48, 22, 1.700, '#ffffff'),
};
// Only for the player's language in the Feedback tab: no mark wears these.
const SPOKEN = {
  kr: rect(0, 0, W, H, '#ffffff') + at(30, 20, H / 48, [[-56.310, 'M0 16.500V25.500'], [-123.690, 'M0 -24.300V-21.700M0 16.700V19.300M0 22.700V25.300']].map(([turn, gaps]) => `<g transform="rotate(${turn})"><path d="M-6 -26H6M-6 -23H6M-6 -20H6M-6 18H6M-6 21H6M-6 24H6" stroke="#000000" stroke-width="2"/><path d="${gaps}" stroke="#ffffff" stroke-width="1.200"/></g>`).join('')
    + '<g transform="rotate(-56.310)"><circle r="12" fill="#cd2e3a"/><path d="M0 -12A6 6 0 0 0 0 0A6 6 0 0 1 0 12A12 12 0 0 1 0 -12Z" fill="#0047a0"/></g>'),
  th: across('#a51931', '#ffffff', ['#2d2a4a', 2], '#ffffff', '#a51931'),
  vn: rect(0, 0, W, H, '#da251d') + star(30, 21, 12, '#ffff00'),
  sg: across('#ee2536', '#ffffff') + crescent(12.500, 10, 7.300, '#ffffff', '#ee2536') + Array.from({ length: 5 }, (_, i) => star(20.500 + Math.sin(i * Math.PI * .4) * 4.300, 10.200 - Math.cos(i * Math.PI * .4) * 4.300, 1.900, '#ffffff')).join(''),
  tw: rect(0, 0, W, H, '#fe0000') + rect(0, 0, 30, 20, '#000095') + star(15, 10, 7.800, '#ffffff', 12, .56) + disc(15, 10, 4.500, '#000095') + disc(15, 10, 3.800, '#ffffff'),
};
const png = (svg) => { const k = 2, over = 4, z = k * over, m = 4, w = W * z, h = H * z, p = Q.px(`<path d="M-9 -9H99V99H-9Z" fill="#000"/>` + svg, [-m, -m, W + 2 * m, H + 2 * m], w + 2 * m * z, h + 2 * m * z), all = new Uint8Array(w * h * 4), R = 3 * z; // round corners, cut here: see menu-tips.js
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = Math.max(R - x - .5, x + .5 - w + R, 0), dy = Math.max(R - y - .5, y + .5 - h + R, 0); if (dx * dx + dy * dy <= R * R) { const a = ((y + m * z) * (w + 2 * m * z) + x + m * z) * 4; all.set(p.subarray(a, a + 4), (y * w + x) * 4); } }
  return Q.png(Q.unpremul(Q.down(all, w, h, over)), W * k, H * k); };
module.exports = { FLAGS, SPOKEN, png };
if (require.main === module) { const only = process.argv.slice(2), out = path.join(__dirname, '..', 'marks', 'res', 'gui', 'maps', 'mods', 'lockdown_marks'); fs.mkdirSync(out, { recursive: true }); for (const [k, s] of Object.entries({ ...FLAGS, ...SPOKEN })) if (!only.length || only.includes(k)) fs.writeFileSync(path.join(out, 'flag_' + k + '.png'), png(s)); console.log(only.length || Object.keys(FLAGS).length, 'flags'); }
