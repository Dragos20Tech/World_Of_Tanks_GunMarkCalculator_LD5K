// The four characters: what they do in battle as a moving picture, and all their faces on a sheet, from the mod's own code and pictures.
//   node source/marks-acts.js           draws the moving picture, docs/images/four-characters-moving.gif   (PY27 = python 2.7)
//   node source/marks-acts.js --sheet   draws the sheet, preview/characters.png
const fs = require('fs'), path = require('path'), V = require('./marks-preview'), { NAMES, cast } = require('./characters'), { Resvg } = require('@resvg/resvg-js'), { GIFEncoder, quantize, applyPalette } = require('gifenc');
const TITLE = { pirate: 'Pirate', viking: 'Viking', sniper: 'Sniper', warrior: 'Warrior' }, COLOUR = { pirate: 'teal', viking: 'teal', sniper: 'teal', warrior: 'teal' };
const UNDER = [84.93, 4217, 3120, 1], OVER = [84.93, 4217, 4343, 1], MARK = [84.93, 4217, 4960, 1], FIVE = [91.6, 4630, 6250, 2];
const back = (w, h) => `<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7d8068"/><stop offset=".45" stop-color="#5a6650"/><stop offset="1" stop-color="#3f4a50"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#bg)"/>`;
const words = (x, y, s, size, c, w = 400, a = 'start') => `<text x="${x}" y="${y}" font-family="Segoe UI" font-size="${size}" font-weight="${w}" fill="${c}" text-anchor="${a}">${s}</text>`, FONT = { loadSystemFonts: true, defaultFontFamily: 'Segoe UI' };
const sheet = process.argv[2] === '--sheet' && require('./preview')('characters.png'), gif = !sheet && path.join(__dirname, '..', 'docs', 'images', 'four-characters-moving.gif');

if (gif) {
  const Z = 1.5, CW = 496, CH = 216, X = 44, Y = 56, STEP = 2, END = 860; // one cell; times are in hundredths of a second
  const seen = [], plan = NAMES.map((n) => { // [when, what shows], for each character
    const list = [], at = (t, b, act, i) => { const k = JSON.stringify([n, b, act, i]); let c = seen.findIndex((s) => s[0] === k); if (c < 0) c = seen.push([k, [...b, { mascot: n, colour: COLOUR[n], ...(act ? { act, at: i } : {}) }]]) - 1; list.push([Math.round(t / STEP) * STEP, c]); };
    const run = (t, b, act) => { cast[n].acts[act].forEach((m, i) => { at(t, b, act, i); t += m[0] * 100; }); at(t, b); };
    at(0, UNDER); run(80, UNDER, 'idle'); at(330, OVER); run(350, OVER, 'hit'); at(530, MARK); run(550, MARK, 'star'); return list; });
  const D = V.states(seen.map((s) => s[1]), 100 * Z), W = CW * 2, H = CH * 2;
  const whole = new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${back(W, H)}</svg>`).render().asPng(), url = 'data:image/png;base64,' + Buffer.from(whole).toString('base64');
  const cells = seen.map(([k], i) => { const c = NAMES.indexOf(JSON.parse(k)[0]), x = (c % 2) * CW, y = Math.floor(c / 2) * CH; return new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${CW}" height="${CH}"><image x="${-x}" y="${-y}" width="${W}" height="${H}" href="${url}"/><g transform="translate(${X} ${Y})">${V.draw(D, D.scenes[i])}</g>${words(X + 122 * Z, 34, TITLE[NAMES[c]], 23, '#fff', 600)}</svg>`, { font: FONT }).render().pixels; });
  const some = []; cells.forEach((p, i) => { if (i % 3 === 0) for (let k = 0; k < p.length; k += 4 * 7) some.push(p[k], p[k + 1], p[k + 2], 255); }); const palette = quantize(new Uint8Array(some), 255), T = 255, ix = cells.map((p) => applyPalette(new Uint8Array(p), palette)); while (palette.length < 256) palette.push([0, 0, 0]);
  const times = [...new Set(plan.flatMap((l) => l.map((e) => e[0])))].sort((a, b) => a - b), enc = GIFEncoder(); let last = null;
  times.forEach((t, n) => { const full = new Uint8Array(W * H); plan.forEach((l, c) => { const p = ix[l.filter((e) => e[0] <= t).pop()[1]], x = (c % 2) * CW, y = Math.floor(c / 2) * CH; for (let r = 0; r < CH; r++) full.set(p.subarray(r * CW, (r + 1) * CW), (y + r) * W + x); });
    const out = last ? full.map((v, i) => (v === last[i] ? T : v)) : full; last = full; enc.writeFrame(out, W, H, { ...(n ? {} : { palette }), delay: ((times[n + 1] ?? END) - t) * 10, transparent: n > 0, transparentIndex: T, dispose: 1, repeat: 0 }); });
  enc.finish(); fs.writeFileSync(gif, enc.bytes()); console.log(`${gif}: ${times.length} frames, ${Math.round(enc.bytes().length / 1024)} KB, ${W} x ${H}`);
}
if (sheet) {
  const cols = [['Below average', UNDER], ['Above average', OVER], ['You do damage', OVER, 'hit'], ['New mark', MARK, 'star'], ['Sunglasses', FIVE]], LOOK = { pirate: {}, viking: { colour: 'green', gun: 'gold' }, sniper: { colour: 'sand' }, warrior: { colour: 'blue', gun: 'red' } };
  const D = V.states(NAMES.flatMap((n) => cols.map(([, b, act]) => [...b, { mascot: n, ...LOOK[n], ...(act ? { act, at: cast[n].best[act] } : {}) }])), 100, 2), CW = 356, CH = 176, TOP = 58, L = 150, W = L + CW * cols.length, H = TOP + CH * 4 + 10;
  const body = NAMES.map((n, r) => words(28, TOP + CH * r + 100, TITLE[n], 28, '#fff', 600) + cols.map((c, k) => { const s = D.scenes[r * cols.length + k], z = 1.06 * 290 / 290; return `<g transform="translate(${L + CW * k + 34} ${TOP + CH * r + 50}) scale(${z})">${V.draw(D, s)}</g>`; }).join('')).join('');
  fs.writeFileSync(sheet, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${back(W, H)}<rect width="${W}" height="${TOP - 10}" fill="#1f2d33"/><rect width="${L - 10}" height="${H}" fill="#1f2d33"/>${cols.map(([t], k) => words(L + CW * k + 40, 33, t, 24, '#fff', 600)).join('')}${body}</svg>`, { font: FONT }).render().asPng()); console.log(`${sheet}: ${W} x ${H}`);
}
