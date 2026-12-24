// Rectangular version of raster.js: any width and height, art at `k` times the output size, then averaged down.
const { Resvg } = require('@resvg/resvg-js'), R = require('./raster');
function px(inner, vb, w, h, fontFiles = []) { const r = new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb.join(' ')}">${inner}</svg>`, { fitTo: { mode: 'width', value: w }, font: { loadSystemFonts: false, fontFiles } }).render(); if (r.width !== w || r.height !== h) throw Error(`got ${r.width}x${r.height}`); return new Uint8Array(r.pixels); }
function edt(f, w, h) {
  const INF = 1e12, n = Math.max(w, h), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1), g = new Float64Array(n);
  const pass = (len) => { let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < len; q++) { let s = ((g[q] + q * q) - (g[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); while (s <= z[k]) { k--; s = ((g[q] + q * q) - (g[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); } k++; v[k] = q; z[k] = s; z[k + 1] = INF; } k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + g[v[k]]; } };
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) g[y] = f[y * w + x]; pass(h); for (let y = 0; y < h; y++) f[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) g[x] = f[y * w + x]; pass(w); for (let x = 0; x < w; x++) f[y * w + x] = d[x]; }
  return f;
}
function sticker(p, w, h, dark, light) { // round dark outline, then a white edge
  const f = new Float64Array(w * h), out = new Uint8Array(p.length), INK = [18, 26, 38], c1 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  for (let i = 0; i < f.length; i++) f[i] = p[i * 4 + 3] >= 128 ? 0 : 1e12; edt(f, w, h);
  for (let i = 0; i < f.length; i++) { const d = Math.sqrt(f[i]), cd = c1(dark - d + .5), cl = c1(dark + light - d + .5), al = p[i * 4 + 3] / 255; for (let c = 0; c < 3; c++) { let v = INK[c] * cd + 255 * cl * (1 - cd); out[i * 4 + c] = Math.round(p[i * 4 + c] + v * (1 - al)); } let A = cd + cl * (1 - cd); out[i * 4 + 3] = Math.round((al + A * (1 - al)) * 255); }
  return out;
}
function down(p, w, h, k) { const W = w / k, H = h / k, o = new Uint8Array(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 4; c++) { let s = 0; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) s += p[((y * k + j) * w + x * k + i) * 4 + c]; o[(y * W + x) * 4 + c] = Math.round(s / (k * k)); } return o; }
module.exports = { px, sticker, down, png: R.png, unpremul: R.unpremul };
