// The flags on the marks: each mark shows the whole flag of a country, cut to the shape of the mark, whatever its pattern is (patterns.js). marks-art.js turns them into pictures, and the
// outline of a mark in a colour of the player's own goes over them.
// A mark is only 12 x 17 pixels, and higher than it is wide. So this is not the drawing of the menu's buttons (flags.js) made smaller: bands and crosses are stretched to fill the
// mark in their right proportions, and what has to keep its shape (a sun, a crescent, a leaf, an eagle, a shield) is drawn simpler and bigger, where the mark has room for it.
const Q = require('./raster2'), r2 = (n) => +n.toFixed(2);
// how far from its middle a mark is painted: a little beyond its picture (marks-art.js). With much more, the renderer stops with an error at a small mark
let FAR = 15;

const area = (x0, y0, x1, y1, c) => `<path d="M${r2(x0)} ${r2(y0)}H${r2(x1)}V${r2(y1)}H${r2(x0)}Z" fill="${c}"/>`, disc = (x, y, r, c) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(r)}" fill="${c}"/>`;
const at = (x, y, k, inside, more = '') => `<g transform="translate(${r2(x)} ${r2(y)}) scale(${k.toFixed(4)})${more}">${inside}</g>`, path = (d, c, more = '') => `<path d="${d}" fill="${c}" ${more}/>`, stroke = (d, c, w, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r2(w)}" ${more}/>`;
const star = (x, y, r, c, points = 5, inner = .42, turn = 0) => path(Array.from({ length: points * 2 }, (_, i) => { const a = -Math.PI / 2 + turn + i * Math.PI / points, q = i % 2 ? r * inner : r; return (i ? 'L' : 'M') + r2(x + Math.cos(a) * q) + ' ' + r2(y + Math.sin(a) * q); }).join('') + 'Z', c);
let count = 0;
const clip = (d, inside) => { const c = 'fm' + (count++); return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${inside}</g>`; };
const crescent = (x, y, r, c, back, off = .3, k = .78) => disc(x, y, r, c) + disc(x + r * off, y, r * k, back);
// a shield of 10 x 12 around 0, 0
const SHIELD = 'M-5 -6H5V0Q5 4 0 6.500Q-5 4 -5 0Z', shield = (x, y, k, c, inside = '', edge = '', wide = 1.6) => at(x, y, k, path(SHIELD, c) + clip(SHIELD, inside) + (edge ? stroke(SHIELD, edge, wide, 'stroke-linejoin="round"') : ''));
// 10 high, both halves the same
const twin = (d, c) => path(d, c) + path(d, c, 'transform="scale(-1 1)"');
const eagle = (x, y, k, c) => at(x, y, k, twin('M-.1 -2.600L.7 -3.400L.8 -4.600L2 -5.400L4 -4.600L2.300 -4L2 -2.900L3 -2.700L4.600 -4.200L6 -3.600L5.700 -1.900L6.400 -.8L5.300 .3L5.200 1.500L3.300 1.600L2.600 2.400L4 3.600L2.200 4L1.300 3.500L.9 5L0 5.900L-.1 5.900Z', c));
const LEAF = 'M0 -6.500L1.200 -4.200L2.700 -4.900L2.200 -1.700L3.900 -3.300L4.300 -2.300L6.200 -2.600L5.500 -.6L6.300 .1L3.300 2.700L3.600 4L.5 3.500L.6 6.500H-.6L-.5 3.500L-3.600 4L-3.300 2.700L-6.300 .1L-5.500 -.6L-6.200 -2.600L-4.300 -2.300L-3.900 -3.300L-2.200 -1.700L-2.700 -4.900L-1.200 -4.200Z';
const CROWN = 'M-5 4L-6 -2.400L-3 -.2L0 -4L3 -.2L6 -2.400L5 4Z';

/* m is the mark: X(share) and Y(share) say where a part of the flag's width or height ends in it, w and h how big it is, and s where a symbol goes: its middle, and how far it can
   reach. tiny: the little mark on the small gun. What is at the edge of the flag goes on beyond it, for the tips of a star. */
// each band goes on under the next ones, so that nothing shows through where they meet
const bands = (m, colours, way) => { const list = colours.map((q) => (Array.isArray(q) ? q : [q, 1])), all = list.reduce((n, q) => n + q[1], 0); let n = 0;
  return list.map(([c, part]) => { const a = n ? m[way](n / all) : -FAR; n += part; return way === 'X' ? area(a, -FAR, FAR, FAR, c) : area(-FAR, a, FAR, FAR, c); }).join(''); };
// black cloth would run into the dark outline of the mark: a thin line, on the black only, keeps its edge
const seam = (m, x0, y0, x1, y1) => inside(x0, y0, x1, y1, m.hem('#6b7682', m.tiny ? .7 : 1.300));
const lying = (m, ...c) => bands(m, c, 'Y'), upright = (m, ...c) => bands(m, c, 'X'), field = (c) => area(-FAR, -FAR, FAR, FAR, c);
// a cross with its upright nearer to the pole, as in the north. arms: [how wide, of the flag's height; colour]
const nordic = (m, c, ...arms) => { const x = m.X(.37), y = m.Y(.5), t = Math.min(m.w * 1.25, m.h, m.s.r * 2.5); return field(c) + arms.map(([wide, col]) => area(x - wide * t / 2, -FAR, x + wide * t / 2, FAR, col) + area(-FAR, y - wide * t / 2, FAR, y + wide * t / 2, col)).join(''); };
const union = (x0, y0, x1, y1, t) => { const r = '#c8102e', w = x1 - x0, h = y1 - y0, l = Math.hypot(w, h), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, d = `M${r2(x0 - w)} ${r2(y0 - h)}L${r2(x1 + w)} ${r2(y1 + h)}M${r2(x1 + w)} ${r2(y0 - h)}L${r2(x0 - w)} ${r2(y1 + h)}`;
  return field('#012169') + stroke(d, '#ffffff', 2.500 * t) + [[1, 1], [-1, -1], [1, -1], [-1, 1]].map(([a, b]) => { const dx = a * w / l, dy = b * h / l, s = -.46 * t; return `<path d="M${r2(cx - dy * s)} ${r2(cy + dx * s)}L${r2(cx + dx * FAR - dy * s)} ${r2(cy + dy * FAR + dx * s)}" stroke="${r}" stroke-width="${r2(.9 * t)}"/>`; }).join('')
    + stroke(`M${r2(cx)} ${-FAR}V${FAR}M${-FAR} ${r2(cy)}H${FAR}`, '#ffffff', 4.300 * t) + stroke(`M${r2(cx)} ${-FAR}V${FAR}M${-FAR} ${r2(cy)}H${FAR}`, r, 2.600 * t); };
const inside = (x0, y0, x1, y1, s) => clip(`M${r2(x0)} ${r2(y0)}H${r2(x1)}V${r2(y1)}H${r2(x0)}Z`, s);

const FLAGS = {
  ro: (m) => upright(m, '#002b7f', '#fcd116', '#ce1126'),
  de: (m) => lying(m, '#000000', '#dd0000', '#ffce00') + seam(m, -FAR, -FAR, FAR, m.Y(1 / 3)),
  at: (m) => lying(m, '#c8102e', '#ffffff', '#c8102e'),
  pl: (m) => lying(m, '#ffffff', '#dc143c'),
  fr: (m) => upright(m, '#0a3a8c', '#ffffff', '#e1000f'),
  be: (m) => upright(m, '#000000', '#fdda24', '#ef3340') + seam(m, -FAR, -FAR, m.X(1 / 3), FAR),
  bg: (m) => lying(m, '#ffffff', '#00966e', '#d62612'),
  hr: (m) => { const k = m.s.r * (m.tiny ? .17 : .125), n = m.tiny ? 2 : 4, a = 10 / n; return lying(m, '#e4002b', '#ffffff', '#1a3e9c') + shield(m.s.x, m.s.y, k, '#ffffff', Array.from({ length: n * 5 }, (_, i) => { const x = i % n, y = Math.floor(i / n); return (x + y) % 2 ? '' : area(-5 + x * a, -6 + y * a, -5 + (x + 1) * a, -6 + (y + 1) * a, '#e4002b'); }).join(''), '#c30024', 1.4); },
  cz: (m) => { const x = m.X(.52), y = m.Y(.5), a = m.X(0), k = FAR / Math.max(1, x - a); return lying(m, '#ffffff', '#d7141a') + path(`M${r2(x)} ${r2(y)}L${r2(x - FAR)} ${r2(y - k * m.h * .5)}V${r2(y + k * m.h * .5)}Z`, '#11457e'); },
  dk: (m) => nordic(m, '#c8102e', [.17, '#ffffff']),
  ee: (m) => lying(m, '#0072ce', '#000000', '#ffffff') + seam(m, -FAR, m.Y(1 / 3), FAR, m.Y(2 / 3)),
  fi: (m) => nordic(m, '#ffffff', [.27, '#002f6c']),
  gr: (m) => { const n = m.tiny ? 5 : 9, own = m.tiny ? 3 : 5, x = m.X(m.tiny ? .56 : .46), y = m.Y(own / n), t = m.h / n, a = Math.min(m.X(0), x - m.h * .3), cx = (a + x) / 2, cy = (m.Y(0) + y) / 2; return lying(m, ...Array.from({ length: n }, (_, i) => (i % 2 ? '#ffffff' : '#0d5eaf'))) + inside(-FAR, -FAR, x, y, field('#0d5eaf') + area(cx - t / 2, -FAR, cx + t / 2, FAR, '#ffffff') + area(-FAR, cy - t / 2, FAR, cy + t / 2, '#ffffff')); },
  hu: (m) => lying(m, '#ce2939', '#ffffff', '#477050'),
  ie: (m) => upright(m, '#169b62', '#ffffff', '#ff883e'),
  it: (m) => upright(m, '#009246', '#ffffff', '#ce2b37'),
  lv: (m) => lying(m, ['#9e3039', 2], ['#ffffff', 1], ['#9e3039', 2]),
  lt: (m) => lying(m, '#fdb913', '#006a44', '#c1272d'),
  lu: (m) => lying(m, '#ea141d', '#ffffff', '#51adda'),
  md: (m) => { const { x, y, r } = m.s; return upright(m, '#0046ae', '#ffd200', '#cc092f') + (m.tiny ? disc(x, y, r * .5, '#8a5a24') : eagleOne(x, y, r * .15, '#8a5a24') + shield(x, y + r * .08, r * .062, '#cc092f', area(-6, 0, 6, 8, '#0046ae'))); },
  nl: (m) => lying(m, '#ae1c28', '#ffffff', '#21468b'),
  no: (m) => nordic(m, '#ba0c2f', [.29, '#ffffff'], [.14, '#00205b']),
  pt: (m) => { const x = m.X(.4), { y, r } = m.s; return upright(m, ['#046a38', 2], ['#da291c', 3]) + (m.tiny ? disc(x, y, r * .62, '#ffe900') + disc(x, y, r * .3, '#da291c') : disc(x, y, r * .66, '#ffe900') + shield(x, y + r * .02, r * .085, '#ffffff', disc(0, -.4, 2.2, '#003399'), '#da291c', 3)); },
  rs: (m) => { const { y, r } = m.s, x = m.s.x - r * .3; return lying(m, '#c6363c', '#0c4076', '#ffffff') + (m.tiny ? shield(x, y, r * .11, '#c6363c', disc(0, -.5, 3, '#ffffff'), '#edb92e', 2) : shield(x, y + r * .08, r * .115, '#c6363c', area(-1.300, -4, 1.300, 4, '#ffffff') + area(-3.600, -2, 3.600, 1.200, '#ffffff'), '#edb92e', 1.7) + at(x, y - r * .92, r * .06, path(CROWN, '#edb92e'))); },
  sk: (m) => { const { y, r } = m.s, x = m.s.x - r * .25; return lying(m, '#ffffff', '#0b4ea2', '#ee1c25') + shield(x, y, r * .135, '#ee1c25', disc(-3, 6, 3.300, '#0b4ea2') + disc(3, 6, 3.300, '#0b4ea2') + disc(0, 5.200, 3, '#0b4ea2') + area(-.8, -4.600, .8, 3.200, '#ffffff') + area(-2.200, -3.400, 2.200, -2, '#ffffff') + area(-3.200, -.8, 3.200, .8, '#ffffff'), '#ffffff', m.tiny ? 2 : 1.700); },
  si: (m) => { const k = m.s.r * (m.tiny ? .1 : .092), x = m.top ? m.top[0] : Math.max(m.X(.3), m.X(0) + 5 * k), y = m.top ? m.top[1] : m.Y(.333); return lying(m, '#ffffff', '#005da4', '#ed1c24') + shield(x, y, k, '#005da4', path('M-5 3.500L-2.600 -.6L-1.500 .4L0 -3.400L1.500 .4L2.600 -.6L5 3.500V8H-5Z', '#ffffff'), '#ed1c24', 1.800); },
  es: (m) => { const { y, r } = m.s, x = m.tiny ? m.s.x - r * .2 : m.s.x - r * .3; return lying(m, ['#c60b1e', 1], ['#ffc400', 2], ['#c60b1e', 1]) + (m.tiny ? shield(x, y, r * .075, '#c60b1e') : shield(x, y + r * .06, r * .075, '#c60b1e', area(0, -6, 6, 0, '#ffffff') + area(-6, 0, 0, 7, '#f0a000'), '#8f0a18', 1.300) + area(x - r * .62, y - r * .42, x - r * .49, y + r * .5, '#b9a58a') + area(x + r * .49, y - r * .42, x + r * .62, y + r * .5, '#b9a58a') + at(x, y - r * .52, r * .055, path(CROWN, '#c60b1e'))); },
  se: (m) => nordic(m, '#006aa7', [.2, '#fecc02']),
  ch: (m) => { const { x, y, r } = m.s, a = r * .74, b = a * .34; return field('#da291c') + area(x - b, y - a, x + b, y + a, '#ffffff') + area(x - a, y - b, x + a, y + b, '#ffffff'); },
  tr: (m) => { const { x, y, r } = m.s; return field('#e30a17') + crescent(x - r * .24, y, r * .64, '#ffffff', '#e30a17', .28, .8) + star(x + r * .52, y, r * .34, '#ffffff', 5, .42, -Math.PI / 2); },
  ua: (m) => lying(m, '#0057b7', '#ffd700'),
  gb: (m) => union(m.X(0), m.Y(0), m.X(1), m.Y(1), Math.min(m.w, m.h, m.s.r * 2) / 12.4),
  al: (m) => field('#f5000a') + eagle(m.s.x, m.s.y, m.s.r * .158, '#000000'),
  ad: (m) => { const { x, y, r } = m.s; return upright(m, ['#10069f', 8], ['#fedd00', 9], ['#d50032', 8]) + (m.tiny ? shield(x, y, r * .085, '#a3512a') : shield(x, y, r * .083, '#fedd00', area(-6, -6, 0, 0, '#d50032') + area(1.600, -6, 2.800, 0, '#d50032') + area(-3.600, 0, -2.200, 7, '#d50032') + area(0, 0, 6, 7, '#d50032'), '#7a4a12', 1.700)); },
  am: (m) => lying(m, '#d90012', '#0033a0', '#f2a800'),
  az: (m) => { const y = m.Y(.5), x = m.middle(y), r = Math.min(m.s.r * .43, (m.Y(.667) - m.Y(.333)) * .42); return lying(m, '#00b5e2', '#ef3340', '#509e2f') + crescent(x - r * .55, y, r, '#ffffff', '#ef3340') + star(x + r * 1.05, y, r * .62, '#ffffff', 8, .56); },
  by: (m) => { const a = m.X(m.tiny ? .3 : .27), b = m.X(0), x = (a + b) / 2, k = (a - b) / 2, n = m.tiny ? 2 : 4, t = m.h / n; return lying(m, ['#ce1720', 2], ['#007c30', 1]) + area(-FAR, -FAR, a, FAR, '#ffffff') + Array.from({ length: n + 4 }, (_, i) => { const y = m.Y(0) + (i - 1.5) * t; return path(`M${r2(x)} ${r2(y - t * .46)}L${r2(x + k * .82)} ${r2(y)}L${r2(x)} ${r2(y + t * .46)}L${r2(x - k * .82)} ${r2(y)}Z`, '#ce1720'); }).join(''); },
  ba: (m) => { const { s } = m, [x0, x1, y0, y1] = m.lone ? [s.x - s.r, s.x + s.r * .8, s.y - s.r * 1.1, s.y + s.r * .9] : [m.X(.24), m.X(.9), m.Y(0), m.Y(1)], dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), n = m.tiny ? 4 : 6, r = m.s.r * (m.tiny ? .3 : .21); return field('#002395') + path(`M${r2(x0 - dx)} ${r2(y0 - dy)}H${r2(x1)}V${r2(y1)}Z`, '#fecb00') + Array.from({ length: n }, (_, i) => { const q = (i + .1) / (n - .8); return star(x0 + dx * q - dy / l * r * 1.25, y0 + dy * q + dx / l * r * 1.25, r, '#ffffff', 5, .5); }).join(''); },
  cy: (m) => { const { x, y, r } = m.s, k = r / 15; return field('#ffffff') + at(x, y - r * .12, k, path('M-15 1.600L-14 -2L-9 -1.800L-8 -6L-3 -5L2 -6.500L7 -9L14.500 -13.500L15 -11.500L9.500 -6.500L8 -3.500L10 0L5 1L2 4.500L-2 6L-4 8L-7 6L-12 5Z', '#d57800')) + at(x, y + r * .5, k, twin('M0 6Q8 6 12 -2L14 0Q10 9 0 9Z', '#4e5b31')); },
  ge: (m) => { const x = m.X(.5), y = m.Y(.5), t = Math.min(m.w, m.h, m.s.r * 2) * .115, u = t * (m.tiny ? .95 : .85), l = u * 1.9; return field('#ffffff') + area(x - t, -FAR, x + t, FAR, '#ff0000') + area(-FAR, y - t, FAR, y + t, '#ff0000') + [[.2, .23], [.8, .23], [.2, .77], [.8, .77]].map(([a, b]) => { const p = m.X(a), q = m.Y(b); return area(p - u * .42, q - l / 2, p + u * .42, q + l / 2, '#ff0000') + area(p - l / 2, q - u * .42, p + l / 2, q + u * .42, '#ff0000'); }).join(''); },
  is: (m) => nordic(m, '#02529c', [.27, '#ffffff'], [.135, '#dc1e35']),
  kz: (m) => { const { r } = m.s, x = m.s.x + r * .12, y = m.s.y, a = m.X(.09), t = m.h / 5; return field('#00abc2') + (m.tiny ? '' : Array.from({ length: 9 }, (_, i) => path(`M${r2(a)} ${r2(m.Y(0) + (i - 1.5) * t - t * .42)}l${r2(m.w * .055)} ${r2(t * .42)}l${r2(-m.w * .055)} ${r2(t * .42)}l${r2(-m.w * .055)} ${r2(-t * .42)}Z`, '#ffec2d')).join('')) + star(x, y - r * .22, r * .58, '#ffec2d', 14, .72) + stroke(`M${r2(x - r * .74)} ${r2(y + r * .1)}Q${r2(x - r * .5)} ${r2(y + r * .56)} ${r2(x)} ${r2(y + r * .62)}Q${r2(x + r * .5)} ${r2(y + r * .56)} ${r2(x + r * .74)} ${r2(y + r * .1)}`, '#ffec2d', r * .2, 'stroke-linecap="round"'); },
  xk: (m) => { const { x, y, r } = m.s, n = m.tiny ? 3 : 5, q = r * (m.tiny ? .27 : .2); return field('#244aa5') + at(x, y + r * .22, r * .062, path('M-3.200 -9.400L-.7 -9L1.500 -6L5.200 -4.400L6.300 -2L9.600 0L8.300 2.600L7 3.200L7.300 6.200L3.400 7.200L1.600 10L-1.700 9.600L-2.100 7L-5.400 5.900L-7.400 5.300L-9.400 1.200L-7.400 -1.800L-4.200 -2.400L-2.600 -5Z', '#d8ab4e')) + Array.from({ length: n }, (_, i) => { const a = (i - (n - 1) / 2) / ((n - 1) / 2); return star(x + a * r * .82, y - r * .72 + a * a * r * .3, q, '#ffffff', 5, .5); }).join(''); },
  li: (m) => lying(m, '#002b7f', '#ce1126') + at(m.s.x - m.s.r * .28, m.Y(.5) - m.s.r * .42, m.s.r * (m.tiny ? .1 : .082), path(CROWN, '#ffd83d') + area(-.8, -6.500, .8, -3, '#ffd83d') + area(-2, -5.600, 2, -4.200, '#ffd83d')),
  mk: (m) => { const { x, y, r } = m.s; return field('#d82126') + Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, b = i % 2 ? .11 : .13; return path(`M${r2(x)} ${r2(y)}L${r2(x + Math.cos(a - b) * FAR * 1.5)} ${r2(y + Math.sin(a - b) * FAR * 1.5)}L${r2(x + Math.cos(a + b) * FAR * 1.5)} ${r2(y + Math.sin(a + b) * FAR * 1.5)}Z`, '#f8e92e'); }).join('') + disc(x, y, r * .52, '#d82126') + disc(x, y, r * .4, '#f8e92e'); },
  mt: (m) => { const [x, y] = m.top || [m.X(.24), m.Y(m.tiny ? .22 : .2)], k = m.s.r * (m.tiny ? .08 : .066); return upright(m, '#ffffff', '#cf142b') + at(x, y, k, path('M-1.500 -5H1.500V-1.500H5V1.500H1.500V5H-1.500V1.500H-5V-1.500H-1.500Z', '#9aa2aa', 'stroke="#cf142b" stroke-width="1.300"')); },
  mc: (m) => lying(m, '#ce1126', '#ffffff'),
  me: (m) => { const { x, y, r } = m.s; return field('#e00000') + (m.tiny ? '' : m.hem('#ffbe00', 1.300)) + eagle(x, y, r * .145, '#ffbe00') + (m.tiny ? '' : shield(x, y + r * .02, r * .045, '#1f6fb5', area(-6, 1, 6, 7, '#5fa83c'))); },
  ru: (m) => lying(m, '#ffffff', '#0039a6', '#d52b1e'),
  sm: (m) => { const { x, y, r } = m.s; return lying(m, '#ffffff', '#5eb6e4') + (m.tiny ? '' : stroke(`M${r2(x - r * .56)} ${r2(y - r * .4)}Q${r2(x - r * .72)} ${r2(y + r * .5)} ${r2(x)} ${r2(y + r * .84)}Q${r2(x + r * .72)} ${r2(y + r * .5)} ${r2(x + r * .56)} ${r2(y - r * .4)}`, '#3f7d3a', r * .17)) + shield(x, y + r * .05, r * (m.tiny ? .11 : .078), '#2f8fd0', path('M-5 7V2.500L-2.500 0L-1.200 1.200L0 -1L1.200 1.200L2.500 0L5 2.500V7Z', '#3f8f3a') + [-2.700, 0, 2.700].map((a) => area(a - .7, a ? -2.800 : -4, a + .7, 1, '#ffffff')).join(''), '#d9a520', 1.700) + at(x, y - r * .62, r * .07, path(CROWN, '#e3ac2b')); },
  va: (m) => { const { y, r } = m.s, half = m.X(1) - m.X(.5), x = m.X(.5) + half * .5, k = Math.min(half * .13, r * .1), key = (c, a) => `<g transform="rotate(${a})"><path d="M0 -6V4" stroke="${c}" stroke-width="1.900"/><path d="M0 -6H3V-1.800H0V-3.200H1.400V-4.600H0Z" fill="${c}"/><circle cx="0" cy="5.200" r="1.900" fill="none" stroke="${c}" stroke-width="1.500"/></g>`; return upright(m, '#ffe000', '#ffffff') + at(x, y + r * .1, k, key('#8d98a3', 40) + `<g transform="scale(-1 1)">${key('#d99c12', 40)}</g>` + path('M-2.200 -4.200Q-3.200 -8.600 0 -10.500Q3.200 -8.600 2.200 -4.200Z', '#d99c12') + area(-2.300, -7.400, 2.300, -6.400, '#ffffff')); },
  us: (m) => { const n = m.tiny ? 5 : 9, own = m.tiny ? 3 : 5, x = m.X(m.tiny ? .56 : .52), y = m.Y(own / n), a = Math.min(m.X(0), x - m.w * .4), b = m.Y(0), cols = m.tiny ? 2 : 3, rows = m.tiny ? 2 : 3, r = Math.min((x - a) / cols, (y - b) / rows) * .42; return lying(m, ...Array.from({ length: n }, (_, i) => (i % 2 ? '#ffffff' : '#b31942'))) + inside(-FAR, -FAR, x, y, field('#0a3161') + Array.from({ length: cols * rows }, (_, i) => star(a + (i % cols + .5) * (x - a) / cols, b + (Math.floor(i / cols) + .5) * (y - b) / rows, r, '#ffffff', 5, .5)).join('')); },
  ca: (m) => upright(m, ['#d80621', 1], ['#ffffff', 2.3], ['#d80621', 1]) + at(m.s.x, m.s.y, Math.min(m.s.r * .118, (m.X(.767) - m.X(.233)) / 12.2), path(LEAF, '#d80621')),
  br: (m) => { const { x, y, r } = m.s, a = r * .98, b = Math.min(m.h * .43, r * 1.3), q = r * .43; return field('#009739') + path(`M${r2(x)} ${r2(y - b)}L${r2(x + a)} ${r2(y)}L${r2(x)} ${r2(y + b)}L${r2(x - a)} ${r2(y)}Z`, '#fedd00') + disc(x, y, q, '#012169') + (m.tiny ? '' : clip(`M${r2(x - q)} ${r2(y)}A${r2(q)} ${r2(q)} 0 1 1 ${r2(x + q)} ${r2(y)}A${r2(q)} ${r2(q)} 0 1 1 ${r2(x - q)} ${r2(y)}Z`, stroke(`M${r2(x - q * 1.2)} ${r2(y - q * .1)}Q${r2(x)} ${r2(y - q * .45)} ${r2(x + q * 1.2)} ${r2(y + q * .5)}`, '#ffffff', q * .3))); },
  ar: (m) => lying(m, '#74acdf', '#ffffff', '#74acdf') + star(m.middle(m.Y(.5)), m.Y(.5), Math.min(m.s.r * .5, (m.Y(.667) - m.Y(.333)) * .56), '#f0a800', 12, .62),
  jp: (m) => field('#ffffff') + disc(m.s.x, m.s.y, m.s.r * .72, '#bc002d'),
  au: (m) => { const x = m.X(m.tiny ? .58 : .54), y = m.Y(.46), a = m.X(0), { r } = m.s, one = m.X(m.tiny ? .3 : .27), q = m.X(.79), s = r * .17; return field('#012169') + inside(-FAR, -FAR, x, y, union(a, m.Y(0), x, y, (x - a) / 11)) + star(one, m.Y(.75), r * (m.tiny ? .34 : .3), '#ffffff', 7, .5) + (m.tiny ? [[.8, .2], [.8, .8]].map(([u, v]) => star(m.X(u), m.Y(v), r * .24, '#ffffff', 7, .5)) : [[0, .13], [-1, .4], [1, .34], [0, .84]].map(([u, v]) => star(q + u * m.w * .11, m.Y(v), s, '#ffffff', 7, .5))).join(''); },
};
// a bird with one head, for Moldova
function eagleOne(x, y, k, c) { return at(x, y, k, twin('M-.1 -5.600Q1.600 -5.600 1.500 -3.600L3 -3.400L5.600 -5L6.200 -1.500L4.600 2L2.600 2.400L2.200 5L0 6.200L-.1 6.200Z', c)); }

/* Where the parts of a flag go in a mark. Thin tips of a star or an axe would hide a whole band, so a band is where as much of the shape shows it as its share says; in a
   plain stripe that is the same. spot: the middle of a symbol and how far it can reach, where the shape has the most room. slot: the gap between two stripes, which would swallow
   the middle of the flag: the halves of the flag go on both sides of it. */
const SPOTS = {
  ussr: [0, .7, 5.200], cn: [0, .7, 5.200], us: [0, .8, 5.800], fr: [0, 0, 6.200], de: [0, 0, 6.450], cz: [0, 0, 4.900], se: [0, 0, 3.350], jp: [3.900, -2.700, 4.300], pl: [0, .6, 6.600], it: [-.3, .3, 5.800],
}, SMALL_SPOTS = {
  ussr: [0, .3, 2.100], cn: [0, .3, 2.100], us: [0, .3, 2.300], fr: [0, 0, 2.400], de: [0, 0, 2.600], cz: [0, 0, 1.900], se: [0, 0, 1.350], jp: [1.500, -1.100, 1.800], pl: [0, .2, 2.500], it: [-.1, .1, 1.800],
}, SLOTS = { cz: [2.9, 1] };
// where a small thing in the flag's corner goes when the mark has nothing there: on a star, and on the head of the axe
const TOPS = { ussr: [-2.700, -1.300], cn: [-2.700, -1.300], us: [-3, -1.400], jp: [1.100, -4.600] }, SMALL_TOPS = { ussr: [-1.100, -.5], cn: [-1.100, -.5], us: [-1.200, -.5], jp: [.4, -1.900] };
const known = {};
function measure(shape) {
  if (known[shape]) return known[shape];
  const S = 14, k = 20, n = 2 * S * k, p = Q.px(`<path d="${shape}" fill="#fff"/>`, [-S, -S, 2 * S, 2 * S], n, n), across = new Float64Array(n), down = new Float64Array(n); let all = 0;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = p[(y * n + x) * 4 + 3] / 255; if (a) { across[x] += a; down[y] += a; all += a; } }
  const way = (list) => { const sums = [0]; list.forEach((v, i) => sums.push(sums[i] + v)); const find = (q) => { let i = 0; while (i < n && sums[i + 1] < q * all) i++; const step = sums[i + 1] - sums[i]; return (i + (step ? (q * all - sums[i]) / step : 0)) / k - S; }, low = find(.004), high = find(.996); return { low, high, at: (q) => (q <= 0 ? low : q >= 1 ? high : .25 * (low + (high - low) * q) + .75 * find(q)) }; };
  // the middle of the widest part of a row
  const middle = (y) => { let best = [0, 0], from = -1; const row = Math.max(0, Math.min(n - 1, Math.round((y + S) * k))); for (let x = 0; x <= n; x++) { const on = x < n && p[(row * n + x) * 4 + 3] > 127; if (on && from < 0) from = x; if (!on && from >= 0) { if (x - from > best[1] - best[0]) best = [from, x]; from = -1; } } return (best[0] + best[1]) / 2 / k - S; };
  return (known[shape] = [way(across), way(down), middle]);
}
// The flag of a country in the shape of a mark. tiny: it is one of the little ones
function cloth(country, pattern, shape, tiny = false) {
  FAR = tiny ? 7.500 : 15;
  const [across, down, middle] = measure(shape), [x, y, r] = (tiny ? SMALL_SPOTS : SPOTS)[pattern], slot = SLOTS[pattern] ? SLOTS[pattern][tiny ? 1 : 0] / 2 : 0, back = -slot;
  // with a slot, the flag is drawn without it: far is a place in the mark, and near the same place in the flag
  const reach = across.at(1) - slot, near = (far) => (Math.abs(far) <= slot ? 0 : Math.sign(far) * reach * Math.pow((Math.abs(far) - slot) / reach, .75)), draw = (side) => FLAGS[country]({
    X: (q) => (slot ? near(across.at(q)) : across.at(q)), Y: down.at, w: across.at(1) - across.at(0) - 2 * slot, h: down.at(1) - down.at(0), s: { x, y, r }, tiny,
    top: (tiny ? SMALL_TOPS : TOPS)[pattern], lone: pattern === 'jp', middle: (row) => (pattern === 'jp' || pattern === 'it' ? middle(row) : x), hem: (c, wide) => `<g transform="translate(${side * back} 0)">${stroke(shape, c, wide, 'stroke-linejoin="round"')}</g>` });
  if (!slot) return clip(shape, draw(0));
  const half = (side, more = 0) => `M${-side * more} ${-FAR}H${side * FAR}V${FAR}H${-side * more}Z`; // more: a little over the middle, for a clean edge at the gap
  return clip(shape, [-1, 1].map((side) => clip(half(side), `<g transform="translate(${side * slot} 0)">${clip(half(side, .4), draw(side))}</g>`)).join(''));
}
module.exports = { cloth, CODES: Object.keys(FLAGS) };
