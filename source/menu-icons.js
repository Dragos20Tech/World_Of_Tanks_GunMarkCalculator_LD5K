// The marks panel's icons in the game's mods list, each drawn in a 50 x 50 space. The player chooses between the ones in IN_MOD.
//   node source/menu-icons.js            writes icon_<key>.png (50 px, for the list) and icon_<key>_big.png (320 px, for the menu) into the mod
//   node source/menu-icons.js --all      writes all five ideas as <key>.png (50 px) and <key>-big.png (400 px) into the folder preview
const fs = require('fs'), path = require('path'), Q = require('./raster2'), M = require('./mascot');
const { shades, bigSmile, blush } = require('./small-parts');
const { C, G, L, P, rp, ell, vol, tank, mouths, burst, f, id } = M, INK = '#0d1420', TAU = Math.PI * 2;
const p = (d, fill, w = 0, extra = '') => `<path d="${d}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${extra}/>`;
const clip = (d, s) => { const c = id(); return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${s}</g>`; };
const box = (x, y, w, h, r) => rp([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
const grad = (stops, x1, y1, x2, y2) => { const g = id(); return [`<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`, `url(#${g})`]; };
const low = (d) => G(d, 'translate(0 -106)'), head = (o, t) => G(G(tank({ noGun: true, mouth: 'none', noTie: true, ...o, hullT: 'scale(0)' }), 'translate(-256 -200)'), t);
const necktie = (x, y, k, len = 92) => G(M.tie({ x: 0, y: 0, len }), `translate(${x} ${y}) scale(${k})`);

// a barrel lying along x, with rings where the marks are
const barrel = (x0, x1, r, rings, rw = 4.6) => { const d = box(x0, -r, x1 - x0, 2 * r, .6); return p(d, INK, 2.8) + clip(d, p(`M${x0} ${-r}H${x1}V${r}H${x0}Z`, C.body) + p(`M${x0} ${-r}H${x1}V${-r * .5}H${x0}Z`, C.hi) + p(`M${x0} ${r * .3}H${x1}V${r}H${x0}Z`, C.sh)) + rings.map((x) => { const e = box(x - rw / 2, -r - 1, rw, 2 * r + 2, 1); return p(e, INK, 2.4) + clip(e, p(`M${x - 9} -20H${x + 9}V20H${x - 9}Z`, '#ffffff') + p(`M${x - 9} ${r * .35}H${x + 9}V20H${x - 9}Z`, '#b9cbd9')); }).join(''); };
const brake = (x, r) => { const d = box(x, -r, 8, 2 * r, 1.6); return p(d, INK, 2.8) + clip(d, p(`M${x} -20H${x + 9}V20H${x}Z`, C.steelHi) + p(`M${x} ${-r * .4}H${x + 9}V20H${x}Z`, C.steel) + p(`M${x} ${r * .35}H${x + 9}V20H${x}Z`, C.steelDk)) + p(box(x + 2.6, -r * .55, 2.8, r * 1.1, 1), INK); };
const star = (x, y, R, r, turn = 0) => { const q = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + turn + i * TAU / 10, k = i % 2 ? r : R; return [x + Math.cos(a) * k, y + Math.sin(a) * k]; }), d = rp(q, q.map((_, i) => (i % 2 ? .3 : 1.1))), sh = ['#fff0a0', '#e79a18', '#ffcf45', '#c97d0c', '#ffc22e', '#b86f08', '#ffd65a', '#d88a12', '#ffe27a', '#f0a51e'];
  return p(d, INK, 3) + clip(d, q.map((a, i) => { const b = q[(i + 1) % 10]; return `<path d="M${x} ${y}L${a.map(f)}L${b.map(f)}Z" fill="${sh[i]}" stroke="${sh[i]}" stroke-width=".3"/>`; }).join('')); };

const ICONS = [
  { key: 'ace', name: 'The ace', svg: () => { // the shine in the sunglasses is three marks
    const lens = (d, x) => clip(d, P(d, '#1b2436') + p(`M0 118H512V152H0Z`, '#33456b') + L([0, 36, 72].map((q) => `M${x + q} 96L${x - 44 + q} 236`).join(''), '#ffffff', 18)) + P(d, 'none', 17);
    const glasses = lens('M54 112H232Q244 222 148 226Q60 222 54 112Z', 118) + lens('M280 112H458Q452 222 364 226Q268 222 280 112Z', 346) + L('M230 134Q256 116 282 134', C.ink, 24);
    return necktie(25, 30.6, .15, 84) + head({ eyes: ' ', turretMid: blush(), turretFront: glasses + low(mouths.grin()) }, 'translate(25 20) scale(.0995)');
  } },
  { key: 'aim', name: 'Down the barrel', svg: () => { // looking straight into the gun; the marks are the rings around it
    const x = 25, y = 32, disc = (r, c) => p(ell(x, y, r, r), c), half = (r, c) => clip(ell(x, y, r, r), `<path d="M${x + r} ${y - r}V${y + r}H${x - r}Z" fill="${c}"/>`), ring = (r) => disc(r, '#fff') + half(r, '#c3d3de'), tube = (r) => disc(r, C.body) + half(r, C.sh);
    return head({ eye: { top: .3, ta: 14, py: 16, pr: 36 } }, 'translate(25 17) scale(.0975)') + p(ell(x, y, 16.6, 16.6), INK, 2.8) + tube(16.6) + ring(15.1) + tube(13.4) + ring(11.9) + tube(10.2) + ring(8.7) + p(ell(x, y, 6.6, 6.6), C.steelHi, 1.6) + half(6, C.steel) + disc(4.7, INK) + G(star(0, 0, 4.1, 1.8).replace(/stroke-width="3"/, 'stroke-width="0"'), `translate(${x} ${y + .2})`);
  } },
  { key: 'medal', name: 'The medal', svg: () => { // the red tie is the ribbon, the barrel with its marks lies across the star
    const tail = 'M20.500 7H29.500L33 17L25 24L17 17Z', knot = rp([[18.5, 1.6], [31.5, 1.6], [29, 8.2], [21, 8.2]], 1.4);
    return p(tail, INK, 3) + p(tail, C.red) + p('M25 7H29.500L33 17L25 24Z', C.redDk) + p(knot, '#ff4a50', 2) + star(25, 29.5, 20, 9) + G(barrel(-20, 15, 4.4, [-8.5, 0, 8.5], 4.4) + G(brake(0, 6), 'translate(14.5 0)'), 'translate(25 31.5)');
  } },
  { key: 'gauge', name: 'The gauge', svg: (look = {}) => {
    const x = 25, y = 25.5, R = 18.2, A = (t) => (135 + 270 * t) * Math.PI / 180, pt = (t, r) => [x + Math.cos(A(t)) * r, y + Math.sin(A(t)) * r].map(f), arc = (a, b, c, w) => `<path d="M${pt(a, R)}A${R} ${R} 0 ${(b - a) * 270 > 180 ? 1 : 0} 1 ${pt(b, R)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="butt"/>`;
    // Its own digits, 76 x 100: the lettering's 9 has too small a hole for a number this size.
    const { t: th = 19, k = .143, top = 17.4, slant = -5, gap = 11, ink = 20, low = 66 } = look, B = 27, W9 = 76, inner = B - th * .62;
    const nine = rp([[0, 0], [W9, 0], [W9, 100], [5, 100], [5, 100 - th], [W9 - th, 100 - th], [W9 - th, low], [0, low]], [B, B, B, 4, 4, 7, 3, B]) + rp([[th, th], [W9 - th, th], [W9 - th, low - th], [th, low - th]], inner);
    const five = rp([[4, 0], [70, 0], [70, th], [4 + th, th], [4 + th, 37], [W9, 37], [W9, 100], [0, 100], [0, 100 - th], [W9 - th, 100 - th], [W9 - th, 37 + th], [4, 37 + th]], [4, 4, 4, 3, 3, B, B, 4, 4, inner, inner, 4]);
    const number = (X, Y, a, b) => { const [g, u] = grad([[.5, a], [.62, b]], 0, 0, 0, 100), all = [nine, five].map((d, n) => [d, `translate(${f(X + n * (W9 + gap) * k)} ${Y}) scale(${k}) skewX(${slant})`]); return all.map(([d, t]) => `<path transform="${t}" d="${d}" fill="${INK}" fill-rule="evenodd" stroke="${INK}" stroke-width="${ink}" stroke-linejoin="round"/>`).join('') + g + all.map(([d, t]) => `<path transform="${t}" d="${d}" fill="${u}" fill-rule="evenodd"/>`).join(''); };
    const [g, u] = grad([[0, '#22344f'], [1, '#111b2b']], 0, 5, 0, 46), w = (2 * W9 + gap) * k;
    return p(ell(x, y, 23.4, 23.4), INK) + g + p(ell(x, y, 22.2, 22.2), u) + arc(0, 1, '#33415a', 6.4) + arc(0, .88, C.body, 6.4) + `<path d="M${pt(0, R + 2)}A${R + 2} ${R + 2} 0 1 1 ${pt(.88, R + 2)}" fill="none" stroke="${C.hi}" stroke-width="1.8"/>` + arc(.86, 1, C.gold, 6.4) + [.4, .64, .86].map((t) => `<path d="M${pt(t, R - 4.2)}L${pt(t, R + 4.2)}" stroke="${INK}" stroke-width="5.4"/><path d="M${pt(t, R - 3.8)}L${pt(t, R + 3.8)}" stroke="#fff" stroke-width="3"/>`).join('') + necktie(25, 40, .085, 80) + number(x - w / 2 + .3, top, '#fff3b0', C.gold);
  } },
  { key: 'newmark', name: 'New mark', svg: () => p(rp(burst(25, 24, 13, 25, 17.5, -Math.PI / 2, .08), .8), C.orange, 1.6) + p(rp(burst(25, 24, 13, 21.5, 16, -Math.PI / 2, .08), .8), C.gold) + p(ell(25, 24, 13, 13), '#fff3b0') + necktie(25, 36, .105, 84) + head({ eyes: [156, 356].map((x) => P(rp(burst(x, 162, 5, 96, 46, -Math.PI / 2), 7), C.gold, 15) + P(rp(burst(x - 4, 156, 5, 52, 24, -Math.PI / 2), 4), '#fff0a0')).join(''), turretMid: blush(), turretFront: low(bigSmile(1.15, 1.15)) }, 'translate(25 24.5) scale(.086)') },
];
const png = (svg, size, over) => Q.png(Q.unpremul(Q.down(Q.px(svg, [0, 0, 50, 50], size * over, size * over), size * over, size * over, over)), size, size);
const IN_MOD = ['gauge', 'medal'], write = (dir, name, data) => fs.writeFileSync(path.join(dir, name + '.png'), data);
module.exports = { ICONS, IN_MOD, png };
if (require.main === module) {
  const all = process.argv[2] === '--all', out = path.join(__dirname, '..', 'marks', 'res', 'gui', 'maps', 'mods', 'lockdown_marks'), look = (name, data) => fs.writeFileSync(require('./preview')(name + '.png'), data);
  for (const i of ICONS) { const s = i.svg(); if (all) { look(i.key, png(s, 50, 16)); look(i.key + '-big', png(s, 400, 3)); } else if (IN_MOD.includes(i.key)) { write(out, 'icon_' + i.key, png(s, 50, 16)); write(out, 'icon_' + i.key + '_big', png(s, 320, 3)); } }
}
