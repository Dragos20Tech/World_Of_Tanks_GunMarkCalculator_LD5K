// A colour of the player's own for the mascot, the gun and the menu's pictures of them. The game cannot paint a picture, so what has to be painted is apart from the rest:
//   <name>_own       the lines, the eyes, the light and the shade: everything that is not paint. It lies on top
//   <name>_tint_<c>  the shape of the paint in one of the eight purest colours. Up to four of them, each as see-through as panel.mix() says, make every colour
// Each picture is drawn twice, once painted black and once white: how much brighter the second one is says how much paint there is.
const Q = require('./raster2');
const mix = (from, to, k) => '#' + Math.round(from + (to - from) * k).toString(16).padStart(2, '0').repeat(3);
// the light and the shade lie on the paint, so they are always as much lighter and darker than it
const TONES = { hi: [255, .46], body: [0, 0], sh: [0, .36], deep: [0, .68] };
const [BLACK, WHITE] = [0, 255].map((paint) => Object.fromEntries(Object.entries(TONES).map(([tone, [to, k]]) => [tone, mix(paint, to, k)])));
// the same for one colour, '#rrggbb': what the layers show together
const tones = (hex) => Object.fromEntries(Object.entries(TONES).map(([tone, [to, k]]) => [tone, '#' + [1, 3, 5].map((i) => { const n = Number.parseInt(hex.slice(i, i + 2), 16); return Math.round(n + (to - n) * k).toString(16).padStart(2, '0'); }).join('')]));

// how much paint there is in each pixel, 0 to 255. black, white: the two drawings, with the alpha already in their colours
const painted = (black, white, i) => Math.min(Math.max(Math.round((white[i] - black[i] + white[i + 1] - black[i + 1] + white[i + 2] - black[i + 2]) / 3), 0), black[i + 3]);
function lines(black, white) { const out = new Uint8Array(black); for (let i = 0; i < out.length; i += 4) out[i + 3] = black[i + 3] - painted(black, white, i); return out; }
// The shape of the paint, for all these drawings at once: a mascot has the same one with every face. Under solid lines it goes on, so that no edge shows when it is resized;
// only where nothing is behind them it stops a pixel earlier.
function shape(pairs, w, h, [r, g, b]) {
  const out = new Uint8Array(w * h * 4), open = new Uint8Array(w * h);
  for (const [black] of pairs) for (let n = 0; n < open.length; n++) if (black[n * 4 + 3] < 252) open[n] = 1;
  const edge = (n) => { const x = n % w, y = (n - x) / w; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (x + i < 0 || y + j < 0 || x + i >= w || y + j >= h || open[n + j * w + i]) return true; return false; };
  for (let n = 0; n < open.length; n++) {
    let a = 0;
    for (const [black, white] of pairs) { const p = painted(black, white, n * 4), all = black[n * 4 + 3]; if (p > 3) a = Math.max(a, p / (255 - all + p)); }
    if (!a && !edge(n)) a = 1;
    out.set([r * a, g * a, b * a, 255 * a].map(Math.round), n * 4);
  }
  return out;
}
module.exports = { BLACK, WHITE, tones, lines, shape };
