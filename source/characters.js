// The marks panel's four characters: a pirate, a viking, a sniper and a warrior. They are tanks of no class in particular, so they suit every tank, and each has
// a face for every mood, things of its own around it, and three little acts: one while nothing happens, one for damage and one for a new mark.
//   faces.<face>()   in the tank's colours, without anything on top. calm2 and grin2 are the same moods for a moment: a blink, a wink
//   back, hat, prop, fx   the layers around the face, each with its pictures: behind it, on it, in front of it, and what flies about. Their colours never change
//   rest             what the layers show between two acts
//   acts             lists of [seconds, { layer: [picture, right, down] }], in panel units. A layer that is not named shows what it does at rest;
//                    'face' takes no picture but the end of a face's name: '2' is the mood's other face, where it has one. An empty name hides a layer
const M = require('./mascot'), { bigSmile, blush } = require('./small-parts');
const { C, G, L, P, rp, ell, vol, tank, mouths, eye, burst, hand, id } = M;
const head = (o) => tank({ noGun: true, mouth: 'none', noTie: true, hullT: 'scale(0)', noCup: true, ...o });
const clip = (d, s) => { const c = id(); return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${s}</g>`; };
const flip = (s) => G(s, 'translate(512 0) scale(-1 1)'), both = (s) => s + flip(s);
const spin = (s, x, y, r, k = 1) => G(s, `translate(${x} ${y}) rotate(${r}) scale(${k})`); // something drawn around 0,0
const mouth = (s, y = -78, k = .9, x = 0) => G(s, `translate(${256 + x} ${262 + y + 78}) scale(${k}) translate(-256 -340)`);
const eyes = (e, y = 180, xs = [160, 352]) => xs.map((x, i) => eye(x, y, { rx: 56, ry: 58, ...e, ...(i ? e.R : e.L), ta: (i ? -1 : 1) * ((i ? e.R : e.L) || e).ta || (i ? -1 : 1) * (e.ta || 0) })).join('');
const INK = C.ink, WHITE = '#ffffff';

/* gold, for every new mark: each of them sees it in his own way */
const coin = (x, y, r = 34, turn = 1) => { const w = r * turn, d = ell(x, y, w, r); return P(d, C.goldDk, 11) + (turn > .32 ? clip(d, P(ell(x - r * .08, y - r * .08, w * .92, r * .92), C.gold) + P(ell(x - r * .06, y - r * .06, w * .66, r * .66), '#f0a51c') + P(ell(x + r * .02, y + r * .02, w * .62, r * .62), C.gold)) + G(P(rp(burst(0, 0, 5, r * .5, r * .24, -Math.PI / 2), 2), '#fff6c0'), `translate(${x} ${y}) scale(${turn} 1)`) : P(ell(x - w * .12, y, w * .7, r * .9), '#ffe07a')) + P(d, 'none', 9); };
const bolt = (x, y, k = 1) => G(P('M16 -84L-46 14H-8L-22 82L48 -18H8L34 -84Z', C.gold, 13) + P('M10 -72L-26 2H2L14 -28Z', '#fff0a0'), `translate(${x} ${y}) scale(${k})`);
const flame = (x, y, k = 1) => G(P('M-2 -92C10 -58 52 -40 50 14C48 56 22 74 0 74C-26 74 -50 54 -50 16C-50 -8 -34 -20 -30 -46C-16 -38 -12 -26 -12 -16C0 -34 2 -62 -2 -92Z', '#ff8420', 13) + P('M2 -34C10 -14 32 -2 30 28C28 54 12 64 0 64C-16 64 -30 52 -30 30C-30 14 -20 6 -16 -8C-8 -2 -6 4 -6 10C2 0 4 -16 2 -34Z', C.gold) + P('M0 14C10 26 16 34 14 46C12 58 6 62 0 62C-8 62 -15 56 -15 44C-15 34 -6 28 0 14Z', '#fff6c0'), `translate(${x} ${y}) scale(${k})`);
const target = (x, y, r = 62) => P(ell(x, y, r, r), C.gold, 13) + P(ell(x, y, r * .72, r * .72), WHITE) + P(ell(x, y, r * .5, r * .5), C.gold) + P(ell(x, y, r * .26, r * .26), C.red) + L(`M${x - r * .62} ${y - r * .5}A${r * .8} ${r * .8} 0 0 1 ${x - r * .1} ${y - r * .8}`, '#fff6c0', 8);
const gleam = (x, y, r, c = WHITE, turn = 0, ink = 7) => G(P(`M0 ${-r}C${r * .1} ${-r * .1} ${r * .1} ${-r * .1} ${r} 0C${r * .1} ${r * .1} ${r * .1} ${r * .1} 0 ${r}C${-r * .1} ${r * .1} ${-r * .1} ${r * .1} ${-r} 0C${-r * .1} ${-r * .1} ${-r * .1} ${-r * .1} 0 ${-r}Z`, c, ink), `translate(${x} ${y}) rotate(${turn})`);
const lens = (d, shine) => P(d, '#1b2436', 14) + clip(d, L(shine, '#6f84ad', 13));

/* ---------- the pirate: one good eye, a gold tooth, and a parrot that sees everything first ---------- */
const pirate = (() => {
  const D = rp([[128, 92], [384, 92], [456, 158], [474, 226], [430, 304], [82, 304], [38, 226], [56, 158]], [40, 40, 34, 34, 36, 36, 34, 34]);
  const patch = (y = 0, r = 0) => G(L('M-62 -26L-150 -44M58 -34L210 -92', INK, 13) + P(rp([[-62, -40], [62, -46], [58, 26], [4, 60], [-54, 30]], [18, 18, 30, 24, 30]), '#262c40', 12) + L('M-34 -18Q0 -26 32 -22', '#59658a', 9), `translate(160 ${184 + y}) rotate(${r})`);
  const good = (o) => eye(352, 184, { rx: 60, ry: 60, ...o }), brow = (y, a, bend = 14) => G(L(`M-54 6Q0 ${-bend} 54 0`, INK, 24), `translate(352 ${y}) rotate(${a})`);
  const goldTooth = (x, y, w = 28, h = 26, r = 0) => G(P(rp([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2 - 2, h / 2], [-w / 2 + 2, h / 2]], 5), C.gold, 7) + L(`M${-w * .2} ${-h * .22}V${h * .1}`, '#fff6c0', 5), `translate(${x} ${y}) rotate(${r})`);
  const stubble = [[112, 262], [134, 280], [158, 268], [360, 280], [384, 264], [404, 278], [98, 240], [414, 246]].map(([x, y]) => P(ell(x, y, 5, 5), C.deep)).join('');
  const ring = `<circle cx="64" cy="300" r="23" fill="none" stroke="${INK}" stroke-width="22"/><circle cx="64" cy="300" r="23" fill="none" stroke="${C.gold}" stroke-width="9"/>`;
  const sly = (() => { const d = 'M196 262Q276 276 346 232Q352 286 278 292Q214 292 196 262Z'; return clip(d, P(d, WHITE) + L('M236 250V300M270 250V300M304 240V300', INK, 7) + goldTooth(287, 268, 34, 44, -6)) + P(d, 'none', 13) + L('M338 222Q356 222 360 240', INK, 12); })();
  const laugh = mouth(bigSmile(1.12, .98)) + goldTooth(300, 236, 27, 25, 2);
  const face = (o) => head({ turretD: D, ...o });
  // the captain's hat, with a skull over two crossed guns
  const hatD = 'M8 122C22 70 66 34 118 14C142 -66 190 -112 256 -112C322 -112 370 -66 394 14C446 34 490 70 504 122C420 86 340 74 256 74C172 74 92 86 8 122Z';
  const bone = (r) => spin(P(rp([[-74, -9], [74, -9], [74, 9], [-74, 9]], 4), '#f4f1e4', 9) + P(rp([[58, -15], [80, -15], [80, 15], [58, 15]], 4), '#f4f1e4', 9), 256, 4, r);
  const skull = bone(24) + bone(156) + P('M256 -60C296 -60 312 -34 310 -8C308 10 298 14 292 20V40H220V20C214 14 204 10 202 -8C200 -34 216 -60 256 -60Z', '#f4f1e4', 10) + P(ell(236, -8, 13, 15), INK) + P(ell(276, -8, 13, 15), INK) + P('M256 8L249 20H263Z', INK) + L('M244 30V40M268 30V40', INK, 6);
  const trim = 'M8 122C92 86 172 74 256 74C340 74 420 86 504 122';
  const hat = vol(hatD, { base: '#333b58', hi: '#6474a3', sh: '#1d2338', S: [20, 18], H: [12, 12], ink: 13 }) + clip(hatD, L(trim, C.gold, 34) + L(trim, C.goldDk, 14)) + P(hatD, 'none', 13) + skull;
  // the parrot on its brim
  const parrot = ({ wing = 0, beak = 0, look = 0, tail = 0 } = {}) => {
    const feathers = spin(P('M-15 0Q-24 66 -10 100Q0 108 10 100Q22 60 15 0Z', C.redDk, 11) + P('M-7 50Q-10 84 0 96Q9 84 8 50Z', C.gold), 22, 116, 14 + tail);
    const wingD = wing ? 'M6 4C-34 -30 -86 -52 -112 -40C-106 -26 -98 -22 -88 -18C-100 -12 -100 -2 -84 2C-90 10 -82 18 -66 16C-44 30 -12 30 6 24Z' : 'M-14 -22C-40 -4 -42 40 -20 70C2 58 14 26 8 -14Z';
    const w = spin(P(wingD, C.redDk, 11) + (wing ? L('M-84 -28L-34 -6M-78 -4L-36 6', C.gold, 9) : L('M-20 58L-10 30M-30 38L-20 16', C.gold, 9)), wing ? 22 : 20, 62, wing === 2 ? -52 : wing ? 22 : 0);
    const h = spin(P(beak ? 'M20 -22C54 -34 78 -14 74 14C62 4 44 0 24 6Z' : 'M20 -22C54 -34 78 -8 62 22C56 8 44 4 24 10Z', C.gold, 10) + (beak ? P('M22 8C40 6 54 14 56 28C40 32 26 26 20 18Z', C.goldDk, 9) : '') + P(ell(0, 0, 38, 36), C.red, 11) + P('M8 -20C24 -22 36 -8 32 8C22 18 8 14 4 2Z', WHITE) + P(ell(18, -4, 8.5, 9.5), INK) + P('M-10 -34C-22 -58 -8 -66 0 -58C6 -68 20 -62 14 -36Z', C.red, 10), 34, 14, look);
    return feathers + P('M4 22C-12 60 -4 110 24 126C52 116 66 74 58 30Z', C.red, 11) + h + w + L('M18 122V134M36 120V132', C.goldDk, 9);
  };
  const place = (s) => G(s, 'translate(2 -22) scale(.98)');
  const rain = (list) => list.map(([x, y, k, r = 32]) => coin(x, y, r, k)).join('');
  return {
    faces: {
      calm: () => face({ eyes: good({ pr: 34, px: 12, py: 4, top: .3, ta: -8 }), turretMid: stubble, turretFront: patch() + brow(122, 10) + sly + ring }),
      calm2: () => face({ eyes: good({ pr: 32, px: -27, py: -8, top: .1 }), turretMid: stubble, turretFront: patch() + brow(110, -6) + mouth(mouths.flat(), -74) + ring }),
      grin: () => face({ eyes: good({ pr: 38, px: 6, py: 2 }), turretMid: stubble + blush(244), turretFront: patch() + brow(108, -8) + laugh + ring }),
      grin2: () => face({ eyes: G(L('M-52 -6Q0 -44 52 -6', INK, 22), 'translate(352 196)'), turretMid: stubble + blush(244), turretFront: patch() + brow(124, 8) + laugh + ring }),
      star: () => face({ eyes: coin(160, 190, 62) + coin(352, 186, 62), turretMid: stubble + blush(250), turretFront: patch(-76, -8) + mouth(bigSmile(1.2, 1.12), -76) + goldTooth(304, 240, 28, 26, 2) + ring }),
      five: () => face({ eyes: ' ', turretMid: stubble + blush(244), turretFront: patch() + L('M412 150L476 132M292 158Q250 150 214 160', INK, 15) + lens(ell(352, 184, 66, 62), 'M318 150L372 216') + `<circle cx="352" cy="184" r="64" fill="none" stroke="${C.gold}" stroke-width="9"/>` + mouth(mouths.grin(), -72) + goldTooth(298, 254, 34, 34, 2) + ring }),
    },
    hat: { hat: () => hat },
    prop: { sit: () => place(parrot()), look: () => place(parrot({ look: 14, tail: 8 })), squawk: () => place(parrot({ beak: 1, look: -14, tail: -8 })), up: () => place(parrot({ wing: 1, beak: 1, look: -8 })), down: () => place(parrot({ wing: 2, beak: 1, look: -8 })) },
    fx: {
      coin1: () => coin(352, -8, 46), coin2: () => coin(352, -8, 46, .6), coin3: () => coin(352, -8, 46, .3),
      rain1: () => rain([[210, -96, 1], [312, -104, .5]]), rain2: () => rain([[150, -116, .5], [250, -138, 1], [372, -120, .3], [420, -56, 1]]),
      rain3: () => rain([[86, -80, .3], [180, -136, 1], [300, -128, .5], [404, -112, 1], [470, -30, .5]]), rain4: () => rain([[40, -20, 1], [130, -112, .5], [350, -134, 1], [448, -76, .3], [496, 40, 1]]),
    },
    best: { hit: 2, star: 2 },
    rest: { hat: 'hat', prop: 'sit' },
    acts: {
      // the parrot has seen something, and he looks
      idle: [[.35, { prop: ['look', 0, 0] }], [.3, { prop: ['squawk', 0, -1], face: ['2', 0, 0] }], [.16, { prop: ['sit', 0, 0], face: ['2', 0, 0] }], [.3, { prop: ['squawk', 0, -1], face: ['2', 0, 0] }], [.5, { prop: ['look', 0, 0], face: ['2', 0, 0] }], [.2, { prop: ['sit', 0, 0] }]],
      // plunder: his hat flies up, the parrot too, and there is the coin
      hit: [[.05, { face: ['', -2, 1], hat: ['hat', -2, 1], prop: ['down', 0, 0] }], [.07, { face: ['2', 0, -3], hat: ['hat', 0, -8], prop: ['up', -1, -6], fx: ['coin1', -2, -2] }], [.07, { face: ['2', 0, -4], hat: ['hat', 1, -12], prop: ['down', -2, -9], fx: ['coin2', 0, -11] }], [.08, { face: ['2', 0, -2], hat: ['hat', 1, -13], prop: ['up', -2, -10], fx: ['coin3', 2, -16] }],
        [.08, { face: ['2', 0, 0], hat: ['hat', 0, -10], prop: ['down', -1, -8], fx: ['coin2', 4, -17] }], [.07, { face: ['2', 0, 1], hat: ['hat', 0, -4], prop: ['up', 0, -5], fx: ['coin1', 6, -13] }], [.07, { face: ['2', 0, 1], hat: ['hat', 0, 2], prop: ['down', 0, -2], fx: ['coin3', 8, -4] }], [.1, { hat: ['hat', 0, -1], prop: ['squawk', 0, 0] }]],
      star: [[.08, { face: ['', 0, -3], hat: ['hat', 0, -8], prop: ['up', -1, -6] }], ...[0, 1, 2].flatMap((n) => [[.09, { face: ['', 0, -4], hat: ['hat', 0, -14], prop: ['down', -2, -10], fx: ['rain1', 0, 0] }], [.09, { face: ['', 0, -1], hat: ['hat', 1, -18], prop: ['up', -3, -12], fx: ['rain2', 0, 0] }], [.09, { face: ['', 0, 1], hat: ['hat', 1, -14], prop: ['down', -3, -10], fx: ['rain3', 0, 0] }], [.09, { face: ['', 0, 0], hat: ['hat', 0, -5], prop: ['up', -2, -7], fx: ['rain4', 0, 0] }], [.08, { face: ['', 0, 1], hat: ['hat', 0, 1], prop: ['down', -1, -4], fx: ['rain4', 0, 9] }]]), [.2, { prop: ['squawk', 0, 0] }]],
    },
  };
})();

/* ---------- the viking: a mountain of ginger beard under two horns, and an axe behind it ---------- */
const viking = (() => {
  const D = rp([[116, 84], [396, 84], [470, 160], [480, 244], [424, 304], [88, 304], [32, 244], [42, 160]], [30, 30, 34, 34, 34, 34, 34, 34]);
  const HAIR = '#cf4f1d', HAIRHI = '#ff9a4d', HAIRSH = '#8f2c10', hair = (d, o = {}) => vol(d, { base: HAIR, hi: HAIRHI, sh: HAIRSH, S: [9, 9], H: [6, 6], ink: 12, ...o });
  const beardD = 'M44 214C62 236 84 240 112 236L256 246L400 236C428 240 450 236 468 214C476 262 452 300 420 312L402 328L372 312L340 334L298 316L256 332L214 316L172 334L140 312L110 328L92 312C60 300 36 262 44 214Z';
  const strands = L('M100 262Q112 288 128 298M156 290L168 314M412 262Q400 288 384 298M356 290L344 314', HAIRSH, 9);
  const tash = (up = 0) => both(hair(`M256 226C226 208 188 216 164 236C142 252 112 250 ${92 - up * .3} ${232 - up}C${90 - up * .2} ${270 - up * .6} 128 290 172 284C214 280 244 268 256 246Z`));
  const brows = (y, a) => both(G(hair(rp([[-70, -14], [-34, -30], [62, -14], [66, 16], [-58, 16]], 11), { S: [5, 7], H: [4, 5] }), `translate(162 ${y}) rotate(${a})`));
  const jaw = (s) => hair(beardD) + strands + s;
  const roar = (h = 1) => { const d = `M186 262Q256 276 326 262Q328 ${318 + 14 * h} 256 ${322 + 14 * h}Q184 ${318 + 14 * h} 186 262Z`; return clip(d, P(d, C.mouth) + P(ell(256, 326 + 12 * h, 38, 24), C.tongue) + P('M176 250H336V282Q256 294 176 282Z', WHITE, 7) + P('M264 262H290V292H264Z', C.mouth)) + P(d, 'none', 13); };
  const face = (o) => head({ turretD: D, ...o }), nose = P(ell(256, 218, 24, 19), C.hi, 11) + P('M236 222A24 19 0 0 0 278 224A30 22 0 0 1 236 222Z', C.sh);
  // the helmet: iron, a gold band, and horns that need more room than the tank does
  const domeD = 'M78 128C70 10 156 -58 256 -58C356 -58 442 10 434 128Q256 92 78 128Z', bandD = 'M66 96Q256 56 446 96L450 142Q256 100 62 142Z';
  const horn = (() => { const d = 'M100 66C34 66 -12 24 -20 -46C-24 -84 -12 -108 4 -122C6 -76 30 -36 74 -18C100 -8 122 0 128 14Z'; return vol(d, { base: '#f3e6c4', hi: '#fffaf0', sh: '#c2a672', S: [12, 10], H: [8, 7], ink: 13 }) + clip(d, L('M-26 -50Q-2 -56 14 -66M-8 -2Q18 -16 30 -34M28 40Q48 20 52 -2', '#c2a672', 8)) + P(d, 'none', 13) + vol(rp([[88, 12], [122, -8], [146, 48], [104, 76]], 10), { base: C.gold, hi: '#fff0a0', sh: C.goldDk, S: [7, 7], H: [5, 5], ink: 11 }); })();
  const rivets = [108, 170, 342, 404].map((x) => { const y = 118 - 20 * (1 - ((x - 256) / 190) ** 2); return P(ell(x, y, 10, 10), C.goldDk) + P(ell(x - 2, y - 3, 6, 6), '#fff6c0'); }).join('');
  const helmet = both(horn) + vol(domeD, { base: '#8494a8', hi: '#d3dee8', sh: '#4f5e72', S: [24, 20], H: [14, 12], ink: 13 }) + vol(rp([[234, -66], [278, -66], [286, 92], [226, 92]], 10), { base: C.gold, hi: '#fff0a0', sh: C.goldDk, S: [10, 6], H: [7, 5], ink: 11 }) + vol(bandD, { base: C.gold, hi: '#fff0a0', sh: C.goldDk, S: [4, 11], H: [3, 8], ink: 12 }) + rivets;
  // two braids beside the tie
  const braid = (x, a) => spin([0, 1, 2].map((i) => hair(ell(i % 2 ? 3 : -3, 12 + i * 27, 23 - i * 2, 19), { S: [6, 6], H: [4, 4], ink: 10 })).join('') + P(rp([[-17, 80], [17, 80], [16, 98], [-16, 98]], 5), C.gold, 10) + hair('M-13 98H13L8 122L0 130L-8 122Z', { S: [5, 4], H: [3, 3], ink: 10 }), x, 318, a);
  const braids = (a, b = a) => braid(164, a) + braid(344, b);
  // the axe, held at 0,0 and pointing up
  const axe = P(rp([[-11, -318], [11, -318], [13, 40], [-13, 40]], 7), '#8a5a33', 12) + L('M-3 -200V24', '#b9834f', 6) + L('M-12 -20H12M-12 0H12M-12 20H12', C.gold, 9)
    + (() => { const d = 'M8 -304C46 -300 88 -330 104 -352C138 -296 136 -222 96 -168C84 -196 48 -216 8 -214Z'; return vol(d, { base: '#a9b8c8', hi: '#eef4f9', sh: '#66768a', S: [10, 8], H: [7, 6], ink: 13 }) + clip(d, L('M112 -346C140 -290 134 -226 98 -176', WHITE, 15)) + P(d, 'none', 13) + L('M34 -278Q56 -260 36 -240', C.goldDk, 9); })() + P(rp([[-20, -308], [16, -308], [16, -210], [-20, -210]], 7), '#66768a', 11);
  const sweep = (a, b, r, w, c) => { const at = (t, q) => [170 + Math.sin(t) * q, 230 - Math.cos(t) * q].map((n) => n.toFixed(1)), [s, e] = [a, b].map((n) => n * Math.PI / 180); return P(`M${at(s, r)}A${r} ${r} 0 0 1 ${at(e, r)}L${at(e, r - w)}A${r - w * .5} ${r - w * .5} 0 0 0 ${at(s, r)}Z`, c, 0, 'opacity=".85"'); };
  const clang = (r) => P(rp(burst(462, 236, 11, r, r * .6, .2), 4), '#fff3b0', 11) + P(rp(burst(462, 236, 11, r * .8, r * .52, .2), 3), C.gold);
  const breath = (n, k, o = 0) => { const c = [[-14, 0, 17], [-40, 8, 25], [-76, 4, 33], [-112, 14, 25]].slice(0, n).map(([x, y, r]) => [200 + (x - o) * k, 262 + y * k, r * k]); return both(c.map(([x, y, r]) => P(ell(x, y, r + 6, r * .84 + 6), INK)).join('') + c.map(([x, y, r]) => P(ell(x, y, r, r * .84), '#b9d3df')).join('') + c.map(([x, y, r]) => P(ell(x - r * .1, y - r * .16, r * .84, r * .64), WHITE)).join('')); };
  // a drinking horn, full to the brim
  const drink = (foam) => { const d = 'M-52 -56L54 -56C58 0 40 44 -6 78C-26 92 -50 98 -70 92C-34 66 -44 6 -52 -56Z'; return G(hand('fist', { x: 26, y: 38, r: 8, s: .92 }) + vol(d, { base: '#e9d6a8', hi: '#fffaf0', sh: '#a8874f', S: [12, 8], H: [8, 6], ink: 13 }) + P(rp([[-62, -76], [64, -76], [62, -46], [-58, -46]], 8), C.gold, 11) + P(rp([[-34, 24], [36, 20], [28, 44], [-36, 48]], 5), C.goldDk, 9) + foam.map(([x, y, r]) => P(ell(x, y, r, r), WHITE, 11)).join('') + foam.map(([x, y, r]) => P(ell(x, y, r, r), '#fffdf4')).join('') + hand('fist', { x: 26, y: 38, r: 8, s: .92 }), 'translate(2 40) rotate(-6) scale(.94)'); };
  const FOAM = [[-40, -84, 20], [-10, -92, 24], [24, -90, 21], [48, -82, 16]];
  return {
    faces: {
      calm: () => face({ eyes: eyes({ pr: 34, px: 12, py: 12 }, 176), turretMid: jaw(''), turretFront: brows(124, 16) + tash() + nose }),
      calm2: () => face({ eyes: eyes({ kind: 'shut' }, 186), turretMid: jaw(''), turretFront: brows(146, 14) + tash(12) + nose }),
      grin: () => face({ eyes: eyes({ pr: 37, px: 8, py: 6 }, 172), turretMid: jaw(roar()), turretFront: brows(108, 6) + tash(14) + nose }),
      grin2: () => face({ eyes: eyes({ kind: 'squeeze' }, 178), turretMid: jaw(roar(1.4)), turretFront: brows(122, 18) + tash(22) + nose }),
      star: () => face({ eyes: bolt(158, 176, 1.02) + bolt(350, 176, 1.02), turretMid: jaw(roar(1.6)), turretFront: brows(92, -8) + tash(26) + nose }),
      five: () => face({ eyes: ' ', turretMid: jaw(roar()), turretFront: tash(14) + both(L('M96 150L44 138', INK, 18) + lens('M82 138L238 146Q244 224 172 228Q92 226 82 138Z', 'M120 146L164 226') + `<path d="M82 138L238 146Q244 224 172 228Q92 226 82 138Z" fill="none" stroke="#a9b8c8" stroke-width="8"/>`) + L('M236 156Q256 144 276 156', INK, 22) + L('M238 155Q256 145 274 155', '#a9b8c8', 9) + G(nose, 'translate(0 4)') }),
    },
    hat: { helmet: () => helmet },
    prop: { braids: () => braids(4, -4), left: () => braids(17, 13), right: () => braids(-13, -17), out: () => braids(24, -24) },
    back: { ready: () => spin(axe, 150, 190, -34, .98) },
    fx: {
      over: () => sweep(-34, 26, 322, 96, '#eaf6fb') + spin(axe, 170, 230, 26, .98), lift: () => spin(axe, 170, 230, 34, .98), strike: () => clang(132) + sweep(26, 78, 318, 84, '#eaf6fb') + spin(axe, 170, 230, 80, .98), rest: () => clang(96) + spin(axe, 170, 230, 82, .98),
      breath1: () => breath(2, .8), breath2: () => breath(3, 1.05), breath3: () => breath(4, 1.2, 14),
      drink: () => drink(FOAM), spill: () => drink([...FOAM, [-66, -108, 15], [-24, -134, 17], [36, -128, 14], [80, -106, 12], [-88, -76, 10]]),
    },
    hangs: true, // the braids are under the head, and the pictures on the menu's buttons end there
    best: { hit: 3, star: 2 },
    rest: { hat: 'helmet', prop: 'braids' },
    acts: {
      // he snorts, and the braids feel it
      idle: [[.3, { face: ['2', 0, 1], hat: ['helmet', 0, 2] }], [.09, { face: ['2', 0, 0], fx: ['breath1', 0, 0], prop: ['out', 0, 0], hat: ['helmet', 0, 1] }], [.12, { face: ['2', 0, -1], fx: ['breath2', 0, 0], prop: ['out', 0, 0] }], [.14, { fx: ['breath3', 0, 1], prop: ['out', 0, 0] }], [.16, { prop: ['left', 0, 0] }], [.16, { prop: ['right', 0, 0] }], [.1, {}]],
      // the axe comes over his head and down on the gun
      hit: [[.06, { back: ['ready', 2, 12], face: ['', -1, 0], hat: ['helmet', -1, 0] }], [.13, { back: ['ready', 0, 0], face: ['', -2, 1], hat: ['helmet', -2, 1], prop: ['left', -1, 0] }], [.05, { fx: ['over', 0, 0], face: ['2', 1, -2], hat: ['helmet', 1, -3], prop: ['left', 0, 0] }], [.08, { fx: ['strike', 0, 0], face: ['2', 3, 2], hat: ['helmet', 3, 1], prop: ['right', 2, 1] }], [.1, { fx: ['rest', 0, -1], face: ['2', 2, 1], hat: ['helmet', 2, -4], prop: ['right', 1, 0] }],
        [.08, { fx: ['lift', 0, 0], face: ['2', 1, 0], hat: ['helmet', 1, -3], prop: ['left', 0, 0] }], [.08, { back: ['ready', 1, 6], face: ['', 0, 0], hat: ['helmet', 0, 1], prop: ['left', 0, 0] }], [.1, { prop: ['right', 0, 0] }]],
      // skål!
      star: [[.07, { fx: ['drink', 0, 26], face: ['', 0, 1], hat: ['helmet', 0, 1] }], [.07, { fx: ['drink', 0, 8], face: ['', 0, -1], hat: ['helmet', 0, -3] }], ...[0, 1, 2].flatMap(() => [[.12, { fx: ['spill', 0, -6], face: ['', 0, -4], hat: ['helmet', 0, -9], prop: ['out', 0, -3] }], [.1, { fx: ['spill', 0, -3], face: ['', 0, -1], hat: ['helmet', 0, -7], prop: ['left', 0, -1] }], [.12, { fx: ['drink', 0, 2], face: ['', 0, 1], hat: ['helmet', 0, 1], prop: ['right', 0, 0] }], [.1, { fx: ['drink', 0, 0], prop: ['left', 0, 0] }]]), [.35, { fx: ['drink', 0, 0] }], [.07, { fx: ['drink', 0, 10] }]],
    },
  };
})();

/* ---------- the sniper: a hood, a match between the teeth, and a red lens that has already seen you ---------- */
const sniper = (() => {
  const D = rp([[136, 70], [376, 70], [446, 140], [466, 228], [416, 304], [96, 304], [46, 228], [66, 140]], [44, 44, 38, 38, 38, 38, 38, 38]);
  const paint = clip(D, L('M30 214L132 246M22 252L124 284M482 214L380 246M490 252L388 284', C.deep, 17)), shade = (w = 1) => clip(D, P(`M0 40H512V${118 * w}Q256 ${84 * w} 0 ${150 * w}Z`, INK, 0, 'opacity=".42"'));
  const scope = (o = {}) => { const x = 352, y = 178, r = 78; return P(ell(x + 6, y + 8, r + 6, r + 6), INK) + P(ell(x, y, r, r), '#3a4658', 14) + L(`M${x - r * .72} ${y - r * .5}A${r * .9} ${r * .9} 0 0 1 ${x + r * .3} ${y - r * .84}`, '#8c9db4', 11) + P(ell(x, y, 57, 57), '#5c0912', 12)
    + clip(ell(x, y, 52, 52), P(ell(x + 6, y + 10, 46, 46), '#b3141f') + P(ell(x + 4, y + 8, 30, 30), '#ee3a2f') + L(`M${x - 60} ${y}H${x + 60}M${x} ${y - 60}V${y + 60}`, INK, 8) + P(ell(x, y, o.dot || 13, o.dot || 13), '#ffd9a8') + P(ell(x - 24, y - 27, 17, 11), WHITE, 0, `opacity=".9" transform="rotate(-35 ${x - 24} ${y - 27})"`)); };
  const cap = [[-1, 0], [1, 0]].map(([s]) => P(rp([[352 + s * 84 - 12, 160], [352 + s * 84 + 12, 160], [352 + s * 84 + 12, 196], [352 + s * 84 - 12, 196]], 5), '#59697f', 10)).join('');
  const match = (x, y, r, lit) => spin(P(rp([[-6, -6], [84, -5], [84, 5], [-6, 6]], 3), '#efd29a', 9) + (lit ? spin(P('M-2 -46C10 -26 24 -16 22 8C20 24 10 30 0 30C-12 30 -22 22 -22 8C-22 -6 -8 -18 -2 -46Z', '#ff8420', 10) + P('M0 -14C6 -4 12 2 10 12C8 20 4 22 0 22C-6 22 -11 18 -11 10C-11 2 -4 -2 0 -14Z', '#fff0a0'), 88, -4, -r) : P(ell(84, 0, 13, 11), C.red, 9)), x, y, r);
  const left = (o) => eye(158, 180, { rx: 54, ry: 56, ...o }), face = (o) => head({ turretD: D, ...o });
  const cool = L('M196 268Q262 286 326 254', INK, 16) + L('M318 244Q334 244 338 258', INK, 12), tight = L('M204 270H312', INK, 16);
  // the hood, with strips of cloth and grass sewn to it
  const hoodD = 'M256 -112C170 -104 84 -28 44 70C14 142 -2 218 2 306L44 286L66 320L96 272C74 190 100 122 176 92C224 74 288 74 336 92C412 122 438 190 416 272L446 320L468 286L510 306C514 218 498 142 468 70C428 -28 342 -104 256 -112Z';
  const flown = 'M250 -116C160 -108 70 -30 26 66C-8 138 -30 206 -36 286L16 274L34 314L86 270C70 190 98 122 174 92C222 74 288 74 336 92C412 122 438 190 416 272L440 326L468 296L508 318C516 222 496 142 466 68C426 -30 336 -106 250 -116Z';
  const blade = (r, k, c, dark) => spin(P('M-13 6C-26 -40 -20 -96 6 -138C24 -92 24 -36 13 6Z', c, 13 / k) + L('M4 -100Q-4 -50 0 -8', dark, 7 / k), 112, 22, r, k), sprig = (w) => blade(-74 + w, .9, '#5f7040', '#3f4d28') + blade(-12 + w * .6, .94, '#b9a968', '#8a7a40') + blade(-44 + w, 1.12, '#8b9950', '#5f7040');
  const hood = (w) => { const d = w ? flown : hoodD; return sprig(w) + vol(d, { base: '#46536a', hi: '#8093b0', sh: '#283244', S: [18, 18], H: [11, 11], ink: 13 }) + clip(d, L('M84 268C64 184 92 110 172 80C222 62 290 62 340 80C420 110 448 184 428 268', '#283244', 22)) + P(d, 'none', 13) + L('M256 -84V46', '#283244', 10) + L('M150 -28Q112 14 92 66M362 -28Q400 14 420 66', '#33405a', 10) + P(rp([[92, 6], [128, -20], [146, 6], [110, 32]], 7), '#66768a', 10); };
  // what flies about: the shell case, a hit marker, the glint every tanker knows
  const brass = (r) => spin(P(rp([[-15, -34], [15, -34], [18, 34], [-18, 34]], 5), C.gold, 10) + P(rp([[3, -32], [13, -32], [15, 30], [5, 30]], 3), C.goldDk) + P(rp([[-22, 28], [22, 28], [22, 42], [-22, 42]], 4), C.goldDk, 9), 220, 6, r, 1.24);
  const glint = (r, a) => P(ell(352, 178, r * .5, r * .5), '#ff5a4a', 0, 'opacity=".45"') + P(ell(352, 178, r * .3, r * .3), '#ffd9a8', 0, 'opacity=".8"') + gleam(352, 178, r, WHITE, a);
  const marker = (r, c) => { const d = [0, 90, 180, 270].map((q) => { const a = (q + 45) * Math.PI / 180, [x, y] = [Math.cos(a), Math.sin(a)]; return `M${352 + x * r * .42} ${178 + y * r * .42}L${352 + x * r} ${178 + y * r}`; }).join(''); return L(d, INK, 30) + L(d, c, 14); };
  return {
    faces: {
      calm: () => face({ eyes: left({ pr: 32, px: 13, py: 8, top: .42, ta: 8 }), turretMid: paint + shade(), turretFront: scope() + cap + tight + match(204, 272, 158) }),
      calm2: () => face({ eyes: left({ kind: 'shut' }), turretMid: paint + shade(1.08), turretFront: scope({ dot: 20 }) + cap + tight + match(204, 272, 148) }),
      grin: () => face({ eyes: left({ pr: 36, px: 10, py: 4, top: .16, ta: 12 }), turretMid: paint + shade(.92) + blush(250), turretFront: scope({ dot: 16 }) + cap + mouth(mouths.grin(), -76, .84, -6) + match(192, 266, 162) }),
      grin2: () => face({ eyes: left({ kind: 'squeeze' }), turretMid: paint + shade() + blush(250), turretFront: scope({ dot: 24 }) + cap + mouth(mouths.grin(), -76, .84, -6) + match(192, 266, 172) }),
      star: () => face({ eyes: target(158, 180, 60), turretMid: paint + shade(.9) + blush(250), turretFront: scope() + target(352, 178, 58) + cap + mouth(bigSmile(1.08, 1.02), -76) + match(196, 292, 150, true) }),
      five: () => face({ eyes: ' ', turretMid: paint + shade(.86) + blush(250), turretFront: (() => { const d = 'M62 138Q256 116 450 138Q454 214 372 224Q300 226 272 186Q256 172 240 186Q212 226 140 224Q58 214 62 138Z', cross = (x) => `<circle cx="${x}" cy="176" r="24" fill="none" stroke="#ff5a4a" stroke-width="7"/>` + L(`M${x - 38} 176H${x - 12}M${x + 12} 176H${x + 38}M${x} 140V164M${x} 188V212`, '#ff5a4a', 7); return lens(d, 'M88 146L120 210') + clip(d, cross(160) + cross(352)); })() + cool + match(204, 272, 156, true) }),
    },
    hat: { hood: () => hood(0), blown: () => hood(-20) },
    fx: {
      glint1: () => glint(56, 0), glint2: () => glint(108, 12), glint3: () => glint(146, 24), marker1: () => marker(74, WHITE), marker2: () => marker(104, WHITE), gold1: () => glint(96, 10) + marker(92, C.gold), gold2: () => glint(140, 24) + marker(116, C.gold),
      brass1: () => brass(20), brass2: () => brass(100), brass3: () => brass(190), brass4: () => brass(280),
    },
    best: { hit: 1, star: 1 },
    rest: { hat: 'hood' },
    acts: {
      // he takes aim: one eye shuts, and the lens gives him away
      idle: [[.5, { face: ['2', 0, 0] }], [.07, { face: ['2', 0, 0], fx: ['glint1', 0, 0] }], [.08, { face: ['2', 0, 0], fx: ['glint2', 0, 0] }], [.12, { face: ['2', 0, 0], fx: ['glint3', 0, 0] }], [.08, { face: ['2', 0, 0], fx: ['glint2', 0, 0] }], [.07, { face: ['2', 0, 0], fx: ['glint1', 0, 0] }], [.45, { face: ['2', 0, 0] }]],
      // one shot: the kick, the case, the mark that says it went in
      hit: [[.05, { face: ['2', -5, 0], hat: ['blown', -5, -1], fx: ['marker1', -5, 0] }], [.07, { face: ['2', -8, 1], hat: ['blown', -7, 0], fx: ['marker2', -8, 1] }], [.06, { face: ['2', -7, 1], hat: ['blown', -7, 0], fx: ['brass1', -2, -6] }], [.07, { face: ['2', -5, 0], hat: ['blown', -5, 0], fx: ['brass2', -8, -14] }], [.07, { face: ['2', -3, 0], hat: ['hood', -3, 0], fx: ['brass3', -15, -17] }], [.07, { face: ['2', -2, 0], hat: ['hood', -2, 0], fx: ['brass4', -22, -14] }], [.07, { face: ['2', -1, 0], hat: ['hood', -1, 0], fx: ['brass1', -29, -5] }], [.07, { face: ['2', 0, 0], fx: ['brass2', -35, 9] }], [.2, { face: ['2', 0, 0] }]],
      // three shots, three hits, all gold
      star: [...[0, 1, 2].flatMap(() => [[.06, { face: ['', -5, 0], hat: ['blown', -5, -1], fx: ['gold1', -5, 0] }], [.09, { face: ['', -8, 1], hat: ['blown', -7, 0], fx: ['gold2', -8, 1] }], [.07, { face: ['', -6, 0], hat: ['blown', -6, 0], fx: ['brass2', -8, -14] }], [.07, { face: ['', -3, 0], hat: ['hood', -3, 0], fx: ['brass3', -16, -18] }], [.07, { face: ['', -1, 0], hat: ['hood', -1, 0], fx: ['brass4', -25, -12] }], [.07, { fx: ['brass1', -32, 2] }], [.14, {}]]), [.09, { fx: ['glint2', 0, 0] }], [.16, { fx: ['glint3', 0, 0] }], [.09, { fx: ['glint2', 0, 0] }]],
    },
  };
})();

/* ---------- the warrior: a gold helmet, a red crest like a sunrise, and a jaw that has never opened to say sorry ---------- */
const warrior = (() => {
  const D = rp([[136, 76], [376, 76], [462, 150], [474, 236], [428, 304], [84, 304], [38, 236], [50, 150]], [28, 28, 28, 28, 24, 24, 28, 28]);
  const GOLD = { base: C.gold, hi: '#fff3b4', sh: '#c9780f' };
  // the crest: bristles in an arch from ear to ear. lean: how far the wind bends each side
  const crest = (lean, puff = 0) => { const n = 19, tips = [], lines = []; for (let i = 0; i <= n; i++) { const t = i / n, a = Math.PI * (1.04 - 1.08 * t), w = lean * Math.sin(t * Math.PI * 2.1 + lean * .06), R = 236 + puff + (i % 2 ? -11 : 0), x = 256 + Math.cos(a) * R * 1.02 + w * 2.1, y = 88 - Math.sin(a) * (196 + puff + (i % 2 ? -9 : 0)) + w * .7; tips.push([x, y]); lines.push(`M${(256 + Math.cos(a) * 150).toFixed(1)} ${(88 - Math.sin(a) * 110).toFixed(1)}L${(256 + (x - 256) * .93).toFixed(1)} ${(88 + (y - 88) * .92).toFixed(1)}`); }
    const d = rp([...tips, [420, 128], [92, 128]], 7), band = 'M88 116C94 30 164 -28 256 -28C348 -28 418 30 424 116';
    return vol(d, { base: C.red, hi: '#ff7d6e', sh: C.redDk, S: [12, 14], H: [8, 9], ink: 13 }) + clip(d, L(lines.join(''), C.redDk, 7)) + P(d, 'none', 13) + L(band, INK, 38) + L(band, '#7a1018', 18); };
  // the helmet leaves the eyes and the mouth free
  const helmD = 'M66 300C40 214 48 118 96 62C136 12 192 -8 256 -8C320 -8 376 12 416 62C464 118 472 214 446 300L394 288C380 262 382 236 404 206C420 170 402 128 352 122C318 118 292 128 280 146L274 214L256 236L238 214L232 146C220 128 194 118 160 122C110 128 92 170 108 206C130 236 132 262 118 288Z';
  const helmet = vol(helmD, { ...GOLD, S: [15, 15], H: [9, 9], ink: 13 }) + L('M256 14V104', C.goldDk, 12) + both(L('M232 112C202 84 130 84 98 128', C.goldDk, 12) + P(ell(82, 214, 10, 10), C.goldDk) + P(ell(90, 254, 10, 10), C.goldDk)) + P(rp(burst(256, 66, 8, 30, 15, 0), 3), C.red, 9);
  const scar = L('M338 250L392 284', INK, 16) + L('M338 250L392 284', '#ffb3a6', 6) + L('M352 274L364 250M368 284L380 260', INK, 8);
  const face = (o) => head({ turretD: D, ...o }), E = [164, 348];
  const jaw = L('M206 274Q256 260 306 274', INK, 17) + L('M228 292H284', C.deep, 10);
  const grit = (k = 1) => mouth(mouths.grit(), -72, .84 * k), yell = (h) => { const d = `M190 250Q256 236 322 250Q340 ${290 + h} 256 ${294 + h}Q172 ${290 + h} 190 250Z`; return clip(d, P(d, C.mouth) + P(ell(256, 298 + h, 44, 24), C.tongue) + P('M180 232H332V262Q256 252 180 262Z', WHITE, 7) + P(`M210 ${286 + h}L222 ${270 + h}L234 ${286 + h}ZM278 ${286 + h}L290 ${270 + h}L302 ${286 + h}Z`, WHITE)) + P(d, 'none', 14); };
  // the sword, held at 0,0 and pointing up
  const sword = P('M-17 -40L-19 -262L0 -300L19 -262L17 -40Z', '#eef4f9', 13) + P('M1 -292L16 -260L14 -42H1Z', '#9fb0c3') + L('M0 -246V-60', '#7d8ea3', 5) + P(rp([[-13, -20], [13, -20], [13, 44], [-13, 44]], 5), C.redDk, 10) + vol(rp([[-52, -46], [52, -46], [46, -20], [-46, -20]], 9), { ...GOLD, S: [6, 7], H: [5, 5], ink: 11 }) + P(ell(0, 54, 18, 18), C.gold, 10);
  const held = (r, k = .92) => spin(sword, 14, 236, r, k) + hand('fist', { x: 14, y: 240, r, s: .78 });
  const cut = (a, b, r0, w, o = 1) => { const at = (t, q, dx = 0) => [214 + dx + Math.cos(t) * q, 178 + Math.sin(t) * q * .82].map((n) => n.toFixed(1)), [s, e] = [a, b].map((n) => n * Math.PI / 180), arc = (q, W) => `M${at(s, q)}A${q} ${q * .82} 0 0 1 ${at(e, q)}A${q - W * .4} ${(q - W * .4) * .82} 0 0 0 ${at(s, q)}Z`; return `<g opacity="${o}">${P(arc(r0, w), '#7fdcff', 13)}${P(arc(r0 - w * .09, w * .56), WHITE)}</g>`; };
  const embers = (list) => list.map(([x, y, q]) => [x, y, q * 1.6]).map(([x, y, r]) => P(`M${x} ${y - r * 1.7}Q${x + r * 1.1} ${y} ${x} ${y + r}Q${x - r * 1.1} ${y} ${x} ${y - r * 1.7}Z`, C.orange, 8) + P(ell(x, y + r * .2, r * .34, r * .5), '#fff0a0')).join('');
  return {
    faces: {
      calm: () => face({ eyes: eyes({ pr: 32, px: 11, py: 10, top: .3, ta: 17, rx: 54, ry: 56 }, 178, E), turretFront: scar + jaw }),
      calm2: () => face({ eyes: eyes({ pr: 32, px: 11, py: 12, top: .6, ta: 13, rx: 54, ry: 56 }, 178, E), turretFront: scar + jaw }),
      grin: () => face({ eyes: eyes({ pr: 35, px: 9, py: 6, top: .16, ta: 20, rx: 54, ry: 56 }, 176, E), turretMid: blush(254), turretFront: scar + grit() }),
      grin2: () => face({ eyes: eyes({ pr: 24, px: 10, py: 8, top: .22, ta: 24, rx: 54, ry: 56 }, 176, E), turretMid: blush(254), turretFront: scar + yell(8) }),
      star: () => face({ eyes: flame(162, 184, .82) + flame(350, 184, .82), turretMid: blush(254), turretFront: yell(14) }),
      five: () => face({ eyes: ' ', turretMid: blush(254), turretFront: scar + both(lens('M84 142L240 158L232 206Q196 230 146 222Q96 210 84 142Z', 'M124 146L158 226')) + L('M232 166H280', INK, 20) + grit(.94) }),
    },
    back: { crest: () => crest(0), wind1: () => crest(9, 3), wind2: () => crest(-9, 3), tall: () => crest(4, 14) },
    hat: { helmet: () => helmet },
    prop: { sword: () => held(-4), swing: () => held(-26) },
    fx: {
      cut1: () => cut(186, 276, 262, 230), cut2: () => cut(214, 356, 268, 170), cut3: () => cut(292, 404, 272, 190), gleam1: () => gleam(-2, -28, 60, WHITE, 0), gleam2: () => gleam(-2, -28, 96, WHITE, 22),
      embers1: () => embers([[90, -50, 15], [250, -128, 18], [420, -60, 14]]), embers2: () => embers([[60, -84, 13], [190, -128, 17], [330, -132, 15], [470, -80, 17]]), embers3: () => embers([[130, -124, 14], [290, -126, 12], [396, -124, 18], [494, -20, 13]]),
    },
    best: { hit: 2, star: 3 },
    rest: { back: 'crest', hat: 'helmet' },
    acts: {
      // the wind goes through his crest; he only narrows his eyes
      idle: [[.13, { back: ['wind1', 0, 0] }], [.13, { back: ['wind2', 0, 0], face: ['2', 0, 0] }], [.13, { back: ['wind1', 0, 0], face: ['2', 0, 0] }], [.13, { back: ['wind2', 0, 0], face: ['2', 0, 0] }], [.13, { back: ['wind1', 0, 0], face: ['2', 0, 0] }], [.13, { back: ['wind2', 0, 0] }], [.1, {}]],
      // one cut, straight through
      hit: [[.09, { prop: ['swing', 0, 0], face: ['', -3, 0], hat: ['helmet', -3, 0], back: ['wind1', -3, 0] }], [.05, { fx: ['cut1', 0, 0], face: ['2', 0, -1], hat: ['helmet', 0, -1], back: ['wind2', -1, -1] }], [.06, { fx: ['cut2', 0, 0], face: ['2', 4, 0], hat: ['helmet', 4, 0], back: ['wind2', 2, 0] }], [.07, { fx: ['cut3', 0, 0], face: ['2', 5, 1], hat: ['helmet', 5, 1], back: ['wind2', 4, 0] }], [.1, { face: ['2', 4, 1], hat: ['helmet', 4, 1], back: ['wind1', 4, 1] }], [.09, { face: ['2', 2, 0], hat: ['helmet', 2, 0], back: ['wind1', 2, 0] }], [.09, { face: ['2', 1, 0], hat: ['helmet', 1, 0], back: ['wind2', 0, 0] }], [.12, { back: ['wind1', 0, 0] }]],
      // the sword goes up, and the sky answers
      star: [[.06, { prop: ['sword', 0, 24], back: ['tall', 0, 0] }], [.06, { prop: ['sword', 0, 6], back: ['tall', 0, -1], face: ['', 0, -1], hat: ['helmet', 0, -1] }], [.08, { prop: ['sword', 0, -5], back: ['tall', 0, -4], face: ['', 0, -4], hat: ['helmet', 0, -4], fx: ['gleam1', 0, -5] }], [.12, { prop: ['sword', 0, -3], back: ['tall', 0, -3], face: ['', 0, -2], hat: ['helmet', 0, -2], fx: ['gleam2', 0, -3] }], [.08, { prop: ['sword', 0, -2], back: ['wind1', 0, 0], fx: ['gleam1', 0, -2] }],
        ...[0, 1, 2].flatMap(() => [[.1, { prop: ['sword', 0, -3], back: ['wind2', 0, 0], face: ['', 0, -2], hat: ['helmet', 0, -2], fx: ['embers1', 0, 0] }], [.1, { prop: ['sword', 0, -2], back: ['wind1', 0, 0], face: ['', 0, 0], fx: ['embers2', 0, -2] }], [.1, { prop: ['sword', 0, 0], back: ['wind2', 0, 0], face: ['', 0, 1], hat: ['helmet', 0, 1], fx: ['embers3', 0, -3] }], [.08, { prop: ['sword', 0, -1], back: ['wind1', 0, 0], fx: ['embers1', 0, -6] }]]), [.08, { prop: ['sword', 0, 10] }]],
    },
  };
})();

const cast = { pirate, viking, sniper, warrior }, NAMES = Object.keys(cast), LAYERS = ['back', 'face', 'hat', 'prop', 'fx'], FACES = ['calm', 'grin', 'star', 'five', 'calm2', 'grin2'];
module.exports = { cast, NAMES, LAYERS, FACES };
