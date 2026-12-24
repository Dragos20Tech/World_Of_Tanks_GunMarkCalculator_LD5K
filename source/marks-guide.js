// The picture that explains the panel, docs/images/how-to-read-it.png: node source/marks-guide.js   (PY27 = python 2.7)
const fs = require('fs'), path = require('path'), { Resvg } = require('@resvg/resvg-js'), { art } = require('./marks-art'), V = require('./marks-preview');
const LAYER = ['plate', 'barrel', 'fill', 'tip', 'burst1', 'burst2', 'burst3', 'ring1', 'ring2', 'ring3', 'collar', 'tie', 'back', 'face', 'hat', 'prop', 'fx', 'arrow', 'shell', 'goal', 'mini1', 'mini2', 'mini3'], at = (n) => LAYER.indexOf(n) + 1 || 99;
const big = (s, skip = []) => Object.entries(s.parts).sort((a, b) => at(a[0]) - at(b[0])).map(([, [n, x, y, w, h]]) => { const a = art[n.split('/')[1]], X = Math.floor(a.x), Y = Math.floor(a.y), W = Math.ceil(a.x + a.w) - X, H = Math.ceil(a.y + a.h) - Y; return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${X} ${Y} ${W} ${H}" preserveAspectRatio="none">${a.svg}</svg>`; }).join('');
const d = V.states([[84.93, 4217, 3120], [84.93, 4217, 2450], [78.4, 3480, 4120], [91.6, 4630, 6250], [84.93, 4217, 4960]], 100), W = 1600, H = 1130, K = 3.6, X0 = 270, Y0 = 215;
const t = (x, y, s, size = 27, c = '#eaf3f6', a = 'start', w = 400) => s.split('\n').map((l, i) => `<text x="${x}" y="${y + i * size * 1.32}" font-family="Segoe UI" font-size="${size}" font-weight="${w}" fill="${c}" text-anchor="${a}">${l}</text>`).join('');
const px = (x) => X0 + x * K, py = (y) => Y0 + y * K, line = (p) => `<path d="M${p.map((q) => q.join(' ')).join('L')}" fill="none" stroke="#7fd4cf" stroke-width="3" stroke-linejoin="round"/><circle cx="${p[p.length - 1][0]}" cy="${p[p.length - 1][1]}" r="6" fill="#7fd4cf"/>`;
const states = [['Below your average', 1], ['Above your average', 2], ['5,000 damage or more', 3], ['New mark', 4]];
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#2a3a3f"/>
${t(px(104), 88, 'Your percentage\nif the battle ended now')}${line([[px(135), 134], [px(135), py(0)]])}
${t(px(208), 88, 'How much this battle\nhas changed it so far')}${line([[px(255), 134], [px(255), py(0)]])}
<g transform="translate(${X0} ${Y0}) scale(${K})">${big(d.scenes[0])}</g>
${t(1340, py(38), 'Your marks:\n65%, 85% and 95%.\nLit once they are\non the gun', 27)}${line([[1328, py(48.5)], [px(250), py(48.5)]])}
${line([[px(118), 640], [px(118), py(86)]])}${t(px(0) + 60, 676, 'Damage that counts / your average.\nPass your average and the percentage rises')}
${line([[px(232), 640], [px(232), py(86)]])}${t(px(196), 676, 'Damage needed in this battle for the next\nmark. Shown only when it is within reach')}
<path d="M60 770H1540" stroke="#46606a" stroke-width="2"/>
${states.map(([s, i], n) => `<g transform="translate(${60 + n * 380} 838) scale(1.18)">${big(d.scenes[i])}</g>${t(60 + n * 380 + 40, 1000, s, 25)}`).join('')}
${t(60, 1080, 'Hold Ctrl in battle and drag the panel where you want it. It remembers the place.', 27, '#bfe3e0')}</svg>`;
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'images', 'how-to-read-it.png'), new Resvg(svg, { font: { loadSystemFonts: true, defaultFontFamily: 'Segoe UI' } }).render().asPng());
