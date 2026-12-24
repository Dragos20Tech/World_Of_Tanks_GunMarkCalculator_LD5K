// Measures the calm heads for the menu's title bar and writes the table HEADS into menu.js: the pictures have room for hats and antennas, so what one sees of a head
// is not in the middle of its picture. [where it begins and ends, from the left; its middle, from the top], as parts of the picture. Run it after the heads were redrawn.
//   node source/heads.js
const fs = require('fs'), path = require('path'), { Resvg } = require('@resvg/resvg-js'), RES = path.join(__dirname, '..', 'marks', 'res', 'gui'), art = path.join(RES, 'maps', 'icons', 'lockdown_marks'), page = path.join(RES, 'gameface', 'mods', 'lockdown_marks', 'menu.js');
const rows = ['light', 'medium', 'heavy', 'td', 'spg', 'pirate', 'viking', 'sniper', 'warrior'].map((name, i) => {
  const b = fs.readFileSync(path.join(art, i < 5 ? `200/face_calm${name === 'medium' ? '' : '_' + name}.png` : `150/head_calm_${name}.png`)), w = b.readUInt32BE(16), h = b.readUInt32BE(20);
  const p = new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><image width="${w}" height="${h}" href="data:image/png;base64,${b.toString('base64')}"/></svg>`, { font: { loadSystemFonts: false } }).render().pixels;
  let left = w, right = 0, top = h, bottom = 0, sum = 0, weight = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = p[(y * w + x) * 4 + 3]; weight += a; sum += a * (y + .5); if (a > 100) { left = Math.min(left, x); right = Math.max(right, x + 1); top = Math.min(top, y); bottom = Math.max(bottom, y + 1); } }
  // between the middle of its outline and its centre of gravity: a thin antenna counts, but not as much as the head
  return `${name}: [${(left / w).toFixed(3)}, ${(right / w).toFixed(3)}, ${(((top + bottom) / 2 + sum / weight) / 2 / h).toFixed(3)}]`;
});
const text = fs.readFileSync(page, 'utf8'), now = text.replace(/const HEADS = \{.*\};/, `const HEADS = { ${rows.join(', ')} };`);
if (!/const HEADS = /.test(text)) throw Error('no table in menu.js');
fs.writeFileSync(page, now); console.log(rows.join('\n'));
