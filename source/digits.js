// The panel's numbers in six styles, each 100 units high. A style gives every character its width and the shapes it is made of; the outline, the lit top and
// the shaded foot are the same for all of them, so they belong to one panel.
//   glyph(style, char) -> [width, draw(paint, more)]: draws the character in a paint, as much thicker as `more` says (for the outline)
const M = require('./mascot'), { F, dOf } = require('./lettering'), { rp, G } = M;
const CHARS = '0123456789.,%-/';
const filled = (w, d) => [w, (paint, more = 0) => `<path d="${d}" fill="${paint}"${more ? '' : ' fill-rule="evenodd"'}${more ? ` stroke="${paint}" stroke-width="${more}" stroke-linejoin="round"` : ''}/>`];
const lines = (w, d, thick, cap = 'round', shut = false) => [w, (paint, more = 0) => (more && (d.endsWith('Z') || shut) ? `<path d="${d}" fill="${paint}"/>` : '') + `<path d="${d}" fill="none" stroke="${paint}" stroke-width="${thick + more}" stroke-linecap="${more ? 'round' : cap}" stroke-linejoin="round"/>`];
const rect = (x, y, w, h, r = 0) => rp([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
const each = (o) => Object.fromEntries([...CHARS].map((c) => [c, o(c)]));

/* block: the chunky one the panel has always had */
const block = each((c) => filled(F[c][0], c === '/' ? rp([[31, 0], [57, 0], [26, 100], [0, 100]], 5) : dOf(c)));

/* clean: a plain, open sans in one thick line, the easiest to read when it is small */
const T = 21, cl = { // drawn on the middle of the line: from 10.5 to 89.5
  0: [66, 'M33 10.5C48 10.5 55.500 22 55.500 50C55.500 78 48 89.500 33 89.500C18 89.500 10.500 78 10.500 50C10.500 22 18 10.500 33 10.500Z'],
  1: [42, 'M8 26L29.500 12V100'],
  2: [63, 'M11 34C11 19 19 10.500 32 10.500C45 10.500 52 18.500 52 30C52 42 45 50 34 61L13.500 82.500V89.500H61'],
  3: [63, 'M11 24C15 14 23 10.500 32 10.500C44 10.500 51 18 51 29C51 41 43 47 31 47C44 47 53 54 53 67C53 81 44 89.500 31 89.500C20 89.500 12 85 9.500 75'],
  4: [68, 'M46 100V13L11 66.500H66'],
  5: [63, 'M51 10.500H17L13.500 46C19 41 25 39.500 31 39.500C45 39.500 53 49 53 64C53 80 44 89.500 30 89.500C20 89.500 13 85.500 10 77'],
  6: [66, 'M52 21C48 14 42 10.500 35 10.500C19 10.500 10.500 26 10.500 54C10.500 78 18 89.500 33 89.500C47 89.500 55.500 79 55.500 65C55.500 50 47 41.500 34 41.500C22 41.500 13 49 10.500 60'],
  7: [58, 'M3 10.500H47L19 100'],
  8: [66, 'M33 47C21.500 47 13.500 40 13.500 29C13.500 17.500 21.500 10.500 33 10.500C44.500 10.500 52.500 17.500 52.500 29C52.500 40 44.500 47 33 47C19 47 10.500 55 10.500 68C10.500 81 19 89.500 33 89.500C47 89.500 55.500 81 55.500 68C55.500 55 47 47 33 47Z'],
  9: [66, 'M14 79C18 86 24 89.500 31 89.500C47 89.500 55.500 74 55.500 46C55.500 22 48 10.500 33 10.500C19 10.500 10.500 21 10.500 35C10.500 50 19 58.500 32 58.500C44 58.500 53 51 55.500 40'],
  '-': [44, 'M10 52H34'], '/': [52, 'M39 10L12 93'] };
const clean = each((c) => (cl[c] ? lines(cl[c][0], cl[c][1], T, 'butt', c === '5') : c === '.' ? filled(26, rect(1, 76, 24, 24, 3)) : c === ',' ? filled(26, 'M1 76H25V95L12 117H1L7 100H1Z') : [92, (paint, more = 0) => `<g fill="${more ? paint : 'none'}" stroke="${paint}" stroke-width="${16 + more}"${more ? ' stroke-linecap="round"' : ''}><circle cx="22" cy="25" r="15.500"/><circle cx="70" cy="75" r="15.500"/><path d="M71 6L21 94"/></g>`]));

/* round: a soft marker pen, thick and friendly */
const R = 27, ro = {
  0: [74, 'M37 13.500C52 13.500 60.500 26 60.500 50C60.500 74 52 86.500 37 86.500C22 86.500 13.500 74 13.500 50C13.500 26 22 13.500 37 13.500Z'],
  1: [50, 'M13.500 27L32 13.500V86.500'],
  2: [70, 'M13.500 31C15 19 23 13.500 34 13.500C48 13.500 56 21 56 32C56 43 49 50 38 60L14 86.500H57'],
  3: [70, 'M14 19C20 15 26 13.500 33 13.500C46 13.500 54 20 54 31C54 42 46 48 32 48C48 48 57 55 57 67C57 80 48 86.500 33 86.500C25 86.500 18 84.500 13.500 80'],
  4: [78, 'M50 86.500V15L13.500 64H64'],
  5: [70, 'M54 13.500H19L16 45C22 41.500 28 40.500 34 40.500C48 40.500 56.500 49 56.500 63C56.500 78 47 86.500 32 86.500C24 86.500 18 84.500 13.500 80'],
  6: [74, 'M55 17C50 14.500 46 13.500 41 13.500C23 13.500 13.500 29 13.500 57C13.500 77 22 86.500 37 86.500C51 86.500 60.500 77 60.500 64C60.500 51 52 43 38 43C27 43 18 48 14 57'],
  7: [68, 'M13.500 13.500H55L28 86.500'],
  8: [74, 'M37 47C25 47 17 40.500 17 30.500C17 20 25 13.500 37 13.500C49 13.500 57 20 57 30.500C57 40.500 49 47 37 47C22.500 47 13.500 55 13.500 67C13.500 79 22.500 86.500 37 86.500C51.500 86.500 60.500 79 60.500 67C60.500 55 51.500 47 37 47Z'],
  9: [74, 'M19 83C24 85.500 28 86.500 33 86.500C51 86.500 60.500 71 60.500 43C60.500 23 52 13.500 37 13.500C23 13.500 13.500 23 13.500 36C13.500 49 22 57 36 57C47 57 56 52 60 43'],
  '-': [54, 'M14 52H40'], '/': [62, 'M46 14L15 87'], '.': [30, 'M15 86V86.500'], ',': [32, 'M18 85C19 94 16 102 9 109'] };
const round = each((c) => (ro[c] ? lines(ro[c][0], ro[c][1], R) : [96, (paint, more = 0) => `<g fill="${more ? paint : 'none'}" stroke="${paint}" stroke-width="${19 + more}" stroke-linecap="round"><circle cx="23" cy="26" r="13.500"/><circle cx="73" cy="74" r="13.500"/><path d="M72 13L24 87"/></g>`]));

/* stencil: the numbers painted on a turret, tall and with the bridges of the sheet of metal they were cut from */
const cut = (d, ...gaps) => ({ d, gaps }), st = {
  0: [70, cut(rect(0, 0, 70, 100, 22) + rect(25, 22, 20, 56, 8), [30.500, -4, 9, 30], [30.500, 74, 9, 30])],
  1: [44, cut('M14 0H42V100H14V34H0V16Z')],
  2: [66, cut(rp([[0, 0], [66, 0], [66, 52], [28, 77], [66, 77], [66, 100], [0, 100], [0, 64], [41, 39], [41, 23], [25, 23], [25, 36], [0, 36]], [22, 22, 14, 3, 3, 3, 3, 8, 3, 4, 4, 3, 3]), [27, 72, 9, 32])],
  3: [66, cut(rp([[0, 0], [66, 0], [66, 44], [58, 50], [66, 56], [66, 100], [0, 100], [0, 66], [25, 66], [25, 77], [41, 77], [41, 60], [20, 60], [20, 40], [41, 40], [41, 23], [25, 23], [25, 34], [0, 34]], [22, 22, 10, 3, 10, 22, 22, 3, 3, 4, 4, 4, 3, 3, 4, 4, 4, 3, 3]), [28.500, -4, 9, 30], [28.500, 72, 9, 32])],
  4: [72, cut(rp([[24, 0], [59, 0], [59, 54], [72, 54], [72, 77], [59, 77], [59, 100], [33, 100], [33, 77], [0, 77], [0, 53]], 3) + rp([[33, 27], [33, 54], [20, 54]], 1), [-4, 60, 0, 0])],
  5: [66, cut(rp([[2, 0], [63, 0], [63, 23], [27, 23], [27, 36], [66, 36], [66, 100], [0, 100], [0, 67], [25, 67], [25, 77], [41, 77], [41, 59], [2, 59]], [3, 3, 3, 3, 3, 22, 22, 22, 3, 3, 4, 4, 5, 3]), [28.500, 72, 9, 32])],
  6: [68, cut(rp([[0, 0], [66, 0], [66, 32], [42, 32], [42, 23], [25, 23], [25, 38], [68, 38], [68, 100], [0, 100]], [22, 22, 3, 3, 4, 4, 3, 20, 22, 22]) + rect(25, 59, 18, 19, 4), [29.500, -4, 9, 30], [29.500, 76, 9, 28])],
  7: [64, cut(rp([[0, 0], [64, 0], [64, 28], [39, 100], [11, 100], [35, 25], [0, 25]], 3), [20, -4, 9, 34])],
  8: [70, cut(rp([[0, 0], [70, 0], [70, 44], [63, 50], [70, 56], [70, 100], [0, 100], [0, 56], [7, 50], [0, 44]], [22, 22, 10, 3, 10, 22, 22, 10, 3, 10]) + rect(25, 21, 20, 19, 4) + rect(25, 60, 20, 19, 4), [30.500, -4, 9, 28], [30.500, 76, 9, 28])],
  9: [68, cut(rp([[68, 100], [2, 100], [2, 68], [26, 68], [26, 77], [43, 77], [43, 62], [0, 62], [0, 0], [68, 0]], [22, 22, 3, 3, 4, 4, 3, 20, 22, 22]) + rect(25, 22, 18, 19, 4), [29.500, -4, 9, 28], [29.500, 74, 9, 30])],
  '-': [40, cut(rect(0, 40, 40, 22, 2))], '/': [54, cut('M31 0H53L22 100H0Z')], '.': [25, cut(rect(0, 75, 25, 25, 2))], ',': [25, cut('M0 75H25V97L12 117H0Z')],
  '%': [90, cut(rect(0, 3, 37, 44, 12) + rect(13, 16, 11, 18, 4) + rect(53, 53, 37, 44, 12) + rect(66, 66, 11, 18, 4) + 'M58 2H76L32 98H14Z')] };
let n = 0;
const stencil = each((c) => { const [w, { d, gaps }] = st[c]; if (!gaps.length) return filled(w, d);
  return [w, (paint, more = 0) => { if (more) return filled(w, d)[1](paint, more); const k = 'g' + n++, big = `M-30 -30H150V140H-30Z`; return `<clipPath id="${k}"><path clip-rule="evenodd" d="${big}${gaps.map(([x, y, a, b]) => `M${x} ${y}H${x + a}V${y + b}H${x}Z`).join('')}"/></clipPath><g clip-path="url(#${k})">${filled(w, d)[1](paint)}</g>`; }]; });

/* digital: the seven bars of a dashboard's display. Without a middle bar the upright ones meet in the middle (B, C, E, F): with the notch that bar needs, a small 1 read like a colon */
const DW = 68, seg = (() => { const w = DW, t = 24, d = 1.6, k = t / 2, flip = (q) => q.map(([x, y]) => [w - x, y]).reverse(), down = (q) => q.map(([x, y]) => [x, 100 - y]).reverse();
  const a = [[d, 0], [w - d, 0], [w - t, t - d], [t, t - d]], f = [[0, d], [t - d, t], [t - d, 50 - k - d], [0, 50 - d]], g = [[2 * d, 50], [t, 50 - k], [w - t, 50 - k], [w - 2 * d, 50], [w - t, 50 + k], [t, 50 + k]];
  const F = [[0, d], [t - d, t], [t - d, 50 - d], [0, 50 - d]];
  return Object.fromEntries(Object.entries({ a, f, g, b: flip(f), d: down(a), e: down(f), c: down(flip(f)), F, B: flip(F), E: down(F), C: down(flip(F)) }).map(([n, q]) => [n, rp(q, 1.5)])); })();
const on = { 0: 'aBCdEF', 1: 'BC', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'aBC', 8: 'abcdefg', 9: 'abcdfg' };
const digital = each((c) => (on[c] ? (c === '1' ? [36, (paint, more) => G(filled(DW, [...on[c]].map((s) => seg[s]).join(''))[1](paint, more), 'translate(-39 0)')] : c === '0' ? [DW + 3, (paint, more) => (more ? filled(DW, rect(8, 8, DW - 16, 84))[1](paint, more) : '') + filled(DW, [...on[c]].map((s) => seg[s]).join(''))[1](paint, more)] : filled(DW + 3, [...on[c]].map((s) => seg[s]).join('')))
  : filled(...{ '.': [24, rect(2, 79, 20, 20, 2)], ',': [24, 'M2 79H22V97L12 116H2Z'], '-': [42, rect(2, 41, 38, 18, 2)], '/': [50, 'M33 0H50L17 100H0Z'], '%': [84, rect(0, 4, 34, 36, 2) + rect(12, 16, 10, 12) + rect(50, 60, 34, 36, 2) + rect(62, 72, 10, 12) + 'M56 4H74L28 96H10Z'] }[c])));

/* pixels: an old arcade machine, five squares wide and seven high */
const PX = { 0: '01110 11011 11011 11011 11011 11011 01110', 1: '0110 1110 0110 0110 0110 0110 1111', 2: '11110 00011 00011 01110 11000 11000 11111', 3: '11110 00011 00011 01110 00011 00011 11110', 4: '11011 11011 11011 11111 00011 00011 00011', 5: '11111 11000 11000 11110 00011 00011 11110',
  6: '01110 11000 11000 11110 11011 11011 01110', 7: '11111 00011 00011 00110 00110 01100 01100', 8: '01110 11011 11011 01110 11011 11011 01110', 9: '01110 11011 11011 01111 00011 00011 01110',
  '.': '00 00 00 00 00 11 11', ',': '00 00 00 00 00 11 11 10', '-': '000 000 000 111 000 000 000', '/': '0011 0011 0011 0110 0110 1100 1100', '%': '110001 110011 000110 001100 011000 110011 100011' };
const pixels = each((c) => { const rows = PX[c].split(' '), q = 100 / 7, w = rows[0].length * q, bits = (p) => rows.map((r, y) => [...r].map((b, x) => (b === '1' ? `M${(x * q - p).toFixed(2)} ${(y * q - p).toFixed(2)}h${(q + 2 * p).toFixed(2)}v${(q + 2 * p).toFixed(2)}h-${(q + 2 * p).toFixed(2)}Z` : '')).join('')).join('');
  return [+w.toFixed(2), (paint, more = 0) => `<path d="${bits(more ? more * .42 : .15)}" fill="${paint}"/>`]; });

const STYLES = { block, clean, round, stencil, digital, pixels }, SLANT = { block: -6, clean: -6, round: -6, stencil: 0, digital: -6, pixels: 0 };
module.exports = { STYLES, SLANT, CHARS, glyph: (style, c) => STYLES[style][c] };
