// The pictures of the card in the garage. It is of the same family as the panel in battle (marks-art.js), but as wide as the game's own cards there, and a percentage
// is where it belongs on a true scale from 0 to 100%.
//   node source/garage-art.js            writes marks/res/gui/gameface/mods/lockdown_marks/card/<size>/*.png and lockdown_marks/card_art.py
//   node source/garage-art.js <pattern>  draws only the pictures whose names fit
//   node source/garage-art.js --places   writes only card_art.py
// The page can paint some of these itself, in any colour: a name that ends in _fill is a white shape, and how solid it is says how much of the colour goes there. What is
// under it, in the dark blue of all outlines, has the same name without that end.
const fs = require('fs'), path = require('path'), A = require('./marks-art'), M = require('./mascot'), Q = require('./raster2'), D = require('./digits'), T = require('./themes');
const { C, G, L, P, rp, id } = M, SIZES = A.DIGIT_SIZES, INK = '#0d1420';
const W = 360, H = 92, BAR = { x: 96, y: 36, w: 234, h: 15 }, LINE = 57, MOVED = BAR.y - A.BAR.y; // LINE: where the darker foot of the plate begins; MOVED: the barrel is higher than in battle
const art = {}, put = (name, x, y, w, h, svg) => { art[name] = { x, y, w, h, svg }; };
const clip = (d, s) => { const c = id(); return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${s}</g>`; }, box = (x, y, w, h, r) => rp([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
const both = (name, x, y, w, h, under, fill) => { put(name, x, y, w, h, under); put(name + '_fill', x, y, w, h, fill); };
// white, and under a line only as solid as makes that part darker
const shade = (d, line, low = .7) => { const g = id(); return `<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="0" y1="${line - .01}" x2="0" y2="${line}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="${low}"/></linearGradient><path d="${d}" fill="url(#${g})"/>`; };

/* the plate */
const plate = rp([[40, 5], [W - 5, 5], [W - 5, H - 16], [W - 16, H - 5], [40, H - 5]], [8, 8, 4, 4, 8]);
put('plate', 0, 0, W, H, `<path d="${plate}" fill="#142033" fill-opacity=".9" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` + clip(plate, `<path d="M40 5H${W}V9H40Z" fill="#5d7ea3" opacity=".55"/><path d="M0 ${LINE}H${W}V${H}H0Z" fill="#0a1220" opacity=".38"/>` + L(`M${W - 5} ${H - 24}L${W - 24} ${H - 5}`, C.red, 5)));
// the same line around it, bright: under the pointer
put('plate_edge', 0, 0, W, H, `<path d="${plate}" fill="#8fb4dc" fill-opacity=".1" stroke="#9fd8d2" stroke-width="1.6" stroke-linejoin="round"/>`);

/* the barrel, and at its end the muzzle brake, which is the goal of 100% */
const end = BAR.x + BAR.w, tube = `M${BAR.x - 26} ${BAR.y + 1}H${end}V${BAR.y + BAR.h - 1}H${BAR.x - 26}Z`, brake = box(end - 4, BAR.y - 4, 15, BAR.h + 8, 3), slit = box(end + 2, BAR.y + 1.5, 3.4, BAR.h - 3, 1.2);
put('barrel', BAR.x - 28, BAR.y - 7, BAR.w + 46, BAR.h + 14, P(tube, INK, 0, `stroke="${INK}" stroke-width="5"`) + clip(tube, P(tube, '#33415a') + `<path d="M0 ${BAR.y}H${W}V${BAR.y + 4}H0Z" fill="#4f6385"/><path d="M0 ${BAR.y + 10}H${W}V${BAR.y + 20}H0Z" fill="#222e44"/>`));
const cut = id(); both('brake', end - 8, BAR.y - 8, 24, BAR.h + 16, P(brake, INK, 0, `stroke="${INK}" stroke-width="4"`), `<mask id="${cut}"><path d="M0 0H${W}V${H}H0Z" fill="#fff"/><path d="${slit}" fill="#000"/></mask><g mask="url(#${cut})">${shade(brake, BAR.y + 10)}</g>`);
// where the gun begins when there is no mascot
const cap = box(66, BAR.y - 4, 22, BAR.h + 8, 4); put('cap', 60, BAR.y - 8, 32, BAR.h + 16, P(cap, C.steel, 0, `stroke="${INK}" stroke-width="4"`) + clip(cap, `<path d="M0 0H${W}V${BAR.y + 1}H0Z" fill="${C.steelHi}"/><path d="M0 ${BAR.y + 12}H${W}V${H}H0Z" fill="${C.steelDk}"/>`));
put('tip', BAR.x - 3, BAR.y - 4, 6, BAR.h + 8, `<path d="${box(BAR.x - 1.5, BAR.y - 2, 3, BAR.h + 4, 1.2)}" fill="#f4fffd" stroke="${INK}" stroke-width="2.4" paint-order="stroke"/>`);
/* a ring for each mark, as wide as the stripe of France in battle (patterns.js), earned and still to be earned. The page puts it where the mark is */
{ const x = 9, at = [0, BAR.y - 5, 18, BAR.h + 10], solid = box(x - 6.2, BAR.y - 1, 12.4, BAR.h + 2, 2.5), open = box(x - 5.2, BAR.y + .5, 10.4, BAR.h - 1, 2);
  both('ring_on', ...at, P(solid, INK, 0, `stroke="${INK}" stroke-width="4" stroke-linejoin="round"`), shade(solid, BAR.y + 10));
  both('ring_off', ...at, P(solid, INK, 0, 'fill-opacity=".62"'), `<path d="${open}" fill="#fff" fill-opacity=".26"/><path d="${open}" fill="none" stroke="#fff" stroke-width="1.7" stroke-dasharray="2.6 2.2"/>`); }
/* one, two or three strokes: how the game writes marks. Under the barrel they are smaller */
const STROKES = 7.4;
for (const [name, k] of [['strokes', 1], ['small', .74]]) for (const n of [1, 2, 3]) { const d = Array.from({ length: n }, (_, i) => rp([[3, 2], [6.8, 2], [10.2, 14], [6.4, 14]].map(([x, y]) => [(x + i * STROKES) * k, y * k]), .8 * k)).join(''), at = [0, 0, Math.ceil((STROKES * n + 7) * k), Math.ceil(16 * k)];
  put(name + n, ...at, P(d, INK, 0, `stroke="${INK}" stroke-width="${3.4 * k}" stroke-linejoin="round"`) + P(d, '#ffffff') + clip(d, `<path d="M0 ${10 * k}H99V99H0Z" fill="#cfe0ec"/>`)); }

/* the digits under the barrel, in every style: as in battle (marks-art.js), but their colours are the player's */
const S = { s: .118, ink: 15, gap: 10, chars: '0123456789,%-' }, NAME = { ',': 'comma', '%': 'pct', '-': 'minus' }, metric = {};
for (const style of Object.keys(D.STYLES)) { metric[style] = {}; const tail = style === 'block' ? '' : '_' + style; for (const c of S.chars) {
  const [w, draw] = D.glyph(style, c), p = S.ink * S.s + 1.2, X = Math.ceil(p + 12 * S.s), bw = Math.ceil(w * S.s + 2 * X), bh = Math.ceil(128 * S.s + 2 * p), y0 = Math.round(p + 4 * S.s), g = id(), at = (s) => `<g transform="translate(${X} ${y0}) scale(${S.s}) skewX(${D.SLANT[style]})">${s}</g>`;
  metric[style][c] = [NAME[c] || c, +((w + S.gap) * S.s).toFixed(3), X, y0, bw, bh];
  const name = `d_${NAME[c] || c}${tail}`; put(name, 0, 0, bw, bh, at(G(draw(INK, S.ink * 2), 'translate(0 6)') + draw(INK, S.ink * 2)));
  put(name + '_fill', 0, 0, bw, bh, `<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="100"><stop offset=".68" stop-color="#fff"/><stop offset=".68" stop-color="#fff" stop-opacity=".7"/></linearGradient>` + at(draw(`url(#${g})`))); } }

/* Christmas: the plate, the gun and what hangs from the plate's edge. The card is there on the same days as the themes */
for (const theme of T.NAMES) { const reach = [40, 0, W + 40, H];
  put('plate_' + theme, 0, 0, W, H, T.PLATES[theme](plate, W, H, LINE));
  put('barrel_' + theme, BAR.x - 28, BAR.y - 7, BAR.w + 46, BAR.h + 14, G(T.gun(theme, W, end - 3), `translate(0 ${MOVED})`));
  const trim = T.TRIMS[theme](W); put('trim_' + theme, ...found(trim, W + 80), trim); }
// where a drawing is, cut to size
function found(svg, w) { const X = -40, Y = -60, h = 170, k = 2, p = Q.px(svg, [X, Y, w, h], w * k, h * k); let [a, b, c, d] = [w * k, h * k, 0, 0]; for (let i = 3; i < p.length; i += 4) if (p[i] > 6) { const n = (i - 3) / 4, x = n % (w * k), y = Math.floor(n / (w * k)); a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x + 1); d = Math.max(d, y + 1); }
  const [x0, y0] = [Math.floor(a / k), Math.floor(b / k)]; return [X + x0, Y + y0, Math.ceil(c / k) - x0, Math.ceil(d / k) - y0]; }

module.exports = { art, metric, W, H, BAR, LINE, SIZES, STROKES };
const room = (a, k) => { const x = Math.floor(a.x * k + 1e-9), y = Math.floor(a.y * k + 1e-9); return [x, y, Math.ceil((a.x + a.w) * k - 1e-9) - x, Math.ceil((a.y + a.h) * k - 1e-9) - y]; };
const { fork } = require('child_process'), root = path.join(__dirname, '..', 'marks', 'res');
if (require.main === module && process.argv[2] === '--share') process.once('message', ([z, only]) => {
  const dir = path.join(root, 'gui', 'gameface', 'mods', 'lockdown_marks', 'card', String(z)), k = z / 100, over = z < 200 ? 8 : 5; fs.mkdirSync(dir, { recursive: true }); let n = 0, bytes = 0;
  for (const [name, a] of Object.entries(art)) if (new RegExp(only).test(name)) { const [x, y, w, h] = room(a, k), b = Q.png(Q.unpremul(Q.down(Q.px(a.svg, [x / k, y / k, w / k, h / k], w * over, h * over), w * over, h * over, over)), w, h); fs.writeFileSync(path.join(dir, name + '.png'), b); n++; bytes += b.length; if (global.gc && n % 8 === 0) global.gc(); }
  process.send({ n, bytes }, () => process.exit(0));
});
else if (require.main === module) (async () => {
  const only = process.argv[2] || '';
  if (only !== '--places') { const all = await Promise.all(SIZES.map((z) => new Promise((done, failed) => { let answer; const worker = fork(__filename, ['--share'], { execArgv: ['--expose-gc'] }).on('message', (m) => { answer = m; }).on('exit', (code) => (answer && !code ? done(answer) : failed(Error('size ' + z)))); worker.send([z, only]); })));
    console.log(all.reduce((s, a) => s + a.n, 0), 'pictures', Math.round(all.reduce((s, a) => s + a.bytes, 0) / 1024), 'KB'); }
  const py = (o) => JSON.stringify(o).replace(/"/g, "'").replace(/\[/g, '(').replace(/\]/g, ')'), rows = (o) => Object.entries(o).map(([k, v]) => `'${k}': ${py(v)}`).join(', ').replace(/(.{120,150}?\)), /g, '$1,\n    ');
  fs.writeFileSync(path.join(root, 'scripts', 'client', 'lockdown_marks', 'card_art.py'), `# -*- coding: utf-8 -*-
"""Written by source/garage-art.js: the size and place of every picture of the card in the garage. Do not edit."""
WIDTH, HEIGHT = ${W}, ${H}
BAR_X, BAR_Y, BAR_W = ${BAR.x}, ${BAR.y}, ${BAR.w}
MOVED = ${MOVED}      # the barrel is so much lower than in battle
SIZES = ${py(SIZES)}
STROKES = ${STROKES}      # from one stroke of a mark to the next
# picture -> (left, top, width, height), in units of the card
BOXES = {
    ${rows(Object.fromEntries(Object.entries(art).filter(([k]) => !/^d_|_fill$/.test(k)).map(([k, a]) => [k, [a.x, a.y, a.w, a.h]])))}}
# style of the digits -> character -> (picture, how far the next one starts, left edge, top edge, width, height)
GLYPHS = {${Object.entries(metric).map(([style, m]) => `\n '${style}': {\n    ${rows(m)}}`).join(',')}}
`);
})().catch((e) => { console.error(e); process.exit(1); });
