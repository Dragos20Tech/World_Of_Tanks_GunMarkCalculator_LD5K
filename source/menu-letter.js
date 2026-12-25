// The pictures of the marks panel's Feedback tab: what the player's own mascot holds on the four buttons, and the postcard's stamp, postmark and striped edge.
//   node source/menu-letter.js          writes letter_*.png into the mod
//   node source/menu-letter.js --sheet   draws a sheet of them, preview/menu-letter.png
const fs = require('fs'), path = require('path'), Q = require('./raster2'), M = require('./mascot');
const { rp, ell, f, id, G, burst } = M, INK = '#0d1420', RED = '#e0323a', BLUE = '#2c4f9e';
const p = (d, fill, w = 0, extra = '') => `<path d="${d}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${extra}/>`;
const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const clip = (d, s) => { const c = id(); return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${s}</g>`; };
const box = (x, y, w, h, r) => rp([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r), O = 3.2;
// a shape with light on its left and shade on its right
const solid = (d, [body, hi, sh], left, right) => p(d, INK, O) + clip(d, p('M-40 -60H90V90H-40Z', body) + p(`M-40 -60H${left}V90H-40Z`, hi) + p(`M${right} -60H90V90H${right}Z`, sh));

const PARTS = {
  // something is wrong in the garage: a spanner
  garage: [60, 60, () => { const d = 'M-5.500 25V-5.500C-11.500 -8 -14.500 -13 -14.500 -18.500C-14.500 -24 -11 -28.500 -6.500 -30.500V-19.500L0 -16L6.500 -19.500V-30.500C11 -28.500 14.500 -24 14.500 -18.500C14.500 -13 11.500 -8 5.500 -5.500V25C5.500 28 3 30 0 30C-3 30 -5.500 28 -5.500 25Z'; return G(solid(d, ['#a9b9c9', '#dbe5ee', '#75879a'], -2.6, 2.8) + p(ell(0, 23.6, 2.2, 2.2), INK), 'translate(30 30) rotate(34) scale(.86)'); }],
  // or in battle: something blew up
  battle: [60, 60, () => p(rp(burst(30, 30, 10, 27, 16.5, .12), .8), INK, O) + p(rp(burst(30, 30, 10, 27, 16.5, .12), .8), '#f7862a') + p(rp(burst(30, 30, 10, 20.5, 12.5, .12), .8), '#ffd321') + p('M26.700 18.500H33.300L32.200 32.500H27.800Z', INK) + p(ell(30, 37.6, 2.9, 2.9), INK)],
  // an idea
  idea: [60, 60, () => { const glass = 'M30 9C39.500 9 46 15.800 46 24.200C46 31.500 40.500 34.500 38.800 41H21.200C19.500 34.500 14 31.500 14 24.200C14 15.800 20.500 9 30 9Z', foot = box(22.6, 42, 14.8, 11, 3.2);
    return line('M30 1.500V3M8 9.500L9.300 10.700M52 9.500L50.700 10.700M3.500 25H5.300M56.500 25H54.700', '#ffd321', 3.2) + p(foot, INK, O) + p(foot, '#a9b9c9') + clip(foot, p('M20 45.500H40V47.800H20ZM20 50H40V54H20Z', '#75879a')) + p(glass, INK, O) + p(glass, '#ffd321') + clip(glass, p('M36 0H60V60H33C42 40 42 20 36 0Z', '#eba21a') + p(ell(23, 20, 4, 6.4), '#fff6c4')) + line('M25 40L23.800 28L30 31.500L36.200 28L35 40', '#a35f00', 2.1); }],
  // or something else: a word
  other: [60, 60, () => { const d = 'M14 9H46C51 9 54.500 12.500 54.500 17V33C54.500 37.500 51 41 46 41H29L16.500 52.500V41H14C9 41 5.500 37.500 5.500 33V17C5.500 12.500 9 9 14 9Z'; return p(d, INK, O) + p(d, '#ffffff') + clip(d, p('M0 33.500H60V60H0Z', '#cddae4')) + [18.5, 30, 41.5].map((x) => p(ell(x, 25, 3.5, 3.5), INK)).join(''); }],
};

// beside the numbers of the player's tank. How much of the way to a mark it has done: a ring that fills up
const percent = () => { const ring = (c, w, more = '') => `<circle cx="30" cy="30" r="21" fill="none" stroke="${c}" stroke-width="${w}" ${more}/>`;
  return ring(INK, 15) + p(ell(30, 30, 17, 17), '#1b2436') + ring('#46546a', 8.500) + ring('#ffd321', 8.500, `stroke-dasharray="${f(Math.PI * 42 * .7)} 200" transform="rotate(-90 30 30)"`) + line('M35.500 23L24.500 37', '#ffffff', 3.4) + p(ell(24.4, 25, 3.7, 3.7), '#ffffff') + p(ell(35.6, 35, 3.7, 3.7), '#ffffff'); };
// its average damage: the shell that is also beside it on the card in the garage
const average = () => G(M.shell(0, 0, 0), 'translate(15 27) scale(.29)');
// the marks on its gun: the ones it has are white, the others only an outline, as on the panel
const barrel = (n) => () => { const tube = box(3, 12, 90, 24, 5), mark = (x) => box(x, 9, 15, 30, 3);
  return p(tube, INK, 5) + clip(tube, p('M0 0H96V48H0Z', '#33415a') + p('M0 12H96V17H0Z', '#4f6385') + p('M0 28H96V48H0Z', '#222e44')) + [15, 40.5, 66].map((x, i) => (i < n ? p(mark(x), INK, 5) + p(mark(x), '#ffffff') + clip(mark(x), p('M0 29H96V48H0Z', '#b9cbd9')) : p(mark(x), INK, 0, 'fill-opacity=".45"') + `<path d="${mark(x)}" fill="none" stroke="#dbe5ee" stroke-width="2.4" stroke-dasharray="5 3.500"/>`)).join(''); };

/* the stamp, 104 x 128: a frame with a window, which has the colour the menu gives it and the mascot in it */
const W = 104, H = 128, WINDOW = [10, 10, 84, 86];
const teeth = () => { const r = 3.1, holes = []; for (let i = 0; i <= 12; i++) { const x = 4 + i * 8; holes.push([x, 0], [x, H]); } for (let i = 0; i <= 15; i++) { const y = 4 + i * 8; holes.push([0, y], [W, y]); } return holes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#000"/>`).join(''); };
const stamp = () => { const m = id(), [x, y, w, h] = WINDOW;
  const five = 'M0 0H15.500V4.600H5.200V8H10.500C14.300 8 16.300 10.200 16.300 13.600V15.200C16.300 18.800 14.200 21 10.500 21H0V16.400H9.500C10.700 16.400 11.300 15.900 11.300 14.900V13.800C11.300 12.800 10.700 12.300 9.500 12.300H0Z', kay = 'M19.200 0H24.400V8L30.600 0H36.900L29.200 9.700L37.300 21H30.900L24.400 11.700V21H19.200Z';
  return `<mask id="${m}"><path d="M0 0H${W}V${H}H0Z" fill="#fff"/>${teeth()}<path d="${box(x, y, w, h, 2)}" fill="#000"/></mask><g mask="url(#${m})"><path d="M0 0H${W}V${H}H0Z" fill="#ffffff"/><path d="M0 ${H - 2}H${W}V${H}H0Z" fill="#d5dfe8"/></g><path d="${box(x, y, w, h, 2)}" fill="none" stroke="${INK}" stroke-width="1.8"/>` + G(p(five, INK) + p(kay, INK), 'translate(12 101) scale(.78)') + [0, 1, 2].map((i) => p(box(72 + i * 7.6, 101, 4.8, 16.4, 1), RED)).join(''); };
// what shines behind the mascot
const rays = () => Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6 + .13, b = a + Math.PI / 12, q = (t) => `${f(42 + Math.cos(t) * 90)} ${f(52 + Math.sin(t) * 90)}`; return p(`M42 52L${q(a)}L${q(b)}Z`, '#ffffff', 0, 'fill-opacity=".24"'); }).join('') + p('M0 66H84V86H0Z', INK, 0, 'fill-opacity=".2"');
// the post office was here: the three marks and a star in a ring, and four waves
const postmark = () => { const c = '#22345c', waves = [-15, -5, 5, 15].map((y) => `M88 ${46 + y}c6 -5 12 -5 18 0s12 5 18 0s12 -5 18 0`).join(''), s = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4.6 : 11; return [46 + Math.cos(a) * r, 34 + Math.sin(a) * r]; });
  return G(`<g opacity=".88">${line(ell(46, 46, 39, 39), c, 3.4)}${line(ell(46, 46, 31, 31), c, 1.8)}${p(rp(s, .6), c)}${[35, 43.4, 51.8].map((x) => p(box(x, 50.5, 5.4, 15, 1), c)).join('')}${line(waves, c, 3)}</g>`, 'rotate(-9 75 46)'); };
// the edge of airmail
const edge = () => { let s = ''; for (let x = -40; x < 1240; x += 60) s += p(`M${x} 10L${x + 7} 0H${x + 29}L${x + 22} 10Z`, RED) + p(`M${x + 30} 10L${x + 37} 0H${x + 59}L${x + 52} 10Z`, BLUE); return s; };

/* Twitch's own logo, 48 x 56, in its two official looks: purple with a white face, and white for a purple ground. Its shape is not changed. */
const GLITCH = 'M6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0z', FACE = 'M20.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z', EYES = 'M11.571 4.714h1.715v5.143H11.57zM16.286 4.714H18v5.143h-1.714z', TWITCH = '#9146ff';
const glitch = (body, inside, eyes) => () => G(p(GLITCH, body) + p(FACE, inside) + p(EYES, eyes), 'translate(-4 0) scale(2.3333)');
// for the purple ground only the outline and the eyes are white
const glitchOn = glitch('#ffffff', TWITCH, '#ffffff');
/* GitHub's own mark as it is in their Octicons (mark-github, 24 x 24), black, and white for a black ground. Its shape is not changed. */
const OCTOCAT = 'M10.226 17.284c-2.965-.36-5.054-2.493-5.054-5.256 0-1.123.404-2.336 1.078-3.144-.292-.741-.247-2.314.09-2.965.898-.112 2.111.36 2.83 1.01.853-.269 1.752-.404 2.853-.404 1.1 0 1.999.135 2.807.382.696-.629 1.932-1.1 2.83-.988.315.606.36 2.179.067 2.942.72.854 1.101 2 1.101 3.167 0 2.763-2.089 4.852-5.098 5.234.763.494 1.28 1.572 1.28 2.807v2.336c0 .674.561 1.056 1.235.786 4.066-1.55 7.255-5.615 7.255-10.646C23.5 6.188 18.334 1 11.978 1 5.62 1 .5 6.188.5 12.545c0 4.986 3.167 9.12 7.435 10.669.606.225 1.19-.18 1.19-.786V20.63a2.9 2.9 0 0 1-1.078.224c-1.483 0-2.359-.808-2.987-2.313-.247-.607-.517-.966-1.034-1.033-.27-.023-.359-.135-.359-.27 0-.27.45-.471.898-.471.652 0 1.213.404 1.797 1.235.45.651.921.943 1.483.943.561 0 .92-.202 1.437-.719.382-.381.674-.718.944-.943';
const octocat = (c) => () => G(p(OCTOCAT, c), 'translate(-.87 -1.15) scale(1.739)');

// name -> [width, height, how many pixels for each of them, the drawing]
const ALL = { ...Object.fromEntries(Object.entries(PARTS).map(([k, [w, h, draw]]) => [k, [w, h, 2, draw]])), percent: [60, 60, 2, percent], average: [30, 60, 2, average], ...Object.fromEntries([0, 1, 2, 3].map((n) => ['marks_' + n, [96, 48, 2, barrel(n)]])), stamp: [W, H, 2.5, stamp], rays: [84, 86, 2, rays], postmark: [152, 96, 2.5, postmark], edge: [1200, 10, 1.6, edge], twitch: [48, 56, 3, glitch(TWITCH, '#ffffff', TWITCH)], twitch_on: [48, 56, 3, glitchOn], github: [40, 40, 3, octocat('#1f2328')], github_on: [40, 40, 3, octocat('#ffffff')] };
const png = ([w, h, k, draw]) => { const a = Math.round(w * k), b = Math.round(h * k), over = 6; return Q.png(Q.unpremul(Q.down(Q.px(draw(), [0, 0, w, h], a * over, b * over), a * over, b * over, over)), a, b); };
if (process.argv[2] === '--sheet') { let x = 10; const svg = '<path d="M0 0H960V220H0Z" fill="#8a97a6"/>' + Object.entries(ALL).filter(([k]) => k !== 'edge').map(([, [w, , , draw]]) => { const s = G(draw(), `translate(${x} 20)`); x += w + 14; return s; }).join('') + G(edge(), 'translate(10 180)'); fs.writeFileSync(require('./preview')('menu-letter.png'), Q.png(Q.unpremul(Q.px(svg, [0, 0, 960, 220], 1920, 440)), 1920, 440)); }
else { const out = path.join(__dirname, '..', 'marks', 'res', 'gui', 'maps', 'mods', 'lockdown_marks'); let size = 0; for (const [k, a] of Object.entries(ALL)) { const b = png(a); size += b.length; fs.writeFileSync(path.join(out, `letter_${k}.png`), b); } console.log(Object.keys(ALL).length + ' pictures, ' + Math.round(size / 1024) + ' KB'); }
