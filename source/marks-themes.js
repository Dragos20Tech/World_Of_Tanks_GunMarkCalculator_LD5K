// The five Christmas themes: how they move as a moving picture, and what they look like on a sheet, from the mod's own code and pictures.
//   node source/marks-themes.js           draws the moving picture, docs/images/five-themes-moving.gif   (PY27 = python 2.7)
//   node source/marks-themes.js --sheet   draws the sheet, preview/themes.png
const fs = require('fs'), path = require('path'), V = require('./marks-preview'), { NAMES } = require('./themes'), { Resvg } = require('@resvg/resvg-js'), { GIFEncoder, quantize, applyPalette } = require('gifenc');
const TITLE = { santa: 'Santa', polar: 'Reindeer night', tree: 'Christmas tree', ginger: 'Gingerbread', carols: 'Carol singers' }, OVER = [84.93, 4217, 4343, 1], FAR = [76.4, 3105, 3420, 1], FIVE = [91.6, 4630, 6250, 2];
const back = (w, h) => `<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5f7480"/><stop offset=".5" stop-color="#42545f"/><stop offset="1" stop-color="#2f3b45"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#bg)"/>`;
const words = (x, y, s, size, c, w = 400, a = 'start') => `<text x="${x}" y="${y}" font-family="Segoe UI" font-size="${size}" font-weight="${w}" fill="${c}" text-anchor="${a}">${s}</text>`, FONT = { loadSystemFonts: true, defaultFontFamily: 'Segoe UI' };
const sheet = process.argv[2] === '--sheet' && require('./preview')('themes.png'), gif = !sheet && path.join(__dirname, '..', 'docs', 'images', 'five-themes-moving.gif');

if (gif) {
  const Z = 1.35, CW = 456, CH = 206, X = 38, Y = 66, RATE = 12, LONG = 9, FROM = 4.5, N = RATE * LONG; // one cell; frames a second, seconds, and where in the movements it starts
  const LOOK = { santa: {}, polar: { colour: 'blue', mascot: 'heavy' }, tree: { colour: 'green', mascot: 'light' }, ginger: { colour: 'sand', mascot: 'spg' }, carols: { mascot: 'viking' } }, W = CW * 2, H = CH * 3, cells = [...NAMES, null];
  const url = 'data:image/png;base64,' + Buffer.from(new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${back(W, H)}</svg>`, { font: { loadSystemFonts: false } }).render().asPng()).toString('base64');
  const drawn = cells.map((name, c) => { const x = (c % 2) * CW, y = Math.floor(c / 2) * CH, ground = `<image x="${-x}" y="${-y}" width="${W}" height="${H}" href="${url}"/>`;
    const svg = (inside, font) => new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${CW}" height="${CH}">${ground}${inside}</svg>`, { font }).render();
    if (!name) { const p = svg(words(CW / 2, 92, 'Five Christmas themes', 32, '#fff', 600, 'middle') + words(CW / 2, 128, 'for the marks of excellence panel', 20, '#d5e2e6', 400, 'middle'), FONT).pixels; return Array(N).fill(p); }
    const D = V.states(Array.from({ length: N }, (_, i) => [...OVER, { theme: name, after: FROM + i / RATE, ...LOOK[name] }]), 100 * Z), title = 'data:image/png;base64,' + Buffer.from(svg(words(X + 282 * Z, 29, TITLE[name], 22, '#fff', 600, 'end'), FONT).asPng()).toString('base64');
    return D.scenes.map((s) => svg(`<image width="${CW}" height="${CH}" href="${title}"/><g transform="translate(${X} ${Y})">${V.draw(D, s)}</g>`, { loadSystemFonts: false }).pixels); });
  const some = []; drawn.forEach((l) => [0, N >> 1].forEach((i) => { const p = l[i]; for (let k = 0; k < p.length; k += 4 * 11) some.push(p[k], p[k + 1], p[k + 2], 255); }));
  const palette = quantize(new Uint8Array(some), 255), T = 255; while (palette.length < 256) palette.push([0, 0, 0]); const enc = GIFEncoder(); let last = null;
  for (let i = 0; i < N; i++) { const full = new Uint8Array(W * H); drawn.forEach((l, c) => { const p = applyPalette(new Uint8Array(l[i]), palette.slice(0, 255)), x = (c % 2) * CW, y = Math.floor(c / 2) * CH; for (let r = 0; r < CH; r++) full.set(p.subarray(r * CW, (r + 1) * CW), (y + r) * W + x); });
    const out = last ? full.map((v, k) => (v === last[k] ? T : v)) : full; last = full; enc.writeFrame(out, W, H, { ...(i ? {} : { palette }), delay: Math.round(100 / RATE) * 10, transparent: i > 0, transparentIndex: T, dispose: 1, repeat: 0 }); }
  enc.finish(); fs.writeFileSync(gif, enc.bytes()); console.log(`${gif}: ${N} frames, ${Math.round(enc.bytes().length / 1024)} KB, ${W} x ${H}`);
}
if (sheet) {
  const LOOKS = [{}, { mascot: 'heavy', colour: 'green' }, { mascot: 'light', colour: 'blue', digits: 'round' }, { mascot: 'pirate' }], AFTER = { santa: 8.2, polar: 3, tree: 1, ginger: 4, carols: 5 }, B = [OVER, FAR, FIVE, OVER], MORE = [{}, {}, {}, { mascot: 'viking' }];
  const WHO = { santa: 'pirate', polar: 'viking', tree: 'sniper', ginger: 'warrior', carols: 'pirate' }, D = V.states(NAMES.flatMap((n) => LOOKS.map((l, k) => [...B[k], { theme: n, after: AFTER[n], ...l, ...(k === 3 ? { ...MORE[3], mascot: WHO[n] } : {}) }])), 100, 2), CW = 350, CH = 172, L = 240, TOP = 14, W = L + CW * 4 + 10, H = TOP + CH * 5 + 4;
  const body = NAMES.map((n, r) => words(28, TOP + CH * r + 98, TITLE[n], 26, '#fff', 600) + LOOKS.map((_, k) => `<g transform="translate(${L + CW * k + 32} ${TOP + CH * r + 50})">${V.draw(D, D.scenes[r * 4 + k])}</g>`).join('')).join('');
  fs.writeFileSync(sheet, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${back(W, H)}<rect width="${L - 10}" height="${H}" fill="#23303a"/>${body}</svg>`, { font: FONT }).render().asPng()); console.log(`${sheet}: ${W} x ${H}`);
}
