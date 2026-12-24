// The pictures of the colour picker in the marks panel's menu: the field, the bars and the dice.
//   node source/menu-picker.js   writes pick_*.png and dice_*.png into the mod
const fs = require('fs'), path = require('path'), Q = require('./raster2'), M = require('./mascot');
const { rp, ell, id } = M, INK = '#0d1420', out = path.join(__dirname, '..', 'marks', 'res', 'gui', 'maps', 'mods', 'lockdown_marks');
let n = 0, size = 0; const save = (name, b) => { fs.writeFileSync(path.join(out, name + '.png'), b); n++; size += b.length; };
// pixel by pixel: at(x, y) -> [red, green, blue, how solid]
const plot = (name, w, h, at) => { const b = Buffer.alloc(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) at(x, y).forEach((v, i) => { b[(y * w + x) * 4 + i] = Math.round(v); }); save(name, Q.png(b, w, h)); };
const pure = (hue) => [0, 4, 2].map((turn) => 255 * Math.min(1, Math.max(0, Math.abs((hue * 6 + turn) % 6 - 3) - 1))), check = (x, y, cell) => (Math.floor(x / cell) + Math.floor(y / cell)) % 2 ? 96 : 150;

// what lies over the field, which has the colour itself: less of it to the left, and less light to the bottom
plot('pick_white', 256, 4, (x) => [255, 255, 255, 255 - x]);
plot('pick_black', 4, 256, (x, y) => [0, 0, 0, y]);
plot('pick_hue', 361, 4, (x) => [...pure(x / 360 % 1), 255]);
// what lies over the bar for the opacity: the squares one sees through a colour, fewer and fewer of them
plot('pick_clear', 512, 32, (x, y) => { const c = check(x, y, 8); return [c, c, c + 6, 255 * (1 - x / 511)]; });
plot('pick_squares', 32, 32, (x, y) => { const c = check(x, y, 8); return [c, c, c + 6, 255]; });
// all colours at once, for the button that opens the picker
plot('pick_any', 96, 96, (x, y) => { const dx = x - 47.5, dy = y - 47.5, far = Math.min(1, Math.hypot(dx, dy) / 50); return [...pure((Math.atan2(dy, dx) / Math.PI / 2 + 1.25) % 1).map((v) => 255 - (255 - v) * Math.min(1, far * 1.5)), 255]; });

/* the six faces of a die, in a 50 x 50 space */
const box = (x, y, w, h, r) => rp([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r), clip = (d, s) => { const c = id(); return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${s}</g>`; };
const p = (d, fill, w = 0) => `<path d="${d}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"` : ''}/>`, die = box(6, 6, 38, 38, 8.5);
const PIPS = [[[25, 25]], [[16, 16], [34, 34]], [[16, 34], [25, 25], [34, 16]], [[16, 16], [34, 16], [16, 34], [34, 34]], [[16, 16], [34, 16], [25, 25], [16, 34], [34, 34]], [[16, 15], [34, 15], [16, 25], [34, 25], [16, 35], [34, 35]]];
PIPS.forEach((pips, i) => { const svg = p(die, INK, 4.4) + clip(die, p('M0 0H50V50H0Z', '#ffffff') + p('M0 38H50V50H0Z', '#c3d0dc') + p('M39 0H50V50H39Z', '#dde6ee')) + pips.map(([x, y]) => p(ell(x, y, i ? 4.3 : 6, i ? 4.3 : 6), i ? INK : '#ea2a33')).join(''), k = 72, over = 8; save('dice_' + (i + 1), Q.png(Q.unpremul(Q.down(Q.px(svg, [0, 0, 50, 50], k * over, k * over), k * over, k * over, over)), k, k)); });
console.log(n + ' pictures, ' + Math.round(size / 1024) + ' KB');
