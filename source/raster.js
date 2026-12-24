// SVG -> sticker raster (round dark outline + light edge) -> PNG / GIF
const zlib = require('zlib');
const { Resvg } = require('@resvg/resvg-js');

function renderSvg(inner, vb, size) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${size}" height="${size}" viewBox="${vb.join(' ')}">${inner}</svg>`;
  const r = new Resvg(svg, { fitTo: { mode: 'width', value: size }, font: { loadSystemFonts: false } }).render();
  return new Uint8Array(r.pixels); // premultiplied RGBA
}

// exact squared euclidean distance transform (Felzenszwalb)
function edt(alpha, w, h) {
  const INF = 1e12, f = new Float64Array(w * h);
  for (let i = 0; i < w * h; i++) f[i] = alpha[i] >= 128 ? 0 : INF;
  const n = Math.max(w, h), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1), g = new Float64Array(n);
  const pass = (len) => {
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < len; q++) {
      let s = ((g[q] + q * q) - (g[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = ((g[q] + q * q) - (g[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + g[v[k]]; }
  };
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) g[y] = f[y * w + x]; pass(h); for (let y = 0; y < h; y++) f[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) g[x] = f[y * w + x]; pass(w); for (let x = 0; x < w; x++) f[y * w + x] = d[x]; }
  return f;
}

const INK = [18, 26, 38], EDGE = [255, 255, 255];
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// dark / light are outline widths in output pixels
function sticker(px, size, dark, light, { edge = EDGE } = {}) {
  const a = new Uint8Array(size * size);
  for (let i = 0; i < a.length; i++) a[i] = px[i * 4 + 3];
  const f = edt(a, size, size), out = new Uint8Array(px.length);
  for (let i = 0; i < a.length; i++) {
    const d = Math.sqrt(f[i]);
    const cd = clamp(dark - d + 0.5), cl = clamp(dark + light - d + 0.5), al = px[i * 4 + 3] / 255;
    for (let c = 0; c < 3; c++) {
      let v = edge[c] * cl; v = INK[c] * cd + v * (1 - cd); v = px[i * 4 + c] + v * (1 - al);
      out[i * 4 + c] = Math.round(v);
    }
    let A = cl; A = cd + A * (1 - cd); A = al + A * (1 - al);
    out[i * 4 + 3] = Math.round(A * 255);
  }
  return out;
}

function bbox(px, size) {
  let x0 = size, y0 = size, x1 = -1, y1 = -1;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (px[(y * size + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return [x0, y0, x1 + 1, y1 + 1];
}

// box-filter downscale by an integer factor, premultiplied
function down(px, size, k) {
  const n = size / k, out = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const s = [0, 0, 0, 0];
    for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const p = ((y * k + j) * size + x * k + i) * 4; for (let c = 0; c < 4; c++) s[c] += px[p + c]; }
    for (let c = 0; c < 4; c++) out[(y * n + x) * 4 + c] = Math.round(s[c] / (k * k));
  }
  return out;
}

// light unsharp mask for tiny sizes
function sharpen(px, n, amt) {
  const out = new Uint8Array(px.length);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let c = 0; c < 4; c++) {
    const at = (X, Y) => px[(Math.min(n - 1, Math.max(0, Y)) * n + Math.min(n - 1, Math.max(0, X))) * 4 + c];
    const v = at(x, y);
    if (c === 3) { out[(y * n + x) * 4 + 3] = v; continue; }
    const m = (at(x - 1, y) + at(x + 1, y) + at(x, y - 1) + at(x, y + 1)) / 4;
    const A = px[(y * n + x) * 4 + 3];
    out[(y * n + x) * 4 + c] = Math.max(0, Math.min(A, Math.round(v + (v - m) * amt)));
  }
  return out;
}

function unpremul(px) {
  const o = new Uint8Array(px.length);
  for (let i = 0; i < px.length; i += 4) { const a = px[i + 3]; if (a) for (let c = 0; c < 3; c++) o[i + c] = Math.min(255, Math.round(px[i + c] * 255 / a)); o[i + 3] = a; }
  return o;
}

const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function png(rgba, w, h) {
  const chunk = (t, d) => { const L = Buffer.alloc(4); L.writeUInt32BE(d.length); const b = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(b)); return Buffer.concat([L, b, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// fit art to a square canvas, leaving exactly room for the outlines
function fitBox(inner, pad) {
  const S = 640, O = 384, vb = [-O, -O, 1280, 1280], k = 1280 / S;
  const b = bbox(renderSvg(inner, vb, S), S);
  const x0 = b[0] * k - O, y0 = b[1] * k - O, x1 = b[2] * k - O, y1 = b[3] * k - O;
  const side = Math.max(x1 - x0, y1 - y0) * (1 + 2 * pad), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return [cx - side / 2, cy - side / 2, side, side];
}

module.exports = { renderSvg, sticker, down, sharpen, unpremul, png, fitBox, bbox };
