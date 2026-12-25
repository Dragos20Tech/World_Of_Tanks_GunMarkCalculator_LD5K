// The marks of excellence panel for World of Tanks: every picture the mod shows, in five sizes, and where each one goes: nine mascots in fourteen colours,
// guns and marks in more, six styles of digits, and a plate for every size of the digits. Four of the mascots are characters, with pictures for their acts (characters.js).
// Five themes for Christmas and five for New Year's Eve have plates, guns and more of their own (themes.js, new-year.js).
// For a colour of the player's own there are pictures without their paint, and the paint in the eight purest colours (skins.js).
// The marks look like the ones on the guns of a nation in the game (patterns.js).
//   node source/marks-art.js            writes marks/res/gui/maps/icons/lockdown_marks/<size>/*.png and lockdown_marks/art.py
//   node source/marks-art.js <pattern>  draws only the pictures whose names fit, for a quick look
//   node source/marks-art.js --places   writes only art.py
const fs = require('fs'), path = require('path'), M = require('./mascot'), Q = require('./raster2'), D = require('./digits'), { heads, CLASSES, MOODS } = require('./mascots'), { cast, NAMES, LAYERS, FACES } = require('./characters'), { ctrl, mouse, move } = require('./keys'), T = require('./themes'), { PATTERNS, NATIONS, PAINTS } = require('./patterns'), F = require('./flag-marks'), S = require('./skins');
const { C, G, L, P, rp, id, burst } = M, SIZES = [75, 100, 125, 150, 200], DIGIT_SIZES = [...SIZES, 300], INK = '#0d1420';
const W = 288, H = 92, BAR = { x: 96, y: 41, w: 164, h: 15 }, STOPS = [[0, 0], [65, .4], [85, .64], [95, .88], [100, 1]]; // the barrel gives the marks more room than the easy part
const art = {}; // name -> { x, y, w, h: its place on the panel; svg }
const put = (name, x, y, w, h, svg) => { art[name] = { x, y, w, h, svg }; };
const clip = (d, s) => { const c = id(); return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${s}</g>`; }, box = (x, y, w, h, r) => rp([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);

/* Bigger digits need more room: the plate gets wider and its rows higher, and the barrel longer. Smaller ones keep the normal plate.
   big: the percentage, small: all other numbers, in percent of their normal size. */
const ZOOMS = [80, 90, 100, 110, 120, 130, 140, 150], LAYOUTS = {};
for (const big of ZOOMS) for (const small of ZOOMS) {
  const p = Math.max(1, big / 100), q = Math.max(1, small / 100), up = (v) => Math.max(0, Math.ceil(v - 1e-9)), wider = 12 * up((Math.max(117 + 118 * p + 53 * q, 96 + 192 * q) - W) / 12), top = up(27.5 * p - 29), foot = up(15.3 * q - 19);
  LAYOUTS[big + ',' + small] = { w: W + wider, h: H + top + foot, top, foot, bar: BAR.w + wider, plate: wider || top || foot ? `_${W + wider}_${top}_${foot}` : '', low: wider || top ? `_${W + wider}_${top}` : '', barrel: wider ? '_' + (W + wider) : '' };
}
/* the plate, and the lower one without the bottom row */
const outline = (w, h) => rp([[40, 5], [w - 5, 5], [w - 5, h - 16], [w - 16, h - 5], [40, h - 5]], [8, 8, 4, 4, 8]), lowOutline = (w, top) => rp([[40, 5], [w - 5, 5], [w - 5, 56 + top], [w - 16, 67 + top], [40, 67 + top]], [8, 8, 4, 4, 8]);
for (const { w, h, top, plate: name, low } of Object.values(LAYOUTS)) {
  const plate = outline(w, h), lowPlate = lowOutline(w, top);
  if (!art['plate' + name]) put('plate' + name, 0, 0, w, h, `<path d="${plate}" fill="#142033" fill-opacity=".86" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` + clip(plate, `<path d="M40 5H${w}V9H40Z" fill="#5d7ea3" opacity=".55"/><path d="M0 ${60 + top}H${w}V${h}H0Z" fill="#0a1220" opacity=".38"/>` + L(`M${w - 5} ${h - 24}L${w - 24} ${h - 5}`, C.red, 5)));
  if (!art['plate_low' + low]) put('plate_low' + low, 0, 0, w, 72 + top, `<path d="${lowPlate}" fill="#142033" fill-opacity=".86" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` + clip(lowPlate, `<path d="M40 5H${w}V9H40Z" fill="#5d7ea3" opacity=".55"/>`));
}

/* the barrel with its mark rings */
const by = BAR.y + BAR.h / 2, at = (p) => { let a = STOPS[0]; for (const b of STOPS) { if (p <= b[0]) return b[0] === a[0] ? b[1] : a[1] + (b[1] - a[1]) * (p - a[0]) / (b[0] - a[0]); a = b; } return 1; };
for (const { w, bar, barrel: name } of Object.values(LAYOUTS)) if (!art['barrel' + name]) { const end = BAR.x + bar, tube = `M${BAR.x - 26} ${BAR.y + 1}H${end}V${BAR.y + BAR.h - 1}H${BAR.x - 26}Z`, brake = box(end - 1, BAR.y - 4, 15, BAR.h + 8, 3);
  put('barrel' + name, BAR.x - 28, BAR.y - 7, bar + 46, BAR.h + 14, P(tube, INK, 0, `stroke="${INK}" stroke-width="5"`) + clip(tube, P(tube, '#33415a') + `<path d="M0 ${BAR.y}H${w}V${BAR.y + 4}H0Z" fill="#4f6385"/><path d="M0 ${BAR.y + 10}H${w}V${BAR.y + 20}H0Z" fill="#222e44"/>`) + P(brake, C.steel, 0, `stroke="${INK}" stroke-width="4"`) + clip(brake, `<path d="M${end + 8} 0H${w}V${H}H${end + 8}Z" fill="${C.steelDk}"/><path d="M0 ${BAR.y - 4}H${w}v4H0Z" fill="${C.steelHi}" opacity=".8"/>`) + `<path d="M${end + 6} ${BAR.y}v${BAR.h}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`); }
// the teal filling is one short piece the mod stretches, and its bright end is a second one that slides along
put('tip', BAR.x - 2, BAR.y, 4, BAR.h, `<path d="M${BAR.x - 1} ${BAR.y + 1}H${BAR.x + 1}V${BAR.y + BAR.h - 1}H${BAR.x - 1}Z" fill="#eafffb"/>`);
/* the three marks, each in every colour a player can give it. MARKS: the light and the shaded part, the dashes of a mark that is still to be earned, and an edge
   for black, which the dark barrel would swallow. A name with two colours has one over the other, like the flags of Poland and Ukraine. */
const MARKS = {
  white: ['#ffffff', '#b9cbd9', '#c9d8ea'],
  grey: ['#9aa7b4', '#6c7986', '#c3ced8'],
  black: ['#23272f', '#111419', '#a3afbc', '#76828f'],
  red: ['#e3262f', '#a81520', '#ff8087'],
  maroon: ['#a01f39', '#6e1226', '#e88a9c'],
  orange: ['#f7862a', '#c55f10', '#ffb173'],
  yellow: ['#ffd321', '#dfa300', '#ffe571'],
  lime: ['#97dd35', '#66ab1a', '#c3f57c'],
  green: ['#1fa04c', '#127034', '#69dc92'],
  teal: ['#55c4ba', '#318f88', '#a5f0e4'],
  sky: ['#5cbcf2', '#338fc8', '#a5dcff'],
  blue: ['#2463d6', '#15439f', '#86b0ff'],
  navy: ['#2c419f', '#1a2a70', '#92a6f0'],
  purple: ['#8d48da', '#6229a5', '#c79bff'],
  pink: ['#ff74b2', '#d24882', '#ffb3d6'],
  brown: ['#90603a', '#633f20', '#d3a57f'],
  white_red: ['#ffffff', '#e3262f', '#ffffff', 0, '#ff8087'],
  blue_yellow: ['#2463d6', '#ffd321', '#86b0ff', 0, '#ffe571']
};
/* A mark in any other colour is put together in battle, for the game cannot paint a picture. A colour is a mix of at most four of the eight purest ones, the corners of
   the cube of red, green and blue: they lie over each other, each as see-through as its share says (panel.py). So there is the mark in these eight, darker at its foot,
   and what goes over it: the outline, for a dark colour with a light edge, and for a mark that is still to be earned a veil and dashes. The sparks of a new one are behind it. */
const CORNERS = { k: '#000000', r: '#ff0000', g: '#00ff00', b: '#0000ff', c: '#00ffff', m: '#ff00ff', y: '#ffff00', w: '#ffffff' }, foot = (c) => c.replace(/ff/g, 'b8');
/* The marks, in the patterns of the game's nations: sign_<pattern>_<state>_<colour>, and minisign_<pattern>_<colour> for the small gun. A mark is still to be earned, earned, or new.
   All three have the same picture, drawn where the first one is: the mod moves it along the barrel. The sparks behind a new one are signburst. */
const SIGN = 14, SMALL = 4.5, signAt = `translate(${BAR.x + at(65) * BAR.w} ${by})`, low = (d, line, b, more = '') => { const c = id(); return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})"><path d="M-20 ${line}H20V20H-20Z" fill="${b}"/>${more}</g>`; };
put('signburst', BAR.x + at(65) * BAR.w - 20, by - 20, 40, 40, G(P(rp(burst(0, 0, 12, 18.2, 13, .1), 1.5), '#fff3b0', 0, `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"`), signAt));
for (const [pattern, { shape, small, edge, lines, middle, plain: striped }] of Object.entries(PATTERNS)) {
  const sign = (name, svg) => put(`sign_${pattern}_${name}`, BAR.x + at(65) * BAR.w - SIGN, by - SIGN, 2 * SIGN, 2 * SIGN, G(svg, signAt)), mini = (name, svg) => put(`minisign_${pattern}${name}`, 3.5 - SMALL, 0, 2 * SMALL, 14, G(svg, 'translate(3.5 7)'));
  const stroke = (c, w, more = '') => `<path d="${shape}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${more}/>`, rim = edge ? 2.6 : 0, detail = lines ? `<path d="${lines}" fill="none" stroke="${INK}" stroke-width=".9"/>` : '';
  const around = stroke(INK, 4 + rim) + (edge ? stroke(edge, rim) : ''), solid = (a, b, light, line = 2.5) => around + P(shape, a) + low(shape, line, b, (light ? stroke(light, 2.2) : '') + detail);
  // hole(): the same without the mark itself, for a colour that is put together
  const hole = (svg) => { const c = id(); return `<mask id="${c}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="40" height="40"><path d="M-20 -20H20V20H-20Z" fill="#fff"/><path d="${shape}" fill="#000"/></mask><g mask="url(#${c})">${svg}</g>`; }, inside = `translate(0 0) scale(${striped ? '.94 .92' : '.9'})`, dashes = (c, more = '') => (middle ? `<path d="${middle}" fill="none" stroke="${c}" stroke-width="1.5" stroke-dasharray="2.6 1.7" ${more}/>` : G(stroke(c, striped ? 1.2 : 1.4, 'stroke-dasharray="2.6 1.7" ' + more), inside));
  for (const [name, [a, b, pale, light, pale2]] of Object.entries(MARKS)) { const white = name === 'white', two = Boolean(pale2), end = white ? '' : '_' + name;
    sign('on' + end, solid(a, b, !edge && light, two ? 0 : undefined)); if (white) sign('new', solid(C.gold, C.orange));
    sign('off' + end, G(P(shape, INK, 0, 'fill-opacity=".45"') + (white ? '' : `<g opacity=".6">${P(shape, a)}${two ? low(shape, 0, b) : ''}</g>`), inside) + dashes(pale) + (two ? `<g>${low('M-20 0H20V20H-20Z', 30, b, dashes(pale2))}</g>` : ''));
    mini(end, `<path d="${small}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>` + P(small, a) + (two ? low(small, 0, b) : '')); }
  for (const [c, light] of Object.entries(CORNERS)) { sign('on_tint_' + c, P(shape, light) + low(shape, 2.5, foot(light))); mini('_tint_' + c, P(small, light)); }
  for (const c of F.CODES) { sign('on_tint_' + c, F.cloth(c, pattern, shape)); mini('_tint_' + c, F.cloth(c, pattern, small, true)); } // the flag of a country, whole on every mark
  sign('on_own', hole(around) + low(shape, 30, INK, detail)); sign('on_dim', hole(around) + low(shape, 30, INK, (edge ? '' : stroke('#8796a6', 2.2)) + detail)); sign('off_own', P(shape, '#1c2738', 0, 'fill-opacity=".42"') + dashes('#ffffff', 'stroke-opacity=".72"'));
  { const c = id(); mini('_own', `<mask id="${c}" maskUnits="userSpaceOnUse" x="-9" y="-9" width="18" height="18"><path d="M-9 -9H9V9H-9Z" fill="#fff"/><path d="${small}" fill="#000"/></mask><g mask="url(#${c})"><path d="${small}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/></g>`); }
}

/* the collar the gun comes out of, and the red tie */
const collar = `M80 34H93Q97 34 97 38V59Q97 63 93 63H80Z`;
put('tie', 20, 52, 52, 44, G(M.tie({ x: 0, y: 0, len: 92 }), 'translate(46 64) scale(.2)'));
const at0 = `translate(-3 -4) scale(.205) translate(-14 46)`; // where a mascot's head looks out from behind the plate

/* numbers, in every style */
const TONES = { white: ['#ffffff', '#cfe0ec'], gold: [C.gold, C.orange], green: ['#8df05a', '#4fc332'], red: ['#ff7466', '#e23b3b'], grey: ['#a9bbd0', '#8296af'] };
// b: the percentage, s: the rest; with the characters and the tones each of them needs
const SETS = { b: { s: .225, ink: 11, tones: ['white', 'gold'], gap: 7, chars: '0123456789.%-' }, s: { s: .118, ink: 15, tones: ['white', 'gold', 'green', 'red', 'grey'], gap: 10, chars: '0123456789.,/' } }, NAME = { '.': 'dot', ',': 'comma', '%': 'pct', '-': 'minus', '/': 'slash' }, metric = {};
for (const style of Object.keys(D.STYLES)) { metric[style] = {}; const end = style === 'block' ? '' : '_' + style; for (const [k, q] of Object.entries(SETS)) { metric[style][k] = {}; for (const c of q.chars) {
  const [w, draw] = D.glyph(style, c), p = q.ink * q.s + 1.2, X = Math.ceil(p + 12 * q.s), bw = Math.ceil(w * q.s + 2 * X), bh = Math.ceil(128 * q.s + 2 * p), y0 = Math.round(p + 4 * q.s); metric[style][k][c] = [NAME[c] || c, +((w + q.gap) * q.s).toFixed(3), X, y0, bw, bh];
  for (const t of q.tones) { const [a, b] = TONES[t], g = id(); put(`${k}_${t}_${NAME[c] || c}${end}`, 0, 0, bw, bh, `<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="100"><stop offset=".68" stop-color="${a}"/><stop offset=".68" stop-color="${b}"/></linearGradient><g transform="translate(${X} ${y0}) scale(${q.s}) skewX(${D.SLANT[style]})">${G(draw(INK, q.ink * 2), 'translate(0 6)')}${draw(INK, q.ink * 2)}${draw(`url(#${g})`)}</g>`); } } } }
const tri = (up, c) => P(up ? 'M6 1.8L10.8 9.4H1.2Z' : 'M6 10.2L10.8 2.6H1.2Z', c, 0, `stroke="${INK}" stroke-width="3" stroke-linejoin="round" paint-order="stroke"`);
put('up', 0, 0, 12, 12, tri(true, TONES.green[0])); put('down', 0, 0, 12, 12, tri(false, TONES.red[0]));
put('shell', 0, 0, 11, 17, G(M.shell(0, 0, 0), 'translate(5.5 8) scale(.085)')); // your damage in this battle

/* the keys that change the panel's size, shown beside it in battle while Ctrl is held: the menu's own drawings of them, and captions in normal letters, which stay readable at this size */
// Its words are in hint-words.json, for every language of the game; the letters of some need a font of their own.
const FONTS = { ja: ['Yu Gothic', 'YuGothB.ttc'], ko: ['Malgun Gothic', 'malgunbd.ttf'], th: ['Leelawadee UI', 'LeelaUIb.ttf'], zh_sg: ['Microsoft YaHei', 'msyhbd.ttc'], zh_tw: ['Microsoft JhengHei', 'msjhbd.ttc'] }, HINTS = {}, HW = 224, HH = 87;
for (const [language, [less, more, where]] of Object.entries(require('./hint-words.json'))) {
  const name = language === 'en' ? 'hint' : 'hint_' + language, [family, file] = FONTS[language] || ['Segoe UI', 'segoeuib.ttf'], font = 'C:/Windows/Fonts/' + file; HINTS[name] = [font];
  // as big as there is room for, at most the usual size
  const fit = (t, size, most) => { const { Resvg } = require('@resvg/resvg-js'), b = new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="60"><text x="20" y="40" font-family="${family}" font-weight="700" font-size="20">${t}</text></svg>`, { font: { fontFiles: [font], loadSystemFonts: false } }).getBBox(); if (!b || !b.width) throw Error('no letters: ' + t); return Math.min(size, Math.floor(most / b.width * 200) / 10); };
  const words = Math.min(fit(less, 13.5, 100), fit(more, 13.5, 100)), back = box(2, 2, HW - 4, HH - 4, 8), text = (t, x, y, size, c) => [`fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"`, `fill="${c}"`].map((look) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${family}" font-weight="700" font-size="${size}" ${look}>${t}</text>`).join('');
  put(name, 0, 0, HW, HH, `<path d="${back}" fill="#142033" fill-opacity=".9" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` + clip(back, `<path d="M0 2H${HW}V6H0Z" fill="#5d7ea3" opacity=".55"/>`) + `<path d="M${HW / 2} 13V58" stroke="#5d7ea3" stroke-opacity=".6" stroke-width="1.5"/>`
    + [less, more].map((t, i) => { const x = 14 + i * (HW / 2 - 1); return move(ctrl(), x, 9, .84) + move(mouse(i === 1), x + 66, 26, .7) + text(t, x + 45, 61, words, '#fff'); }).join('') + text(where, HW / 2, 78, fit(where, 11.5, 204), '#c3d2e2'));
}

/* the parts in the tank's colour, once for each colour a player can choose */
const COLOURS = { teal: {}, green: { body: '#7dab4c', hi: '#badd84', sh: '#53792f', deep: '#324d1b' }, sand: { body: '#e8c070', hi: '#ffe8b0', sh: '#bd8f41', deep: '#7d5c24' }, blue: { body: '#5a78bd', hi: '#a3bbee', sh: '#3c5490', deep: '#243560' },
  orange: { body: '#f0964a', hi: '#ffd0a0', sh: '#c56c24', deep: '#7c3f10' }, grey: { body: '#98a4ae', hi: '#d3dce3', sh: '#6a7782', deep: '#3b454e' }, white: { body: '#f4f7f6', hi: '#ffffff', sh: '#bccbd6', deep: '#7b8c99', steel: '#46566f', steelHi: '#71839f', steelDk: '#2a364d' },
  black: { body: '#434d5c', hi: '#8593a8', sh: '#29313d', deep: '#141920' }, red: { body: '#e0323a', hi: '#ff8a86', sh: '#a01722', deep: '#5c0a14' }, gold: { body: '#ffc938', hi: '#fff0a0', sh: '#e08a14', deep: '#8a4d06' }, lime: { body: '#a6e03a', hi: '#e2ff9c', sh: '#6ba81c', deep: '#3b620c' },
  navy: { body: '#3448a8', hi: '#8193e6', sh: '#1f2d74', deep: '#111a48' }, purple: { body: '#9450e0', hi: '#cfa6ff', sh: '#6329a6', deep: '#381263' }, pink: { body: '#ff7db8', hi: '#ffc4df', sh: '#d14a87', deep: '#7d2350' } };
// the gun can have any of those too, and these: the last ones are the paint of the nations' tanks (patterns.js)
const GUNS = { brown: { hi: '#c89a70', body: '#90603a', sh: '#5f3c1e' }, ...PAINTS };
const PAINTED = ['collar'], own = { ...C };
// the characters: their pictures are cut to size, so nothing empty is drawn in battle. A head is the whole of one, for the menu's buttons
const cut = (svgs, w = 220) => { const X = -60, Y = -70, h = 190, k = 2, b = [w * k, h * k, 0, 0]; for (const svg of svgs) { const p = Q.px(svg, [X, Y, w, h], w * k, h * k); for (let i = 3; i < p.length; i += 4) if (p[i] > 6) { const n = (i - 3) / 4, x = n % (w * k), y = Math.floor(n / (w * k)); b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x + 1); b[3] = Math.max(b[3], y + 1); } }
  const [x0, y0] = [Math.floor(b[0] / k), Math.floor(b[1] / k)]; return [X + x0, Y + y0, Math.ceil(b[2] / k) - x0, Math.ceil(b[3] / k) - y0]; };
const HEAD = [-23, -21, 139, 98], HEAD_SIZE = 150, HEADS = ['calm', 'grin'], faceBox = {};
for (const n of NAMES) { const c = cast[n]; faceBox[n] = cut(FACES.map((f) => G(c.faces[f](), at0)));
  for (const layer of LAYERS) for (const [pic, draw] of Object.entries(c[layer] || {})) { const svg = G(draw(), at0); put(`${n}_${layer}_${pic}`, ...cut([svg]), svg); } }
for (const [colour, pal] of Object.entries(COLOURS)) {
  Object.assign(C, own, pal); const end = colour === 'teal' ? '' : '_' + colour;
  put('collar' + end, 76, 30, 25, 37, P(collar, INK, 0, `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`) + P(collar, C.body) + clip(collar, `<path d="M70 34H100V39H70Z" fill="${C.hi}"/><path d="M70 53H100V66H70Z" fill="${C.sh}"/>`));
  for (const m of CLASSES) for (const k of MOODS) { const name = `face_${k}${m === 'medium' ? '' : '_' + m}`; if (colour === 'teal') PAINTED.push(name); put(name + end, -8, -8, 108, 76, G(heads[m](k), at0)); }
  for (const n of NAMES) { const c = cast[n], still = (layer) => (c.rest[layer] ? c[layer][c.rest[layer]]() : '');
    for (const f of FACES) { const name = `face_${f}_${n}`; if (colour === 'teal') PAINTED.push(name); put(name + end, ...faceBox[n], G(c.faces[f](), at0)); }
    for (const f of HEADS) { const name = `head_${f}_${n}`; if (colour === 'teal') PAINTED.push(name); put(name + end, ...HEAD, G(still('back') + c.faces[f]() + still('hat') + (c.hangs ? '' : still('prop')), at0)); } }
}
/* the same without their paint, and the paint in the eight purest colours: for a colour of the player's own and for the paint of the nations' tanks (skins.js) */
const twice = (draw) => { const both = [S.BLACK, S.WHITE].map((pal) => { Object.assign(C, own, pal); return draw(); }); Object.assign(C, own); return both; }, OWN = [];
const bare = (name, x, y, w, h, draw) => { OWN.push(name + '_own'); art[name + '_own'] = { x, y, w, h, bare: twice(draw) }; }, skin = (name, x, y, w, h, draws) => { const pairs = draws.map(twice); for (const [c, rgb] of Object.entries(CORNERS)) { OWN.push(`${name}_tint_${c}`); art[`${name}_tint_${c}`] = { x, y, w, h, skin: pairs, rgb: [1, 3, 5].map((i) => Number.parseInt(rgb.slice(i, i + 2), 16)) }; } };
const collared = () => P(collar, INK, 0, `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`) + P(collar, C.body) + clip(collar, `<path d="M70 34H100V39H70Z" fill="${C.hi}"/><path d="M70 53H100V66H70Z" fill="${C.sh}"/>`);
bare('collar', 76, 30, 25, 37, collared); skin('collar', 76, 30, 25, 37, [collared]);
for (const m of CLASSES) { for (const k of MOODS) bare(`face_${k}${m === 'medium' ? '' : '_' + m}`, -8, -8, 108, 76, () => G(heads[m](k), at0)); skin('skin_' + m, -8, -8, 108, 76, MOODS.map((k) => () => G(heads[m](k), at0))); }
for (const n of NAMES) { const c = cast[n], whole = (f) => () => { const still = (layer) => (c.rest[layer] ? c[layer][c.rest[layer]]() : ''); return G(still('back') + c.faces[f]() + still('hat') + (c.hangs ? '' : still('prop')), at0); };
  for (const f of FACES) bare(`face_${f}_${n}`, ...faceBox[n], () => G(c.faces[f](), at0)); skin('skin_' + n, ...faceBox[n], FACES.map((f) => () => G(c.faces[f](), at0)));
  for (const f of HEADS) bare(`head_${f}_${n}`, ...HEAD, whole(f)); skin('headskin_' + n, ...HEAD, HEADS.map(whole)); }
const filled = () => `<path d="M0 ${BAR.y + 1}H${W}V${BAR.y + BAR.h - 1}H0Z" fill="${C.body}"/><path d="M0 ${BAR.y + 1}H${W}V${BAR.y + 4.5}H0Z" fill="${C.hi}"/><path d="M0 ${BAR.y + 10}H${W}V${BAR.y + BAR.h - 1}H0Z" fill="${C.sh}"/>`, little = () => { const d = box(2.5, 3.5, 22, 9, 2); return P(d, INK, 0, `stroke="${INK}" stroke-width="3.6"`) + P(d, C.body) + clip(d, `<path d="M0 9.4H40V20H0Z" fill="${C.sh}"/>`); };
bare('fill', BAR.x - 26, BAR.y, 8, BAR.h, filled); skin('fill', BAR.x - 26, BAR.y, 8, BAR.h, [filled]); bare('goal', 0, 0, 27, 16, little); skin('goal', 0, 0, 27, 16, [little]);
Object.assign(C, own);
for (const [colour, { hi, body, sh }] of Object.entries({ ...Object.fromEntries(Object.entries(COLOURS).map(([k, v]) => [k, { ...C, ...v }])), ...GUNS })) { const end = colour === 'teal' ? '' : '_' + colour, d = box(2.5, 3.5, 22, 9, 2);
  put('fill' + end, BAR.x - 26, BAR.y, 8, BAR.h, `<path d="M0 ${BAR.y + 1}H${W}V${BAR.y + BAR.h - 1}H0Z" fill="${body}"/><path d="M0 ${BAR.y + 1}H${W}V${BAR.y + 4.5}H0Z" fill="${hi}"/><path d="M0 ${BAR.y + 10}H${W}V${BAR.y + BAR.h - 1}H0Z" fill="${sh}"/>`);
  put('goal' + end, 0, 0, 27, 16, P(d, INK, 0, `stroke="${INK}" stroke-width="3.6"`) + P(d, body) + clip(d, `<path d="M0 9.4H40V20H0Z" fill="${sh}"/>`)); }

/* Christmas: what every theme has instead of the plate, the barrel and the small gun, and what it adds. The rest of the barrel that is not reached yet is dark: a short piece the mod stretches */
for (const theme of T.NAMES) {
  for (const { w, h, top, foot, bar, plate: name, low, barrel } of Object.values(LAYOUTS)) {
    if (!art[`plate${name}_${theme}`]) put(`plate${name}_${theme}`, 0, 0, w, h, T.PLATES[theme](outline(w, h), w, h, 60 + top));
    if (!art[`plate_low${low}_${theme}`]) put(`plate_low${low}_${theme}`, 0, 0, w, 72 + top, T.PLATES[theme](lowOutline(w, top), w, 72 + top, 0));
    if (!art[`barrel${barrel}_${theme}`]) put(`barrel${barrel}_${theme}`, BAR.x - 28, BAR.y - 7, bar + 46, BAR.h + 14, T.gun(theme, w, BAR.x + bar));
    if (!art[`trim_${theme}${barrel}`]) { const svg = T.TRIMS[theme](w); put(`trim_${theme}${barrel}`, ...cut([svg], w + 100), svg); }
    if (theme === 'tree' && !art['spark_lit1' + barrel]) [0, 1, 2].forEach((k) => { const svg = T.LIT(w, k); put(`spark_lit${k + 1}${barrel}`, ...cut([svg], w + 100), svg); });
  }
  for (const m of [...CLASSES, ...NAMES]) { const svg = T.place(T.spot(theme, m), T.WORN[theme]()); put(`topper_${theme}_${m}`, ...cut([svg]), svg); }
  put('goal_' + theme, 0, 0, 27, 16, T.goal(theme, box(2.5, 3.5, 22, 9, 2)));
}
for (const m of [...CLASSES, ...NAMES]) { const svg = T.place(T.NOSES[m], T.NOSE()); put('nose_' + m, ...cut([svg]), svg); }
for (const [name, moving] of Object.entries(T.MOVING)) put('spark_' + name, ...moving);
put('cover', BAR.x - 26, BAR.y, 8, BAR.h, `<path d="M0 ${BAR.y + 1}H${W}V${BAR.y + BAR.h - 1}H0Z" fill="#0b1424" fill-opacity=".74"/>`);

/* the plate of the panel's size in percent, which shows beside the panel in battle while the mouse wheel changes it. It looks like the one of the keys, and the mod puts the digits on it */
const SW = 104, SH = 40, tag = box(2, 2, SW - 4, SH - 4, 8);
put('size', 0, 0, SW, SH, `<path d="${tag}" fill="#142033" fill-opacity=".9" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` + clip(tag, `<path d="M0 2H${SW}V6H0Z" fill="#5d7ea3" opacity=".55"/>`));

// a picture's own name, without the colour of the tank or of a mark, and without a theme
const without = (nm, names, base) => { for (const c of names) if (nm.endsWith('_' + c) && base.test(nm.slice(0, -c.length - 1))) return nm.slice(0, -c.length - 1); return nm; };
const plain = (nm) => without(without(without(without(nm, [...Object.keys(MARKS).slice(1), 'own', 'dim', ...[...Object.keys(CORNERS), ...F.CODES].map((c) => 'tint_' + c)], /^(sign_[a-z]+_(off|on|new)|minisign_[a-z]+)$/), Object.keys(COLOURS).slice(1), new RegExp(`^(${PAINTED.join('|')})$`)), [...Object.keys(COLOURS), ...Object.keys(GUNS)].slice(1), /^(fill|goal)$/), T.NAMES, /^(plate|barrel|goal)/);
const letter = (nm) => /^[bs]_/.test(nm), made = (nm, z) => (letter(nm) ? true : /^head(skin)?_/.test(nm) ? z === HEAD_SIZE : z < 300); // which sizes a picture has

module.exports = { made, HEAD_SIZE, CORNERS, art, W, H, BAR, at, metric, SIZES, DIGIT_SIZES, COLOURS, GUNS, PAINTED, MARKS, PATTERNS, LAYOUTS, plain, letter };
// where a picture is, in whole pixels of a size
const room = (a, k) => { const x = Math.floor(a.x * k + 1e-9), y = Math.floor(a.y * k + 1e-9); return [x, y, Math.ceil((a.x + a.w) * k - 1e-9) - x, Math.ceil((a.y + a.h) * k - 1e-9) - y]; };
// a share of the pictures of one size: { n, bytes }. The largest size is only for digits.
const festive = new RegExp(`^(plate|barrel|trim|topper|spark|goal).*_(${T.NAMES.join('|')})`);
const free = () => { if (global.gc) global.gc(); return new Promise((done) => setImmediate(() => setImmediate(done))); }; // the renderer gives a picture's memory back only when the program pauses
const root = path.join(__dirname, '..', 'marks', 'res'), out = path.join(root, 'gui', 'maps', 'icons', 'lockdown_marks');
const pixels = (nm, a, k, z) => { const over = z === 300 || festive.test(nm) && z > 125 ? 5 : 8, [x0, y0, w, h] = room(a, k), draw = (svg) => Q.down(Q.px(svg, [x0 / k, y0 / k, w / k, h / k], w * over, h * over, HINTS[nm] || []), w * over, h * over, over);
  return [a.bare ? S.lines(...a.bare.map(draw)) : a.skin ? S.shape(a.skin.map((pair) => pair.map(draw)), w, h, a.rgb) : draw(a.svg), w, h]; };
const size = async (z, part, parts, only = '') => {
  await free();
  const dir = path.join(out, String(z)), k = z / 100; let n = 0, bytes = 0, most = 0; fs.mkdirSync(dir, { recursive: true });
  for (const [nm, a] of Object.entries(art).filter(([nm], i) => i % parts === part && made(nm, z) && new RegExp(only || '').test(nm))) { const [p, w, h] = pixels(nm, a, k, z), b = Q.png(Q.unpremul(p), w, h); fs.writeFileSync(path.join(dir, nm + '.png'), b); n++; bytes += b.length; most = Math.max(most, process.memoryUsage().rss); if (n % (z < 150 ? 8 : 4) === 0) await free();  }
  return { n, bytes, most };
};
// each share in a process of its own
const { fork } = require('child_process');
if (require.main === module && process.argv[2] === '--share') process.once('message', (job) => size(...job).then((a) => process.send(a, () => process.exit(0))).catch((e) => { console.error(e); process.exit(1); }));
else if (require.main === module) (async () => { // several of them at the same time
  const boxes = {}, only = process.argv[2]; let n = 0, bytes = 0, most = 0; if (!only) fs.rmSync(out, { recursive: true, force: true });
  const jobs = only === '--places' ? [] : DIGIT_SIZES.flatMap((z) => { const k = { 75: 2, 100: 3, 125: 4, 150: 5, 200: 8, 300: 2 }[z]; return Array.from({ length: k }, (_, i) => [z, i, k, only]); }), one = (job) => new Promise((done, failed) => { let answer; const worker = fork(__filename, ['--share'], { execArgv: ['--expose-gc'] }).on('message', (m) => { answer = m; }).on('exit', (code) => (answer && !code ? done(answer) : failed(Error(`share ${job} ended with ${code}`)))); worker.send(job); });
  const take = async () => { for (let job; (job = jobs.pop());) { const a = await one(job); n += a.n; bytes += a.bytes; most = Math.max(most, a.most); } }; await Promise.all(Array.from({ length: 9 }, take));
  if (only && only !== '--places') return console.log(n, 'pictures');
  for (const z of SIZES) { const b = boxes[z] = {}; for (const [nm, a] of Object.entries(art)) if (plain(nm) === nm && !letter(nm) && !OWN.includes(nm) && !/^(head|sign|minisign)_/.test(nm)) b[nm] = room(a, z / 100); b.sign = room(art.sign_ussr_on, z / 100); b.minisign = room(art.minisign_ussr, z / 100); }
  const pd = (o) => (Array.isArray(o) ? `(${o.map(pd).join(', ')}${o.length === 1 ? ',' : ''})` : o && typeof o === 'object' ? `{${Object.entries(o).map(([k, v]) => `'${k}': ${pd(v)}`).join(', ')}}` : typeof o === 'string' ? `'${o}'` : String(o)), py = (o, i) => JSON.stringify(o).replace(/"/g, "'").replace(/\[/g, '(').replace(/\]/g, ')'), rows = (o) => Object.entries(o).map(([k, v]) => `'${k}': ${py(v)}`).join(', ').replace(/(.{100,130}?\)), /g, '$1,\n    ');
  fs.writeFileSync(path.join(root, 'scripts', 'client', 'lockdown_marks', 'art.py'), `# -*- coding: utf-8 -*-
"""Written by source/marks-art.js: the size and place of every picture. Do not edit."""
WIDTH, HEIGHT = ${W}, ${H}
BAR_X, BAR_W = ${BAR.x}, ${BAR.w}
STOPS = ${py(STOPS)}      # percent -> share of the barrel
SIZES = ${py(SIZES)}
DIGIT_SIZES = ${py(DIGIT_SIZES)}
CLASSES = ${py(CLASSES)}      # of tanks, each with a mascot
MASCOTS = CLASSES + ${py(NAMES)}      # in the names of the faces, but for the medium: face_<mood>_<mascot>
# The mascots after the classes are characters (source/characters.js). layers: what is around the face, from back to front, and the pictures of each layer, as
# <character>_<layer>_<picture>. rest: what the layers show between two acts. best: the moment of an act that shows most
# of it, for the menu's explanations. acts: lists of (seconds, layer -> (picture, right, down)), in panel units; a layer
# that is not named rests. For the face there is no picture but an end for its name: '2' is the mood's other face, where it has one.
LAYERS = ${py(LAYERS)}
OTHER_FACES = ${py(FACES.filter((f) => /2$/.test(f)))}
HEAD_SIZE = ${HEAD_SIZE}      # the folder with head_calm_<character> and head_grin_<character>, for the menu's buttons
CHARACTERS = {${NAMES.map((n) => `\n  '${n}': {'layers': ${pd(Object.fromEntries(LAYERS.filter((l) => cast[n][l]).map((l) => [l, Object.keys(cast[n][l])])))},\n    'rest': ${pd(cast[n].rest)}, 'best': ${pd(cast[n].best)},\n    'acts': {${Object.entries(cast[n].acts).map(([a, f]) => `\n      '${a}': (${f.map((t) => pd(t)).join(',\n        ')})`).join(',')}}}`).join(',')}}
GUNS = ${py([...Object.keys(COLOURS), ...Object.keys(GUNS)])}      # the gun's colours, in fill_<colour> and goal_<colour>; the first has no name, and the last are those of the nations' tanks
STYLES = ${py(Object.keys(D.STYLES))}      # of the digits, at the end of their names; the first has no name
COLOURS = ${py(Object.keys(COLOURS))}      # the tank's; the first is the normal one
PAINTED = ${py(PAINTED).replace(/(.{60,80}?), /, '$1,\n           ')}      # pictures that exist once more for each other colour, as <name>_<colour>
MARK_COLOURS = ${py(Object.keys(MARKS)).replace(/(.{100,130}?), /, '$1,\n                ')}      # a mark's, as sign_<drawing>_<state>_<colour> and minisign_<drawing>_<colour>; the first has no name
# the light and the shaded part of each, for the menu
GUN_PAINTS = ${py([...Object.values(COLOURS).map((v) => ({ ...C, ...v })), ...Object.values(GUNS)].map((g) => [g.body, g.sh])).replace(/(.{100,130}?\)), ?/g, '$1,\n              ')}
MARK_PAINTS = ${py(Object.values(MARKS).map((m) => m.slice(0, 2))).replace(/(.{100,130}?\)), ?/g, '$1,\n               ')}
# The marks on the guns of the game's nations (source/patterns.js): (nation, the drawing it has, the colour it has in the game). sign_<drawing>_<state>_<colour> is a mark, and
# minisign_<drawing>_<colour> a small one. Each nation also has a colour in GUNS. All of them are as big as each other, and are where the first mark is; so are the sparks behind a new one, signburst.
NATIONS = (${Object.entries(NATIONS).map(([n, p]) => `('${n}', '${p}', '${PATTERNS[p].colour}')`).join(', ')})
# size -> picture -> (left, top, width, height) in that size's own pixels
BOXES = {${SIZES.map((z) => `\n  ${z}: {\n    ${rows(boxes[z])}}`).join(',')}}
# the size of the percentage and of the other numbers -> (width, height, how much lower the barrel is, how much higher the bottom row,
#   the barrel's length, and how the plate, the plate without a bottom row and the barrel are called)
LAYOUTS = {${Object.entries(LAYOUTS).map(([k, l]) => `(${k.replace(',', ', ')}): (${l.w}, ${l.h}, ${l.top}, ${l.foot}, ${l.bar}, '${l.plate}', '${l.low}', '${l.barrel}')`).join(', ').replace(/(.{100,130}?\)), /g, '$1,\n    ')}}
# The themes for Christmas (source/themes.js) and for New Year's Eve (source/new-year.js), at the end of the names of the plate, the barrel and the goal: plate_<theme>. trim_<theme> lies over the plate's top edge,
# topper_<theme>_<mascot> is what a mascot wears, and nose_<mascot> comes with the theme in NOSY.
THEMES = ${py(T.CHRISTMAS)}
PARTIES = ${py(T.NEW_YEAR)}
NOSY = 'polar'
# theme -> what moves in it: (picture, it is as wide as the plate, it also shows when nothing moves, so much narrower than the panel or 0 for its own width, its way),
#   as spark_<picture>. A way is a list of moments: (seconds to get there, across, times the panel's extra width, down, times its extra height, how visible)
MOVES = {${T.NAMES.map((t) => `\n  '${t}': (${T.SPARKS[t].map((m) => `('${m.pic}', ${m.wide ? 'True' : 'False'}, ${m.still ? 'True' : 'False'}, ${m.stretch || 0}, (${m.way.map((w) => py(w)).join(', ')}))`).join(',\n    ')})`).join(',')}}
# style -> lettering -> character -> (picture, how far the next one starts, left edge, top edge, width, height)
GLYPHS = {${Object.entries(metric).map(([st, kinds]) => `\n '${st}': {${Object.entries(kinds).map(([k, m]) => `\n  '${k}': {\n    ${rows(m)}}`).join(',')}}`).join(',')}}
`);
  console.log(n, 'pictures', Math.round(bytes / 1024), 'KB, at most', Math.round(most / 1e6), 'MB of memory in one process');
})().catch((e) => { console.error(e); process.exit(1); });
