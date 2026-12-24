// What does not change in the pictures that explain the marks panel's settings: the scenery behind the panel, and the keys, pointers and signs in front of it.
//   node source/menu-tips.js [folder]
// The panel itself is not in them. lockdown_marks/lessons.py puts it between the two, drawn by the code that also draws it in battle, with everything the player chose.
// writes tip_back<...>.png and tip_front_<setting>.png (912 x 296 for a place of 456 x 148), and for the menu's buttons digits_<style>.png and class_<mascot>.png.
const fs = require('fs'), path = require('path'), Q = require('./raster2'), M = require('./mascot'), D = require('./digits'), { stage } = require('./menu-art'), { cap, ctrl, mouse, box, move, clip } = require('./keys');
const { C, P, rp, burst } = M, W = 456, H = 148, GAP = 8, INK = '#0d1420';
const fade = (s, o) => `<g opacity="${o}">${s}</g>`;

/* scenery, and the small things in it */
const field = (w, x = 118, k = .72) => move(stage, -x * k, -1, k), night = (w) => `<path d="M0 0H${w}V${H}H0Z" fill="#141b3a" opacity=".62"/>`;
const eye = (open) => `<path d="M-12 0Q0 -11 12 0Q0 11 -12 0Z" fill="#fff" stroke="${INK}" stroke-width="2.600" stroke-linejoin="round"/><circle r="4" fill="${INK}"/>` + (open ? '' : `<path d="M-10 9L10 -9" stroke="#fff" stroke-width="6.500" stroke-linecap="round"/><path d="M-10 9L10 -9" stroke="${C.red}" stroke-width="3.400" stroke-linecap="round"/>`);
const pointer = `<path d="M0 0V21.500L5.200 16.800L8.700 24.600L12.600 22.900L9.200 15.300H16.200Z" fill="#fff" stroke="${INK}" stroke-width="2.600" stroke-linejoin="round" paint-order="stroke"/>`;
const padlock = `<path d="M-9 0V-9A9 9 0 0 1 9 -9V0" fill="none" stroke="${INK}" stroke-width="10"/><path d="M-9 0V-9A9 9 0 0 1 9 -9V0" fill="none" stroke="#c9d5e0" stroke-width="5"/>` + P(box(-15, -3, 30, 24, 5), C.gold, 0, `stroke="${INK}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`) + clip(box(-15, -3, 30, 24, 5), `<path d="M-15 13H15V24H-15Z" fill="${C.orange}"/>`) + `<circle cy="7" r="3.400" fill="${INK}"/><path d="M-1.700 8H1.700V14.500H-1.700Z" fill="${INK}"/>`;
const badge = (good) => `<circle r="13" fill="${good ? '#57c23c' : '#e0353d'}" stroke="${INK}" stroke-width="5" paint-order="stroke"/><path d="${good ? 'M-6 .5L-1.700 5L6.500 -4.500' : 'M-5 -5L5 5M5 -5L-5 5'}" fill="none" stroke="#fff" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>`;
const spark = (x, y, r) => P(rp(burst(x, y, 4, r, r * .32, -Math.PI / 2), .6), '#fff0a0', 0, `stroke="${INK}" stroke-width="2" stroke-linejoin="round" paint-order="stroke"`);
const swords = [-1, 1].map((q) => `<g transform="scale(${q} 1) rotate(45)"><path d="M-2.600 8V-17L0 -21L2.600 -17V8Z" fill="#eef4f8" stroke="${INK}" stroke-width="4" stroke-linejoin="round" paint-order="stroke"/><path d="M0 8V-20L2.600 -17V8Z" fill="#b5c5d2"/><path d="M-7.500 7H7.500V10.500H-7.500ZM-2 10.500H2V17H-2Z" fill="${C.gold}" stroke="${INK}" stroke-width="4" stroke-linejoin="round" paint-order="stroke"/></g>`).join('');
const cup = `<path d="M-11 -15Q-21 -15 -19 -7Q-17 0 -8 1M11 -15Q21 -15 19 -7Q17 0 8 1" fill="none" stroke="${INK}" stroke-width="8"/><path d="M-11 -15Q-21 -15 -19 -7Q-17 0 -8 1M11 -15Q21 -15 19 -7Q17 0 8 1" fill="none" stroke="${C.orange}" stroke-width="3.600"/><path d="M-12 -19H12Q13 3 3 6V11H8V17H-8V11H-3V6Q-13 3 -12 -19Z" fill="${C.gold}" stroke="${INK}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"/><path d="M-12 -19H-6Q-7 -2 -2 5Q-13 2 -12 -19Z" fill="#fff0a0"/>`;
// the bars of a battle's screen: the score at the top, a team at each side
const battle = (w, a, b) => `<path d="M${w / 2 - 44} 0H${w / 2 + 44}L${w / 2 + 34} 13H${w / 2 - 34}Z" fill="${INK}" opacity=".72"/><path d="M${w / 2 - 36} 4H${w / 2 - 14}V8H${w / 2 - 32}Z" fill="${a}"/><path d="M${w / 2 + 14} 4H${w / 2 + 36}L${w / 2 + 32} 8H${w / 2 + 14}Z" fill="${b}"/>` + [0, 1, 2, 3, 4, 5].map((i) => `<path d="M0 ${22 + i * 9}H${17 - (i % 3) * 2}V${27 + i * 9}H0Z" fill="${a}" opacity=".85"/><path d="M${w} ${22 + i * 9}H${w - 17 + ((i + 1) % 3) * 2}V${27 + i * 9}H${w}Z" fill="${b}" opacity=".85"/>`).join('');
const bar = (w, share, limit) => { const d = box(0, 0, w, 10, 5), x = w * share, l = w * limit; return P(d, '#33415a', 0, `stroke="${INK}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`) + clip(d, `<path d="M0 0H${x}V10H0Z" fill="${share < limit ? '#dfe9f0' : C.gold}"/><path d="M0 6.500H${x}V10H0Z" fill="${INK}" opacity=".16"/>`) + `<path d="M${l} -5V15" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${l} -5V15" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`; };

/* one picture: its scenes side by side */
const strip = (n, inside) => Array.from({ length: n }, (_, i) => { const w = (W - GAP * (n - 1)) / n; return { w, svg: inside(i, w) }; });
const shell = (x, y, k, r = 0) => move(M.shell(5.5 / .085, 8 / .085, 0), x, y, k * .085, r);
const hops = [[20, 122, -1], [54, 128, 0], [88, 122, 1]].map(([x, y, d]) => `<path d="M${x} ${y}l${d * 5} 11" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${x} ${y}l${d * 5} 11" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/>`).join('');
const glory = `<g opacity=".8">${Array.from({ length: 12 }, (_, i) => `<path d="M54 76L${54 + 120 * Math.cos(i * Math.PI / 6 - .13)} ${76 + 120 * Math.sin(i * Math.PI / 6 - .13)}L${54 + 120 * Math.cos(i * Math.PI / 6 + .13)} ${76 + 120 * Math.sin(i * Math.PI / 6 + .13)}Z" fill="#ffe28a"/>`).join('')}</g>`;
const track = `<path d="M92 40L122 58" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M124 47V60H110" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M92 40L122 58M124 47V60H110" fill="none" stroke="#fff" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>`; // from the old place to the new one

const marksOf = { // the signs the game has for its classes
  light: '', medium: 'M-14 14L14 -14', heavy: 'M-19.500 14L8.500 -14M-8.500 14L19.500 -14' };
const sign = (c, k = 1) => { const d = c === 'td' ? 'M-13 -10H13L0 13Z' : c === 'spg' ? 'M-10.500 -10.500H10.500V10.500H-10.500Z' : 'M0 -14L14 0L0 14L-14 0Z';
  return `<g transform="scale(${k})">` + P(d, '#fff', 0, `stroke="${INK}" stroke-width="7" stroke-linejoin="round" paint-order="stroke"`) + (marksOf[c] ? clip(d, `<path d="${marksOf[c]}" stroke="${INK}" stroke-width="3.600"/>`) : '') + '</g>'; };
const BACK = {
  back2: () => strip(2, (i, w) => field(w)),
  back3: () => strip(3, (i, w) => field(w)),
  back_reactions: () => strip(4, (i, w) => field(w, 200, .8) + (i === 1 ? glory : '')),
  back_sunglasses: () => strip(2, (i, w) => field(w, 150, .8)),
  back_only_random_battles: () => strip(2, (i, w) => field(w) + (i ? night(w) : '') + battle(w, '#7dd062', '#ee5850')),
}, FRONT = {
  // the pointer stays where it is, and the panel changes its size around it: as in battle
  size: () => strip(2, (i) => move(pointer, 112, 108, .95) + move(ctrl(), 10, 8) + move(mouse(i === 1), 88, 27, .74)),
  reactions: () => strip(4, (i, w) => ['', spark(20, 28, 11) + spark(88, 24, 9) + spark(96, 124, 8), hops + shell(78, 6, 1.5, 38), `<path d="M0 0H${w}V${H}H0Z" fill="#111924" opacity=".28"/>`][i]),
  sunglasses: () => strip(2, (i) => shell(18, 117, 1.15) + move(bar(166, i ? .84 : .5, .72), 40, 122) + (i ? spark(186, 26, 13) + spark(26, 40, 9) : '')),
  locked: () => strip(2, (i) => (i ? track + move(pointer, 178, 105, 1.2) + move(ctrl(), 160, 11) : move(pointer, 172, 98, 1.3) + move(padlock, 196, 31, 1.15))),
  key: () => strip(2, (i) => move(cap(eye(!i), 48, 38, Boolean(i)), 88, 13)),
  only_random_battles: () => strip(2, (i, w) => (i ? move(cup, w / 2, 38, .9) : move(swords, w / 2, 38, .95)) + move(badge(!i), 194, 128)),
  mascot_auto: () => strip(3, (i) => move(sign(['light', 'heavy', 'spg'][i]), 126, 21)),
};
// a sample of a style of digits, 150 x 42
const sample = (style) => { let x = 0, back = '', front = ''; const g = '<linearGradient id="pale" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="100"><stop offset=".68" stop-color="#ffffff"/><stop offset=".68" stop-color="#cfe0ec"/></linearGradient>';
  for (const c of '95.68%') { const [w, draw] = D.glyph(style, c), at = (d) => `<g transform="translate(${x} 0) skewX(${D.SLANT[style]})">${d}</g>`; back += at(`<g transform="translate(0 6)">${draw(INK, 22)}</g>` + draw(INK, 22)); front += at(draw('url(#pale)')); x += w + 7; }
  return g + move(back + front, 75 - (x - 7 - (D.SLANT[style] ? 10 : 0)) * .28 / 2, 7, .28); };
// every scene is drawn on its own, with a margin, and gets its round corners here: the drawing library stumbles over parts that touch the edge
const picture = (cells) => {
  const k = 2, over = 3, z = k * over, M = 24, all = new Uint8Array(W * z * H * z * 4), R = 6 * z; let left = 0;
  for (const { w, svg } of cells) {
    const cw = w * z, ch = H * z, pw = cw + 2 * M * z, p = Q.px(svg, [-M, -M, w + 2 * M, H + 2 * M], pw, ch + 2 * M * z);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const dx = Math.max(R - x - .5, x + .5 - cw + R, 0), dy = Math.max(R - y - .5, y + .5 - ch + R, 0); if (dx * dx + dy * dy <= R * R) { const a = (Math.round(y + M * z) * pw + x + M * z) * 4; all.set(p.subarray(a, a + 4), (y * W * z + left + x) * 4); } }
    left += cw + GAP * z;
  }
  return Q.unpremul(Q.down(all, W * z, H * z, over));
};
const small = (svg, w, h, k = 2) => { const over = 4; return Q.png(Q.unpremul(Q.down(Q.px(svg, [0, 0, w, h], w * k * over, h * k * over), w * k * over, h * k * over, over)), w * k, h * k); };
if (require.main === module) {
  const out = process.argv[2] || path.join(__dirname, '..', 'marks', 'res', 'gui', 'maps', 'mods', 'lockdown_marks'), save = (name, png) => fs.writeFileSync(path.join(out, name + '.png'), png);
  fs.mkdirSync(out, { recursive: true });
  for (const [name, cells] of Object.entries(BACK)) save('tip_' + name, Q.png(picture(cells()), W * 2, H * 2));
  for (const [name, cells] of Object.entries(FRONT)) save('tip_front_' + name, Q.png(picture(cells()), W * 2, H * 2));
  for (const style of Object.keys(D.STYLES)) save('digits_' + style, small(sample(style), 150, 42, 4));
  for (const c of ['light', 'medium', 'heavy', 'td', 'spg']) save('class_' + c, small(move(sign(c), 18, 18), 36, 36));
}
