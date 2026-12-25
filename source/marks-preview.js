// Puts the mod's own pictures where the mod's own code says, the way the game will, so the panel can be looked at without the game.
//   node source/marks-preview.js "[[84.93,4217,2100,1,{'colour':'sand'}],...]" [size] [zoom] [columns]   draws preview/panel.png   (PY27 = python 2.7)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { Resvg } = require('@resvg/resvg-js'), MIXED = (what) => [1, 2, 3].flatMap((i) => [...'abcd'].map((layer) => what + i + layer)), COAT = (what) => [...'abcd'].map((layer) => what + layer), LAYER = ['plate', 'trim', ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => 'spark' + i), 'barrel', ...COAT('pipe'), 'fill', 'cover', 'tip', 'burst1', 'burst2', 'burst3', ...MIXED('tint'), 'ring1', 'ring2', 'ring3', ...COAT('cape'), 'collar', 'tie', 'back', ...COAT('skin'), 'face', 'hat', 'nose', 'topper', 'prop', 'fx', 'arrow', 'shell', ...COAT('toy'), 'goal', ...MIXED('mini'), 'mini1', 'mini2', 'mini3'];
const PY = process.env.PY27, uri = {}, pic = (n) => (uri[n] ||= 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, '..', 'marks/res/gui/maps/icons/lockdown_marks', n + '.png')).toString('base64'));
const states = (battles, size, screen = 1) => JSON.parse(execFileSync(PY, ['-B', path.join(__dirname, 'marks-states.py'), JSON.stringify(battles), String(size), String(screen)]));
const order = (a, b) => { const i = (n) => (LAYER.indexOf(n) + 1 || 99); return i(a[0]) - i(b[0]); };
const draw = (d, s) => Object.entries(s.parts).sort(order).map(([k, [n, x, y, w, h, a = 1]]) => `<image opacity="${k === 'plate' ? s.plate : a}" x="${x}" y="${y}" width="${w}" height="${h}" href="${pic(n)}" preserveAspectRatio="none"/>`).join('');
module.exports = { states, draw };
if (require.main === module) {
  const [battles, size = 100, zoom = 1, cols = 2] = process.argv.slice(2), B = JSON.parse(battles), d = states(B, +size), w = Math.max(...d.scenes.map((s) => s.width)) + 40, h = Math.max(...d.scenes.map((s) => s.height)) + 34, C = +cols, R = Math.ceil(B.length / C), W = w * C, H = h * R;
  const bg = `<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b8a72"/><stop offset=".45" stop-color="#5d6650"/><stop offset="1" stop-color="#39424a"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#bg)"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${bg}${d.scenes.map((s, i) => `<g transform="translate(${(i % C) * w + 20} ${Math.floor(i / C) * h + 17})">${draw(d, s)}</g>`).join('')}</svg>`;
  fs.writeFileSync(require('./preview')('panel.png'), new Resvg(svg, { fitTo: { mode: 'width', value: Math.round(W * zoom) } }).render().asPng());
}
