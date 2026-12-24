// The pictures of the marks panel's own menu: the battlefield behind the preview. The icons are in menu-icons.js.
//   node source/menu-art.js   writes marks/res/gui/maps/mods/lockdown_marks/*.png
const fs = require('fs'), path = require('path'), Q = require('./raster2');
const out = path.join(__dirname, '..', 'marks', 'res', 'gui', 'maps', 'mods', 'lockdown_marks');
let seed = 7; const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; };
const save = (name, svg, vb, w, h, over) => { const b = Q.png(Q.unpremul(Q.down(Q.px(svg, vb, w * over, h * over), w * over, h * over, over)), w, h); fs.writeFileSync(path.join(out, name), b); console.log(name, w, h, b.length); };

/* a wide valley on a hazy afternoon: light at the left, dark woods at the right, so every colour of the panel can be judged on both */
const W = 640, H = 208, ridge = (y, amp, step, seedAt) => { seed = seedAt; let d = `M0 ${H}L0 ${y}`, x = 0, py = y; while (x < W) { const nx = Math.min(W, x + rnd(step * .6, step * 1.4)), ny = y + rnd(-amp, amp); d += `C${x + (nx - x) * .4} ${py} ${nx - (nx - x) * .4} ${ny} ${nx} ${ny}`; x = nx; py = ny; } return d + `L${W} ${H}Z`; };
const poplar = (x, y, h, c) => `<path d="M${x} ${y}C${x - h * .2} ${y - h * .2} ${x - h * .15} ${y - h * .75} ${x} ${y - h}C${x + h * .15} ${y - h * .75} ${x + h * .2} ${y - h * .2} ${x} ${y}Z" fill="${c}"/>`;
const bush = (x, y, r, c) => `<path d="M${x - r * 1.5} ${y}a${r * .8} ${r * .8} 0 0 1 ${r * .6} ${-r * .9}a${r} ${r} 0 0 1 ${r * 1.7} ${-r * .1}a${r * .8} ${r * .8} 0 0 1 ${r * .8} ${r}Z" fill="${c}"/>`;
const house = (x, y, w, h, wall, roof, dark) => `<path d="M${x} ${y}V${y - h}H${x + w}V${y}Z" fill="${wall}"/><path d="M${x + w * .62} ${y}V${y - h}H${x + w}V${y}Z" fill="${dark}"/><path d="M${x - 2} ${y - h}L${x + w * .3} ${y - h - w * .42}L${x + w * .86} ${y - h - w * .42}L${x + w + 2} ${y - h}Z" fill="${roof}"/><path d="M${x + w * .16} ${y - h * .62}h${w * .13}v${h * .3}h${-w * .13}ZM${x + w * .4} ${y - h * .62}h${w * .13}v${h * .3}h${-w * .13}Z" fill="#4b4f4d"/>`;
let s = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fa0b8"/><stop offset=".55" stop-color="#c9d3cf"/><stop offset=".75" stop-color="#ecdcb4"/></linearGradient><radialGradient id="sun" cx=".17" cy=".5" r=".55"><stop offset="0" stop-color="#fff3cf" stop-opacity=".95"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient><linearGradient id="field" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a7a562"/><stop offset=".6" stop-color="#7c8a4c"/><stop offset="1" stop-color="#4c5f3c"/></linearGradient><linearGradient id="dusk" x1="0" y1="0" x2="1" y2="0"><stop offset=".45" stop-color="#16222a" stop-opacity="0"/><stop offset="1" stop-color="#16222a" stop-opacity=".62"/></linearGradient></defs>
<path d="M0 0H${W}V${H}H0Z" fill="url(#sky)"/><path d="M0 0H${W}V${H}H0Z" fill="url(#sun)"/>`;
s += [[70, 34, 60], [250, 22, 84], [430, 46, 70], [560, 24, 56]].map(([x, y, w]) => `<path d="M${x} ${y}q${w * .12} ${-w * .16} ${w * .34} ${-w * .1}q${w * .2} ${-w * .16} ${w * .4} 0q${w * .26} ${-w * .02} ${w * .3} ${w * .1}Z" fill="#f3f1e6" opacity=".7"/>`).join('');
s += `<path d="${ridge(98, 12, 90, 11)}" fill="#8fa5a8"/><path d="${ridge(112, 8, 70, 23)}" fill="#76907f"/>`;
seed = 5; for (let x = 372; x < W; x += rnd(7, 13)) s += poplar(x, 128 + rnd(-3, 4), rnd(18, 34), x % 2 > 1 ? '#4a6650' : '#567459');
s += `<path d="${ridge(126, 4, 120, 31)}" fill="url(#field)"/>`;
s += house(150, 134, 34, 14, '#e2d3b4', '#a65c43', '#b9a98a') + house(196, 137, 26, 12, '#d8cbb0', '#8d4f3c', '#ab9d82') + `<path d="M232 137V104H246V137Z" fill="#dccdae"/><path d="M240 137V104H246V137Z" fill="#b5a686"/><path d="M230 104L239 84L248 104Z" fill="#7c4a3b"/>` + house(250, 139, 38, 15, '#e6d8ba', '#9b563f', '#bdad8d') + house(306, 141, 24, 11, '#d3c6aa', '#87503f', '#a6997e');
s += `<path d="M262 142C300 150 330 158 300 172C268 186 250 196 246 ${H}H330C334 192 372 184 384 168C392 154 330 146 286 140Z" fill="#cbb98b"/><path d="M300 ${H}C306 194 340 182 356 168C364 158 330 150 300 144" fill="none" stroke="#a99768" stroke-width="3" opacity=".7"/>`;
seed = 9; for (let i = 0; i < 15; i++) s += bush(rnd(8, 150), rnd(146, 170), rnd(5, 9), i % 2 ? '#7d8844' : '#6d7a3d');
for (let i = 0; i < 26; i++) s += bush(rnd(400, 640), rnd(146, 176), rnd(7, 14), i % 2 ? '#3f5538' : '#354a33');
seed = 21; for (let x = 470; x < W + 10; x += rnd(16, 26)) s += poplar(x, 186 + rnd(-8, 6), rnd(58, 92), x % 2 > 1 ? '#2c4032' : '#34493a');
s += `<path d="${ridge(192, 5, 60, 41)}" fill="#59643a"/>`; seed = 3; for (let i = 0; i < 90; i++) { const x = rnd(0, W), y = rnd(190, 206), h = rnd(5, 12); s += `<path d="M${x} ${y}l${rnd(-3, 3)} ${-h}" stroke="${i % 3 ? '#74803f' : '#454f30'}" stroke-width="1.4" stroke-linecap="round"/>`; }
s += `<path d="M0 0H${W}V${H}H0Z" fill="url(#dusk)"/>`;

/* the same valley from a little further back, with more sky and more meadow: the preview's own picture. 760 x 560 */
function valley() {
  const VW = 760, VH = 560, hill = (y, amp, step, at, base = VH) => { seed = at; let d = `M0 ${base}L0 ${y}`, x = 0, py = y; while (x < VW) { const nx = Math.min(VW, x + rnd(step * .6, step * 1.4)), ny = y + rnd(-amp, amp); d += `C${x + (nx - x) * .4} ${py} ${nx - (nx - x) * .4} ${ny} ${nx} ${ny}`; x = nx; py = ny; } return d + `L${VW} ${base}Z`; };
  const cloud = (x, y, w, o) => `<path d="M${x} ${y}q${w * .12} ${-w * .16} ${w * .34} ${-w * .1}q${w * .2} ${-w * .16} ${w * .4} 0q${w * .26} ${-w * .02} ${w * .3} ${w * .1}Z" fill="#f6f3e8" opacity="${o}"/>`;
  let v = `<defs><linearGradient id="vsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f86a6"/><stop offset=".3" stop-color="#9db7c3"/><stop offset=".5" stop-color="#d7dccf"/><stop offset=".6" stop-color="#f0ddb2"/></linearGradient><radialGradient id="vsun" cx=".22" cy=".5" r=".5"><stop offset="0" stop-color="#fff3cf" stop-opacity=".95"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient><linearGradient id="vfield" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stop-color="#aaa863"/><stop offset=".55" stop-color="#7f8d4e"/><stop offset="1" stop-color="#465a39"/></linearGradient><linearGradient id="vnear" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7f8b46"/><stop offset=".6" stop-color="#5f7040"/><stop offset="1" stop-color="#374a30"/></linearGradient><linearGradient id="vdusk" x1="0" y1="0" x2="1" y2="0"><stop offset=".5" stop-color="#16222a" stop-opacity="0"/><stop offset="1" stop-color="#16222a" stop-opacity=".5"/></linearGradient></defs><path d="M0 0H${VW}V${VH}H0Z" fill="url(#vsky)"/><path d="M0 0H${VW}V${VH}H0Z" fill="url(#vsun)"/>`;
  v += cloud(96, 92, 120, .75) + cloud(330, 52, 96, .6) + cloud(520, 120, 140, .7) + cloud(250, 168, 74, .5) + cloud(640, 58, 84, .5) + cloud(30, 196, 66, .5);
  v += `<path d="${hill(300, 20, 120, 11)}" fill="#93a9ad"/><path d="${hill(322, 12, 90, 23)}" fill="#7b9586"/>`;
  seed = 5; for (let x = 440; x < VW; x += rnd(8, 15)) v += poplar(x, 346 + rnd(-3, 4), rnd(22, 42), x % 2 > 1 ? '#4a6650' : '#567459');
  v += `<path d="${hill(344, 5, 150, 31)}" fill="url(#vfield)"/>`;
  v += G2(house(0, 0, 40, 17, '#e2d3b4', '#a65c43', '#b9a98a'), 176, 357) + G2(house(0, 0, 32, 15, '#d8cbb0', '#8d4f3c', '#ab9d82'), 232, 361) + `<path d="M276 361V320H293V361Z" fill="#dccdae"/><path d="M286 361V320H293V361Z" fill="#b5a686"/><path d="M273.500 320L284.500 295L295.500 320Z" fill="#7c4a3b"/>` + G2(house(0, 0, 46, 18, '#e6d8ba', '#9b563f', '#bdad8d'), 299, 364) + G2(house(0, 0, 30, 14, '#d3c6aa', '#87503f', '#a6997e'), 364, 367);
  // the road comes down from the village to where we stand
  v += `<path d="M312 368C360 380 402 390 372 408C330 430 262 452 252 490C246 520 258 540 262 ${VH}H430C424 520 408 498 428 470C452 440 494 420 478 398C462 380 392 372 344 366Z" fill="#cdbb8d"/><path d="M318 ${VH}C300 506 330 470 388 438C440 410 446 396 396 382" fill="none" stroke="#a99768" stroke-width="4" opacity=".65"/><path d="M378 ${VH}C360 510 372 476 420 440" fill="none" stroke="#a99768" stroke-width="4" opacity=".5"/>`;
  seed = 9; for (let i = 0; i < 22; i++) v += bush(rnd(6, 230), rnd(376, 440), rnd(6, 12), i % 2 ? '#808b46' : '#6f7c3f');
  for (let i = 0; i < 34; i++) v += bush(rnd(500, 760), rnd(376, 450), rnd(8, 18), i % 2 ? '#40573a' : '#364c34');
  seed = 21; for (let x = 560; x < VW + 14; x += rnd(20, 32)) v += poplar(x, 462 + rnd(-10, 8), rnd(92, 146), x % 2 > 1 ? '#2c4032' : '#34493a');
  // the meadow at our feet, left and right of the road, with a fence
  v += `<path d="M0 470C90 456 190 470 244 500C250 526 256 545 260 ${VH}H0Z" fill="url(#vnear)"/><path d="M${VW} 456C640 452 500 462 424 494C416 520 426 540 432 ${VH}H${VW}Z" fill="url(#vnear)"/>`;
  const post = (x, y, h) => `<path d="M${x} ${y}V${y - h}" stroke="#5a4a34" stroke-width="5" stroke-linecap="round"/><path d="M${x - 1.300} ${y}V${y - h}" stroke="#8a7350" stroke-width="1.800" stroke-linecap="round"/>`;
  v += '<path d="M10 474L62 468L116 470L170 480L216 496M10 488L62 482L116 484L170 493L216 508" fill="none" stroke="#6b583c" stroke-width="3.200" stroke-linecap="round"/>' + [[10, 500, 36], [62, 494, 36], [116, 496, 36], [170, 504, 34], [216, 517, 31]].map((q) => post(...q)).join('');
  seed = 3; for (let i = 0; i < 210; i++) { const left = i % 2, x = left ? rnd(0, 248) : rnd(436, VW), y = rnd(500, 556), h = rnd(8, 20); v += `<path d="M${x} ${y}l${rnd(-5, 5)} ${-h}" stroke="${i % 3 ? '#87944a' : '#4c5734'}" stroke-width="2" stroke-linecap="round"/>`; }
  for (let i = 0; i < 16; i++) { const x = i % 2 ? rnd(10, 236) : rnd(446, 600), y = rnd(508, 546); v += `<circle cx="${x}" cy="${y}" r="2.600" fill="${i % 3 ? '#e9e2c6' : '#e5b44b'}"/>`; }
  return v + `<path d="M0 0H${VW}V${VH}H0Z" fill="url(#vdusk)"/>`;
}
const G2 = (inner, x, y) => `<g transform="translate(${x} ${y})">${inner}</g>`;

if (require.main === module) { fs.mkdirSync(out, { recursive: true }); save('stage.png', s, [0, 0, W, H], W * 2, H * 2, 2); save('stage_tall.png', valley(), [0, 0, 760, 560], 1520, 1120, 2); }
module.exports = { stage: s };
