// The icons on the tabs of the marks panel's menu, each drawn in a 50 x 50 space. Where the mascot is in one, it has the player's colour.
//   node source/menu-tabs.js            writes tab_<key>_<px>.png and tab_<key>_<colour>_<px>.png into the mod,
//                                       and tab_<key>_own_<px>.png and tab_<key>_tint_<c>_<px>.png for a colour of the player's own
//   node source/menu-tabs.js --sheet    draws a sheet of all of them, big and as small as they are in the menu: preview/menu-tabs.png
const fs = require('fs'), path = require('path'), Q = require('./raster2'), M = require('./mascot'), T = require('./themes');
const { rp, ell, f, id, G } = M, INK = '#0d1420', PX = [20, 24, 28, 32, 38, 44, 54, 64];
const { COLOURS, CORNERS } = require('./marks-art'), S = require('./skins');
const p = (d, fill, w = 0, extra = '') => `<path d="${d}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${extra}/>`;
const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const clip = (d, s) => { const c = id(); return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${s}</g>`; };
const box = (x, y, w, h, r) => rp([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
const grad = (stops, x1, y1, x2, y2) => { const g = id(); return [`<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`, `url(#${g})`]; };
const O = 2.9;                      // the outline: a pixel and a half on a tab
const eye = (x, y, r, look = .22) => p(ell(x, y, r, r * 1.1), '#fff', 1.7) + p(ell(x + r * look, y + r * .08, r * .56, r * .66), INK) + p(ell(x + r * (look - .24), y - r * .26, r * .2, r * .22), '#fff');
// a shape with light at its top and shade at its bottom
const solid = (d, [body, hi, sh], top, bottom, w = O) => p(d, INK, w) + clip(d, p('M-9 -9H59V59H-9Z', body) + p(`M-9 -9H59V${top}H-9Z`, hi) + p(`M-9 ${bottom}H59V59H-9Z`, sh));

const TABS = {
  tank: { own: true, svg: (c) => { // from the side, on its way to the right
    const track = box(3.6, 33.5, 41, 12.6, 6.3), hull = rp([[4, 26], [40, 26], [47, 31.5], [43.5, 36.5], [6.5, 36.5]], [3, 3, 2.4, 2, 3]), turret = 'M9.500 27C9.500 17 14 11.500 22 11.500C30.500 11.500 35 17 35.500 27Z', gun = box(31, 17, 17, 5.4, 1.4), end = box(43, 15.4, 5.6, 8.6, 1.6);
    return solid(gun, c, 18.8, 20.6) + solid(end, ['#98a9ba', '#c6d3de', '#66768a'], 17.6, 21) + p(track, INK, O) + p(track, '#3c4a5c') + [10.6, 19.6, 28.6, 37.6].map((x) => p(ell(x, 39.9, 3.5, 3.5), '#98a9ba', 1.5) + p(ell(x, 39.9, 1.2, 1.2), INK)).join('') + solid(hull, c, 28.2, 33.6) + solid(turret, c, 14.6, 25) + eye(20.4, 20, 4.3, .3) + eye(29.4, 20, 4.3, .3);
  } },
  digits: { svg: () => { // the mark of a real ace, in the panel's own numbers
    const th = 20, B = 26, W9 = 76, inner = B - th * .62, low = 66, k = .262, gap = 12, slant = -7;
    const nine = rp([[0, 0], [W9, 0], [W9, 100], [5, 100], [5, 100 - th], [W9 - th, 100 - th], [W9 - th, low], [0, low]], [B, B, B, 4, 4, 7, 3, B]) + rp([[th, th], [W9 - th, th], [W9 - th, low - th], [th, low - th]], inner);
    const five = rp([[4, 0], [70, 0], [70, th], [4 + th, th], [4 + th, 37], [W9, 37], [W9, 100], [0, 100], [0, 100 - th], [W9 - th, 100 - th], [W9 - th, 37 + th], [4, 37 + th]], [4, 4, 4, 3, 3, B, B, 4, 4, inner, inner, 4]);
    const [g, u] = grad([[0, '#ffffff'], [.5, '#f4f9ff'], [.54, '#c3d6ea'], [1, '#a9c1da']], 0, 0, 0, 100), w = (2 * W9 + gap) * k, all = [nine, five].map((d, n) => [d, `translate(${f(25 - w / 2 + 1.6 + n * (W9 + gap) * k)} 11.9) scale(${k}) skewX(${slant})`]);
    return all.map(([d, t]) => `<path transform="${t}" d="${d}" fill="${INK}" fill-rule="evenodd" stroke="${INK}" stroke-width="19" stroke-linejoin="round"/>`).join('') + g + all.map(([d, t]) => `<path transform="${t}" d="${d}" fill="${u}" fill-rule="evenodd"/>`).join('');
  } },
  marks: { own: true, svg: (c) => { // three wide stripes on the gun
    const tube = box(-28, -7.4, 45, 14.8, 1.4), end = box(16, -10.4, 11.5, 20.8, 2.6), ring = (x) => { const e = box(x, -8.8, 8.4, 17.6, 2); return p(e, INK, 2.5) + clip(e, p('M-40 -20H40V20H-40Z', '#ffffff') + p('M-40 3H40V20H-40Z', '#b9cbd9')); };
    return G(solid(tube, c, -3.8, 3) + [-24.6, -12, .6].map(ring).join('') + p(end, INK, O) + clip(end, p('M0 -20H40V20H0Z', '#7f90a3') + p('M0 -20H40V-5.4H0Z', '#c6d3de') + p('M0 4.4H40V20H0Z', '#4b5a6c')) + p(box(19.4, -5, 4.6, 10, 1.4), INK), 'translate(25 25) rotate(-36)');
  } },
  panel: { own: true, svg: (c) => { // the panel itself: the tank, the percentage, the gun that fills
    const plate = rp([[8, 10], [47, 10], [47, 33.5], [40.5, 40], [8, 40]], [3, 3.4, 2, 2, 3]), [g, u] = grad([[0, '#2d4263'], [1, '#16233a']], 0, 10, 0, 40), h = 'M2.600 32.500C1.800 23 6 17.600 13.800 17.600C21.600 17.600 25.600 23 25 32.500C24.600 35.600 22.600 36.600 20 36.600H7.600C5 36.600 3 35.600 2.600 32.500Z', bar = box(24, 23.6, 19.5, 5.4, 1.6);
    return p(plate, INK, O + 2) + p(plate, '#7f96b5', 0, 'stroke="#7f96b5" stroke-width="1.6" stroke-linejoin="round"') + g + p(plate, u) + clip(plate, p('M50 27.500L34 43.500H50Z', '#ea2a33')) + line('M25.500 16.700H34.500M39.500 16.700H42.500', '#ffffff', 4.2) + p(bar, INK, 2) + p(bar, '#40536f') + clip(bar, p('M20 20H36V32H20Z', c[0]) + p('M20 20H36V25.300H20Z', c[1])) + line('M28.500 34.200H33.500', '#8fe04e', 3) + solid(h, c, 20.4, 33.4) + eye(9.6, 27, 4.5, .2) + eye(18.6, 27, 4.5, .2);
  } },
  christmas: { svg: () => { // Santa's hat
    const hat = 'M7.500 35C8.500 17 17 6.500 27.500 6.800C36.500 7 42.500 13.500 44 24.500C40.500 21.800 37.500 21 35.400 21.600C38 26 39.300 30.500 39.500 35Z', brim = 'M7.800 32.200C3.600 32.200 2.600 35 2.900 38C3.200 41.600 5.200 43.600 8.600 43.400C18.500 42.700 28.500 42.700 38.400 43.400C41.800 43.600 43.800 41.600 44.100 38C44.400 35 43.400 32.200 39.200 32.200C28.700 31.400 18.300 31.400 7.800 32.200Z';
    return p(hat, INK, O) + clip(hat, p('M0 0H50V50H0Z', '#ea2a33') + p('M0 0H50V50H0Z', '#ff5a5f', 0, 'transform="translate(-6 -27) rotate(-14 25 25)"') + p('M35.400 21.600C30 15 27 17 25 14C31 24 30 30 29 36H52V14Z', '#a8131f')) + p(ell(43.2, 26.6, 5.1, 5.1), INK, O) + p(ell(43.2, 26.6, 5.1, 5.1), '#cfdfeb') + p(ell(42.4, 25.7, 4, 4), '#ffffff') + p(brim, INK, O) + p(brim, '#cfdfeb') + clip(brim, p('M0 30H50V38.200C34 36.900 14 36.900 0 38.200Z', '#ffffff'));
  } },
  new_year: { svg: () => { // a rocket for New Year's Eve, on its way up
    const body = 'M17.500 17H32.500V37H17.500Z', nose = 'M13.800 18.500L25 2.500L36.200 18.500Z', fire = 'M19 37C17 42 20.500 43 20.500 47.500C23 46.500 24 45 25 42.500C26 45 27 46.500 29.500 47.500C29.500 43 33 42 31 37Z', spark = (x, y, r, c) => { const d = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; return (i ? 'L' : 'M') + f(x + Math.cos(a) * q) + ' ' + f(y + Math.sin(a) * q); }).join('') + 'Z'; return p(d, INK, O) + p(d, c); };
    return spark(9.5, 13, 7.6, '#5fd4ff') + spark(41.500, 38, 7.6, '#ff7ab8') + G(p(fire, INK, O) + p(fire, '#ff9d2e') + p('M22.500 36C22 39.500 23.500 40 25 43C26.500 40 28 39.500 27.500 36Z', '#fff0a0') + p(body, INK, O) + clip(body, p('M0 0H50V50H0Z', '#f0344b') + p('M28.500 0H50V50H28.500Z', '#b31a34') + p('M10 31L40 20.500V28.500L10 39Z', '#ffffff') + p('M28.500 24.525L40 20.500V28.500L28.500 32.525Z', '#cfdfeb')) + p(nose, INK, O) + clip(nose, p('M0 0H50V50H0Z', '#ffc938') + p('M25 0L29 19H50V0Z', '#e2891a')), 'translate(25 25) rotate(38) scale(1.02) translate(-25 -25)');
  } },
  garage: { own: true, svg: (c) => { // the tank looks out of the hangar
    const wall = 'M4.500 44V24.500C4.500 13.500 13.500 5.500 25 5.500C36.500 5.500 45.500 13.500 45.500 24.500V44Z', door = 'M11.500 44V25.500C11.500 18 17 13 25 13C33 13 38.500 18 38.500 25.500V44Z', h = 'M14.800 44V36.500C14.800 29.600 18.600 26 25 26C31.400 26 35.200 29.600 35.200 36.500V44Z';
    return p(wall, INK, O) + clip(wall, p('M0 0H50V50H0Z', '#8596a8') + p('M0 0H50V50H0Z', '#c6d3de', 0, 'transform="translate(-5 -34)"') + p('M41.500 0H50V50H41.500Z', '#5d6d80')) + p(door, INK, 2.2) + p(door, '#ffc938') + clip(door, p('M8 24.300H42V50H8Z', '#101a29') + line('M8 20H42M8 24.300H42', '#d98a12', 1.3) + solid(h, c, 29, 60, 2.4) + eye(21, 36, 3.9, 0) + eye(29, 36, 3.9, 0)) + p('M2.600 44.400H47.400', 'none', 3.4);
  } },
  feedback: { svg: () => { // a letter, sealed with the tie
    const paper = box(3.5, 11, 43, 29.5, 3.4);
    return G(p(paper, INK, O) + p(paper, '#f7fafc') + clip(paper, p('M3 41L20.500 24.500H29.500L47 41Z', '#dbe6ee') + line('M3.500 40.500L20 25M46.500 40.500L30 25', '#8fa4b6', 1.7) + p('M2 10H48V12.800L25 30L2 12.800Z', '#ffffff') + line('M3 12L25 28.500L47 12', '#5b6f84', 2)) + G(M.tie({ x: 0, y: 0, len: 92 }), 'translate(25 24) scale(.158)'), 'rotate(-7 25 25)');
  } },
};
const looks = (key) => (TABS[key].own ? Object.keys(COLOURS) : ['']), body = (name) => { const c = { ...M.C, ...COLOURS[name] }; return [c.body, c.hi, c.sh]; };
// Every icon stands in the very middle of its square, by what is to be seen of it, and fills it as far as it can.
const place = {}, SIZE = 47;
function draw(key, colour) {
  const svg = TABS[key].svg(body(colour || 'teal'));
  if (!place[key]) { const n = 400, px = Q.px(svg, [-10, -10, 70, 70], n, n); let x0 = n, x1 = 0, y0 = n, y1 = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (px[(y * n + x) * 4 + 3] > 127) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); } const u = 70 / n, k = SIZE / (Math.max(x1 - x0, y1 - y0) * u); place[key] = `translate(25 25) scale(${f(k * 100) / 100}) translate(${f(10 - (x0 + x1) / 2 * u)} ${f(10 - (y0 + y1) / 2 * u)})`; }
  return G(svg, place[key]);
}
const png = (svg, px) => { const k = 8; return Q.png(Q.unpremul(Q.down(Q.px(svg, [0, 0, 50, 50], px * k, px * k), px * k, px * k, k)), px, px); };
// for a colour of the player's own: the icon without its paint, and the paint in the eight purest colours (skins.js)
const mixed = (key, px) => { const k = 8, pair = [S.BLACK, S.WHITE].map((c) => Q.down(Q.px(G(TABS[key].svg([c.body, c.hi, c.sh]), place[key]), [0, 0, 50, 50], px * k, px * k), px * k, px * k, k)), out = (p) => Q.png(Q.unpremul(p), px, px);
  return [['own', out(S.lines(...pair))], ...Object.entries(CORNERS).map(([c, rgb]) => ['tint_' + c, out(S.shape([pair], px, px, [1, 3, 5].map((i) => Number.parseInt(rgb.slice(i, i + 2), 16))))])]; };
module.exports = { TABS, PX, draw, looks };
if (require.main === module) {
  if (process.argv[2] === '--sheet') {
    const { Resvg } = require('@resvg/resvg-js'), keys = Object.keys(TABS), uri = (b) => 'data:image/png;base64,' + Buffer.from(b).toString('base64'), W = 1540, H = 560, FONT = { loadSystemFonts: true, defaultFontFamily: 'Bahnschrift' };
    const tab = (k, i, x, y, w, on, px) => `<rect x="${x}" y="${y}" width="${w}" height="48" fill="${on ? '#55c9c1' : '#262d39'}"/><image x="${x + 14}" y="${y + 24 - px / 2}" width="${px}" height="${px}" href="${uri(png(draw(k, 'teal'), px))}"/><text x="${x + 14 + px + 8}" y="${y + 30}" font-family="Bahnschrift" font-weight="600" font-size="18" fill="${on ? '#0d1420' : '#a3aebc'}">${k[0].toUpperCase() + k.slice(1)}</text>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#0c1118"/>${keys.map((k, i) => `<image x="${20 + i * 216}" y="16" width="200" height="200" href="${uri(png(draw(k, 'teal'), 200))}"/>`).join('')}${keys.map((k, i) => tab(k, i, 20 + i * 150, 240, 149, i === 0, 32)).join('')}${keys.map((k, i) => tab(k, i, 20 + i * 150, 300, 149, i === 4, 28)).join('')}${keys.map((k, i) => tab(k, i, 20 + i * 150, 360, 149, true, 32)).join('')}${['tank', 'panel', 'garage', 'marks'].map((k, r) => looks(k).map((c, i) => `<image x="${20 + r * 380 + i * 50}" y="440" width="46" height="46" href="${uri(png(draw(k, c), 46))}"/>`).join('')).join('')}</svg>`;
    fs.writeFileSync(require('./preview')('menu-tabs.png'), new Resvg(svg, { font: FONT }).render().asPng());
  } else { const out = path.join(__dirname, '..', 'marks', 'res', 'gui', 'maps', 'mods', 'lockdown_marks'); let n = 0, size = 0; for (const k of Object.keys(TABS)) for (const c of looks(k)) for (const px of PX) { const b = png(draw(k, c), px); fs.writeFileSync(path.join(out, `tab_${k}${c && '_' + c}_${px}.png`), b); n++; size += b.length; } for (const k of Object.keys(TABS)) if (TABS[k].own) for (const px of PX) for (const [c, b] of mixed(k, px)) { fs.writeFileSync(path.join(out, `tab_${k}_${c}_${px}.png`), b); n++; size += b.length; } console.log(n + ' pictures, ' + Math.round(size / 1024) + ' KB'); }
}
