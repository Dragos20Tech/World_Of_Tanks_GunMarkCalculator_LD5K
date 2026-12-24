// The picture that shows what the settings do: node source/marks-options.js out.png   (PY27 = python 2.7)
// The one with the guns and marks of the nations: node source/marks-options.js out.png patterns
const fs = require('fs'), { Resvg } = require('@resvg/resvg-js'), V = require('./marks-preview');
const M = [84.93, 4217, 4343, 1], F = [84.93, 4217, 3120, 1], P = [96.4, 3650, 4120, 3];
const nation = (label, pattern, colour) => [label, [...P, { pattern, gun: pattern, mark1: colour, mark2: colour, mark3: colour }]];
const patterns = [['Gun and marks\nof a nation', '\n\nOne click gives the gun\nand the marks what the\nnation’s tanks have in\nthe game. Every pattern\nalso goes with any other\ncolour', [nation('USSR: star', 'ussr', 'red'), nation('Germany: three stripes', 'germany', 'white'),
  nation('USA: star', 'usa', 'white'), nation('China: star', 'china', 'red'), nation('France: wide stripe', 'france', 'white'), nation('United Kingdom: wide stripe', 'uk', 'white'), nation('Japan: axe', 'japan', 'red'),
  nation('Czechoslovakia: two stripes', 'czechoslovakia', 'white'), nation('Sweden: narrow stripe', 'sweden', 'yellow'), nation('Poland: crossed maces', 'poland', 'white'), nation('Italy: tank', 'italy', 'white')]]];
const rows = process.argv[3] === 'patterns' ? patterns : [
  ['Mascot', 'One for each class, which\ncan match the tank you\nplay, and four characters\nfor any tank', [['Light tank', [...M, { mascot: 'light' }]], ['Medium tank', [...M, {}]], ['Heavy tank', [...M, { mascot: 'heavy' }]], ['Tank destroyer', [...M, { mascot: 'td' }]], ['Artillery', [...M, { mascot: 'spg' }]], ['Pirate', [...M, { mascot: 'pirate' }]], ['Viking', [...M, { mascot: 'viking' }]], ['Sniper', [...M, { mascot: 'sniper' }]], ['Warrior', [...M, { mascot: 'warrior' }]]]],
  ['Gun', 'The mascot’s colour,\none of 15 others, or the\npaint of a nation', [['Gold', [...M, { gun: 'gold' }]], ['Red', [...M, { colour: 'grey', gun: 'red' }]], ['Purple', [...M, { mascot: 'heavy', colour: 'green', gun: 'purple' }]]]],
  ['Style of the digits', 'Six to choose from', ['block', 'clean', 'round', 'stencil', 'digital', 'pixels'].map((q, i) => [['Block', 'Clean', 'Rounded', 'Stencil', 'Digital', 'Pixels'][i], [...F, { digits: q }]])],
  ['Size of the digits', 'The percentage and the\nother numbers have their\nown size: 80% to 150%', [['Both 80%', [...M, { big: 80, small: 80 }]], ['Percentage 150%', [...M, { big: 150 }]], ['Both 150%', [...M, { big: 150, small: 150 }]]]],
];
const flat = rows.flatMap((r) => r[2].map((c) => c[1])), D = V.states(flat, 100, 2), d = D.scenes, W = 1600, X0 = 340, CW = 415; let i = 0, y = 40, body = '', side = '';
const t = (x, y, s, size, c, w = 400) => s.split('\n').map((l, n) => `<text x="${x}" y="${y + n * size * 1.3}" font-family="Segoe UI" font-size="${size}" font-weight="${w}" fill="${c}">${l}</text>`).join('');
for (const [head, sub, cells] of rows) { const lines = Math.ceil(cells.length / 3), H = cells.length > 6 ? 192 : 164; side += t(36, y + 44, head, 32, '#ffffff', 600) + t(36, y + 84, sub, 23, '#a9c6cc');
  cells.forEach(([label, c], n) => { const X = X0 + 30 + (n % 3) * CW, Y = y + 14 + Math.floor(n / 3) * H, k = 1.18 * Math.min(1, 318 / d[i].width), low = d[i].height * k; body += `<g transform="translate(${X} ${Y}) scale(${k})">${V.draw(D, d[i++])}</g>` + t(X + 40 * k, Y + low + 24, label, 22, '#ffffff', 600); });
  y += lines * H + 26; if (head !== rows[rows.length - 1][0]) side += `<path d="M36 ${y - 12}H${X0 - 36}" stroke="#46606a" stroke-width="2"/>`; }
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${y}" viewBox="0 0 ${W} ${y}"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7d8068"/><stop offset=".45" stop-color="#5a6650"/><stop offset="1" stop-color="#3f4a50"/></linearGradient></defs><rect width="${W}" height="${y}" fill="url(#bg)"/><rect width="${X0}" height="${y}" fill="#1f2d33"/>${side}${body}</svg>`;
fs.writeFileSync(process.argv[2], new Resvg(svg, { font: { loadSystemFonts: true, defaultFontFamily: 'Segoe UI' } }).render().asPng());
