// The marks panel's mascots: a head for each class of tank in the game, looking out from behind the plate. The panel's barrel is the gun of all of them,
// and they all wear the red tie. The medium is the B-C 25 t itself. Each one is drawn in the colours that are in mascot.js's C at that moment.
//   heads.<class>(mood)   mood: calm, grin, star (a new mark), five (sunglasses)
const M = require('./mascot'), { shades, bigSmile, blush } = require('./small-parts');
const { C, G, L, P, rp, ell, vol, tank, mouths, eye, burst } = M;
const low = (d) => G(d, 'translate(0 -106)'), bolts = (ps, r = 9) => ps.map(([x, y]) => P(ell(x, y, r, r), C.deep) + P(ell(x - r * .25, y - r * .25, r * .5, r * .5), C.hi)).join('');
const head = (o) => tank({ noGun: true, mouth: 'none', noTie: true, hullT: 'scale(0)', ...o });
const stars = (xs, y = 162, k = 1) => xs.map((x) => P(rp(burst(x, y, 5, 84 * k, 40 * k, -Math.PI / 2), 7), C.gold, 14) + P(rp(burst(x - 4, y - 6, 5, 46 * k, 22 * k, -Math.PI / 2), 4), '#fff0a0')).join('');
const moved = (s, y, k = 1, x = 256, py = 162) => G(s, `translate(${x} ${y}) scale(${k}) translate(-256 ${-py})`);

const heads = {
  medium: (mood) => head({
    calm: { eye: { pr: 38, px: 12, py: 6, top: .24, ta: 9 }, turretFront: low(mouths.smirk()) },
    grin: { eye: { pr: 40, px: 8 }, turretMid: blush(), turretFront: low(bigSmile(1.05, .9)) },
    star: { eyes: stars([156, 356]), turretMid: blush(), turretFront: low(bigSmile(1.15, 1.1)) },
    five: { eyes: ' ', turretMid: blush(), turretFront: shades() + low(mouths.grin()) },
  }[mood]),

  // the scout: small and low, all eyes, with driving goggles and a pennant on its aerial
  light: (mood) => {
    const aerial = L('M128 118L96 -38', C.ink, 24) + L('M128 118L96 -38', C.steelHi, 9) + P('M94 -50L-2 -26L30 -6L4 22L104 6Z', C.red, 13);
    const goggles = L('M92 134Q256 58 420 134', C.ink, 40) + L('M92 134Q256 58 420 134', '#4a5b73', 18) + [190, 322].map((x) => P(ell(x, 72, 58, 42), C.steelDk, 13) + P(ell(x, 72, 41, 27), '#9fe4f4', 8) + L(`M${x - 18} 80L${x + 6} 58`, '#ffffff', 9)).join('');
    const eyes = (e) => [172, 340].map((x, i) => eye(x, 178, { rx: 62, ry: 66, ...e, ta: (i ? -1 : 1) * (e.ta || 0) })).join('');
    return head({ noCup: true, turretBack: aerial, turretD: rp([[150, 74], [362, 74], [462, 176], [430, 284], [82, 284], [50, 176]], [44, 44, 34, 34, 34, 34]),
      ...{ calm: { eyes: eyes({ pr: 42, px: 12, py: 2, top: .12, ta: 8 }), turretFront: goggles + G(low(mouths.smirk()), 'translate(-14 20)') },
        grin: { eyes: eyes({ pr: 45, px: 8 }), turretMid: blush(238), turretFront: goggles + G(low(bigSmile(.95, .82)), 'translate(0 16)') },
        star: { eyes: stars([172, 340], 180), turretMid: blush(238), turretFront: goggles + G(low(bigSmile(1.05, 1)), 'translate(0 16)') },
        five: { eyes: ' ', turretMid: blush(238), turretFront: goggles + G(moved(shades(), 176, .94) + G(low(mouths.grin()), 'translate(0 14)'), 'translate(0 0)') } }[mood] });
  },

  // the heavy: a wide wall of armour with thick brows and a chin plate, like an old general
  heavy: (mood) => {
    const D = rp([[98, 22], [414, 22], [502, 118], [496, 290], [16, 290], [10, 118]], [42, 42, 34, 28, 28, 34]);
    const hatch = vol(rp([[196, -34], [330, -34], [346, 26], [180, 26]], 14), { S: [9, 7], H: [7, 7], ink: 12 }) + L('M212 -4H314', C.ink, 11);
    const plates = [-1, 1].map((s) => vol(rp([[256 + s * 254, 150], [256 + s * 206, 142], [256 + s * 206, 270], [256 + s * 254, 262]], 10), { S: [6, 9], H: [5, 6], ink: 11 })).join('') + bolts([[104, 58], [408, 58]], 10);
    const brows = (y, a) => [[150, 1], [362, -1]].map(([x, s]) => G(vol(rp([[-70, -22], [66, -14], [66, 20], [-70, 16]].map(([u, v]) => [u * s, v]), 9), { base: C.sh, hi: C.body, sh: C.deep, S: [6, 7], H: [5, 6], ink: 12 }), `translate(${x} ${y}) rotate(${a * s})`)).join('');
    return head({ noCup: true, turretBack: hatch, turretD: D,
      ...{ calm: { eye: { pr: 36, px: 12, py: 12, rx: 56, ry: 58 }, eyeY: 166, turretMid: plates, turretFront: brows(112, 11) + G(low(mouths.flat()), 'translate(0 8)') },
        grin: { eye: { pr: 38, px: 8, py: 4, rx: 56, ry: 58 }, eyeY: 162, turretMid: plates + blush(236), turretFront: brows(92, 5) + G(low(bigSmile(1.12, .92)), 'translate(0 8)') },
        star: { eyes: stars([152, 360], 160), turretMid: plates + blush(236), turretFront: brows(70, -8) + G(low(bigSmile(1.2, 1.08)), 'translate(0 8)') },
        five: { eyes: ' ', turretMid: plates + blush(236), turretFront: shades() + brows(94, 5) + G(low(mouths.grin()), 'translate(0 8)') } }[mood] });
  },

  // the tank destroyer: no turret, only a sloped wedge under its own bush, and the eyes of someone who waits
  td: (mood) => {
    const D = rp([[138, 56], [374, 56], [504, 246], [470, 292], [42, 292], [8, 246]], [36, 36, 30, 22, 22, 30]);
    // a few branches laid over the roof: pointed leaves that stick out to all sides, and twigs between them
    const leaf = (x, y, r, k, light) => { const d = 'M0 0C-30 -22 -30 -66 0 -104C30 -66 30 -22 0 0Z'; return G(P(d, light ? '#63c44a' : '#39933c', 13 / k) + P('M0 0C30 -22 30 -66 0 -104Z', light ? '#39933c' : '#256c2e') + L('M0 -10V-72', '#1d4f26', 6 / k), `translate(${x} ${y}) rotate(${r}) scale(${k})`); };
    const twig = (d) => L(d, C.ink, 20) + L(d, '#8a5a33', 8);
    const bush = twig('M360 60L446 -22') + twig('M150 66L78 0') + [[150, 96, -98, .95], [362, 96, 98, .95], [130, 92, -66, 1.05], [382, 92, 66, 1.05], [196, 70, -26, 1.08], [318, 70, 24, 1.08], [256, 62, 2, 1.12]].map((l) => leaf(...l)).join('')
      + [[172, 104, -82, .92, 1], [340, 104, 80, .92, 1], [176, 100, -44, 1.02, 1], [336, 100, 46, 1.02, 1], [228, 98, -20, 1, 1], [296, 100, 22, .98, 1], [262, 104, 4, .92, 0], [214, 108, -62, .74, 0], [306, 108, 64, .74, 0], [246, 112, -34, .66, 1], [280, 112, 36, .66, 1]].map((l) => leaf(...l)).join(''), bits = bolts([[62, 258], [450, 258]]);
    const eyes = (e) => [168, 344].map((x, i) => eye(x, 172, { rx: 54, ry: 58, ...e, ta: (i ? -1 : 1) * (e.ta || 0) })).join('');
    return head({ noCup: true, turretD: D,
      ...{ calm: { eyes: eyes({ pr: 35, px: 12, py: 10, top: .36, ta: 14 }), turretMid: bits, turretFront: bush + G(low(mouths.smirk()), 'translate(0 10)') },
        grin: { eyes: eyes({ pr: 37, px: 8, py: 4 }), turretMid: bits + blush(236), turretFront: bush + G(low(bigSmile(1, .88)), 'translate(0 12)') },
        star: { eyes: stars([166, 346], 174, .92), turretMid: bits + blush(236), turretFront: bush + G(low(bigSmile(1.1, 1.04)), 'translate(0 12)') },
        five: { eyes: ' ', turretMid: bits + blush(236), turretFront: bush + moved(shades(), 170, .94) + G(low(mouths.grin()), 'translate(0 10)') } }[mood] });
  },

  // the artillery: an open box with its next shells standing in it, and a sight over one eye
  spg: (mood) => {
    const D = rp([[58, 48], [454, 48], [486, 288], [26, 288]], [20, 20, 22, 22]), rounds = [128, 256, 384].map((x) => M.shell(x, 34, 0, 1.12)).join('');
    const inside = rp([[70, 14], [442, 14], [462, 74], [50, 74]], 12), bits = bolts([[84, 82], [428, 82], [62, 258], [450, 258]]);
    const sight = (x, y) => L(`M${x + 58} ${y - 44}L${x + 104} ${y - 78}`, C.ink, 26) + L(`M${x + 58} ${y - 44}L${x + 104} ${y - 78}`, C.steelHi, 10) + `<circle cx="${x}" cy="${y}" r="72" fill="none" stroke="${C.ink}" stroke-width="30"/><circle cx="${x}" cy="${y}" r="72" fill="none" stroke="${C.gold}" stroke-width="13"/>` + L(`M${x} ${y - 70}V${y - 46}M${x} ${y + 46}V${y + 70}M${x - 70} ${y}H${x - 46}M${x + 46} ${y}H${x + 70}`, C.ink, 9);
    const e = (o) => eye(148, 164, { rx: 56, ry: 60, ...o }) + eye(358, 164, { rx: 62, ry: 62, ...o, top: 0, pr: (o.pr || 31) * .92 });
    return head({ noCup: true, turretBack: P(inside, C.deep, 12) + rounds, turretD: D,
      ...{ calm: { eyes: e({ pr: 36, px: 10, py: -4, top: .3, ta: 6 }), turretMid: bits, turretFront: sight(358, 164) + G(low(mouths.smirk()), 'translate(-6 10)') },
        grin: { eyes: e({ pr: 39, px: 8 }), turretMid: bits + blush(238), turretFront: sight(358, 164) + G(low(bigSmile(1.02, .88)), 'translate(-4 12)') },
        star: { eyes: stars([150, 358], 166), turretMid: bits + blush(238), turretFront: G(low(bigSmile(1.12, 1.06)), 'translate(0 12)') },
        five: { eyes: ' ', turretMid: bits + blush(238), turretFront: moved(shades(), 164, 1) + G(low(mouths.grin()), 'translate(0 10)') } }[mood] });
  },
};
const CLASSES = ['light', 'medium', 'heavy', 'td', 'spg'], MOODS = ['calm', 'grin', 'star', 'five'];
module.exports = { heads, CLASSES, MOODS };
