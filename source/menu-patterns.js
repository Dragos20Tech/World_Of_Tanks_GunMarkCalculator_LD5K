// The buttons of the menu that give the marks another pattern: one mark on a piece of the barrel, in the colour it has in the game. And those of the nations: the end of a gun
// in the paint of the nation's tanks, with its mark.
//   node source/menu-patterns.js [folder]   writes pattern_<nation>.png (138 x 96 for a place of 46 x 32) and nation_<nation>.png (192 x 96 for 64 x 32) into the mod
const fs = require('fs'), path = require('path'), Q = require('./raster2'), { art, BAR, at } = require('./marks-art'), { PATTERNS, NATIONS, PAINTS } = require('./patterns'), INK = '#0d1420', H = 32, K = 3, OVER = 4;
const mark = (name, x, zoom) => `<g transform="translate(${x} ${H / 2}) scale(${zoom}) translate(${-(BAR.x + at(65) * BAR.w)} ${-(BAR.y + BAR.h / 2)})">${art[name].svg}</g>`, half = (zoom) => BAR.h / 2 * zoom, rect = (x, y, x2, y2, fill, more = '') => `<path d="M${x} ${y}H${x2}V${y2}H${x}Z" fill="${fill}" ${more}/>`;
const picture = (nation) => { const p = NATIONS[nation], { colour } = PATTERNS[p]; return `sign_${p}_on${colour === 'white' ? '' : '_' + colour}`; };
const pattern = (nation) => { const h = half(1.22); return rect(0, 0, 46, H, '#18202d') + rect(-9, H / 2 - h, 55, H / 2 + h, '#33415a', `stroke="${INK}" stroke-width="2.4"`) + rect(0, H / 2 - h + 1.2, 46, H / 2 - h + 4.6, '#485a7a') + mark(picture(nation), 23, 1.22); };
const gun = (nation) => { const { hi, body, sh } = PAINTS[nation], z = 1.12, h = half(z), end = 53, top = H / 2 - h, line = `stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"`;
  return rect(0, 0, 64, H, '#18202d') + rect(-9, top, end, H / 2 + h, body, line) + rect(0, top + 1.3, end, top + 4.6, hi) + rect(0, top + 11.2, end, H / 2 + h - 1.3, sh)
    + rect(end - 1, top - 3.6, end + 8, H / 2 + h + 3.6, '#5b6b84', line) + rect(end + 3.6, top - 2.3, end + 6.7, H / 2 + h + 2.3, '#37455c') + mark(picture(nation), 26, z); };
const png = (svg, W) => { const z = K * OVER, w = W * z, h = H * z, p = Q.px(svg, [0, 0, W, H], w, h), R = 3 * z; // round corners, as the flags have them
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = Math.max(R - x - .5, x + .5 - w + R, 0), dy = Math.max(R - y - .5, y + .5 - h + R, 0); if (dx * dx + dy * dy > R * R) p.fill(0, (y * w + x) * 4, (y * w + x) * 4 + 4); }
  return Q.png(Q.unpremul(Q.down(p, w, h, OVER)), W * K, H * K); };
const out = process.argv[2] || path.join(__dirname, '..', 'marks', 'res', 'gui', 'maps', 'mods', 'lockdown_marks');
fs.mkdirSync(out, { recursive: true }); for (const nation of Object.keys(NATIONS)) { fs.writeFileSync(path.join(out, `pattern_${nation}.png`), png(pattern(nation), 46)); fs.writeFileSync(path.join(out, `nation_${nation}.png`), png(gun(nation), 64)); }
console.log(Object.keys(NATIONS).length, 'nations');
