// The portrait of LocKDowN5K_ in the corner of the menu: the picture from Twitch, cut round, and a film of what moves behind the head.
//   node source/portrait.js   writes marks/res/gui/maps/mods/lockdown_marks/portrait.png and portrait_film.png
// portrait.png (in this folder) is the part of that picture from 190, 110 to 810, 730. It is shown as it is: only banknotes and stars like the ones in it are added.
const fs = require('fs'), path = require('path'), Q = require('./raster2'), { squeeze } = require('./squeeze-pictures');
const out = path.join(__dirname, '..', 'marks', 'res', 'gui', 'maps', 'mods', 'lockdown_marks');
const SIDE = 620, EDGE = 128, ACROSS = 10, DOWN = 6, FRAMES = ACROSS * DOWN, MIDDLE = SIDE / 2, ROUND = MIDDLE - 14; // the film has FRAMES pictures in rows; the same numbers are in menu.js
const save = (name, svg, w, h, vb) => { const b = squeeze(Q.png(Q.unpremul(Q.px(svg, vb, w, h)), w, h)); fs.writeFileSync(path.join(out, name), b); console.log(name, w, h, b.length); };

// the outline of head and shoulders in that picture, so that the notes fall behind them
const OUTLINE = 'M200 730L240 700L340 690L370 690L400 652L440 590L447 545L430 522L400 480L375 455L352 432L337 405L327 380L322 350L320 320L324 295L340 277L350 255L370 233L398 215L427 198L460 192L490 184L520 180L530 169L562 180L592 190L588 176L614 193L628 210L638 226L639 244L647 243L644 262L634 279L619 286L638 312L653 338L657 350L659 374L655 392L682 416L684 426L670 450L674 470L673 505L678 540L670 556L648 567L618 573L613 600L652 624L702 639L782 659L830 740L200 740Z';
const person = OUTLINE.replace(/([ML])(\d+) (\d+)/g, (_, c, x, y) => `${c}${x - 190} ${y - 110}`);

const turn = (n) => Math.sin(n * 2 * Math.PI);
// a banknote as in the picture. flat: how much of it one sees while it flutters
const note = (x, y, angle, flat, k) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${k} ${(k * flat).toFixed(3)})"><path d="M-62 -31Q-20 -41 18 -31T62 -33V31Q22 41 -18 31T-62 33Z" fill="#d9cf92" stroke="#2f2f1d" stroke-width="9" stroke-linejoin="round"/><path d="M-48 -20Q-16 -28 16 -20T48 -21V20Q18 28 -16 20T-48 21Z" fill="#a9a468"/><ellipse rx="17" ry="17" fill="#e9e2b0"/><path d="M5 -9Q-7 -12 -6 -4T5 4T-6 9M0 -14V14" fill="none" stroke="#55552f" stroke-width="4.500"/></g>`;
const star = (x, y, r) => (r < 3 ? '' : `<path d="M${x} ${y - r}Q${x + r * .16} ${y - r * .16} ${x + r * .72} ${y}Q${x + r * .16} ${y + r * .16} ${x} ${y + r}Q${x - r * .16} ${y + r * .16} ${x - r * .72} ${y}Q${x - r * .16} ${y - r * .16} ${x} ${y - r}Z" fill="#ffd75e" stroke="#5a3d10" stroke-width="5" stroke-linejoin="round" paint-order="stroke"/>`);

// [where it falls, when it begins (0 to 1 of the film), its size, which way it leans]. Behind the head, and at both sides also in front of the shoulders, never over the face
const BEHIND = [[92, .02, 1.05, 18], [214, .36, .85, -24], [352, .71, .9, 14], [470, .15, .85, -12], [548, .52, 1.1, 26]], BEFORE = [[58, .55, 1.2, -20], [574, .03, 1.2, -16]];
const STARS = [[128, 76, .1, 46], [530, 118, .45, 50], [60, 300, .8, 36], [566, 330, .25, 38]];
const fall = (list, t) => list.map(([x, at, k, lean], i) => { const p = (t + at) % 1; return note(x + 16 * turn(p * 2 + i * .3), -60 + p * (SIDE + 120), lean + 24 * turn(p * 2 + i * .21), .62 + .38 * turn(p * 3 + i * .37), k); }).join('');
const scene = (t) => `<g clip-path="url(#round)"><g clip-path="url(#behind)">${fall(BEHIND, t)}${STARS.map(([x, y, at, r]) => star(x, y, r * Math.max(0, turn(t * 2 + at)))).join('')}</g>${fall(BEFORE, t)}</g>`;
const defs = `<defs><clipPath id="round"><circle cx="${MIDDLE}" cy="${MIDDLE}" r="${ROUND}"/></clipPath><clipPath id="behind"><path clip-rule="evenodd" d="M-20 -20H${SIDE + 20}V${SIDE + 20}H-20Z${person}"/></clipPath></defs>`;

const picture = fs.readFileSync(path.join(__dirname, 'portrait.png')).toString('base64');
const still = `<g clip-path="url(#round)"><image width="${SIDE}" height="${SIDE}" href="data:image/png;base64,${picture}"/></g>`;
if (require.main === module) {
  save('portrait.png', defs + still, EDGE, EDGE, [0, 0, SIDE, SIDE]);
  let film = ''; for (let i = 0; i < FRAMES; i++) film += `<g transform="translate(${(i % ACROSS) * SIDE} ${Math.floor(i / ACROSS) * SIDE})">${scene(i / FRAMES)}</g>`;
  save('portrait_film.png', defs + film, EDGE * ACROSS, EDGE * DOWN, [0, 0, SIDE * ACROSS, SIDE * DOWN]);
}
module.exports = { defs, still, scene, SIDE };
