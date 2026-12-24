// The mascot: a chibi B-C 25 t in a red tie. Everything is parametric so each emote is a pose.
const C = {
  ink: '#121a26', body: '#54b9b4', hi: '#a9f0e0', sh: '#30838f', deep: '#1f5060',
  steel: '#66768a', steelHi: '#98a9ba', steelDk: '#333f4e', bore: '#0c121b',
  red: '#ea2a33', redDk: '#a8131f', gold: '#ffc938', goldDk: '#d98a12', orange: '#ff8420', yellow: '#ffdc4a',
  white: '#ffffff', eyeSh: '#cfe3ea', glove: '#ffffff', gloveSh: '#c3d3de', mouth: '#5c0f22', tongue: '#ff6f78', tear: '#5cc8ff', tearHi: '#c4eeff',
};
let uid = 0;
const id = () => 'c' + (uid++);
const f = (n) => Math.round(n * 100) / 100;

function rp(pts, r) { // polygon with rounded corners
  const n = pts.length; let d = '';
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], R = Array.isArray(r) ? r[i] : r;
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const ra = Math.min(R, la / 2), rb = Math.min(R, lb / 2);
    const s = [p[0] + (a[0] - p[0]) / la * ra, p[1] + (a[1] - p[1]) / la * ra], e = [p[0] + (b[0] - p[0]) / lb * rb, p[1] + (b[1] - p[1]) / lb * rb];
    d += `${i ? 'L' : 'M'}${f(s[0])} ${f(s[1])}Q${f(p[0])} ${f(p[1])} ${f(e[0])} ${f(e[1])}`;
  }
  return d + 'Z';
}
const ell = (x, y, rx, ry) => `M${f(x - rx)} ${f(y)}A${rx} ${ry} 0 1 1 ${f(x + rx)} ${f(y)}A${rx} ${ry} 0 1 1 ${f(x - rx)} ${f(y)}Z`;
const P = (d, fill, ink = 0, extra = '') => `<path d="${d}" fill="${fill}"${ink ? ` stroke="${C.ink}" stroke-width="${ink}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${extra}/>`;
const L = (d, col, w, extra = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const G = (inner, t) => `<g transform="${t}">${inner}</g>`;
const at = (inner, { x = 0, y = 0, s = 1, sx, sy, r = 0, px = 256, py = 256 }) => G(inner, `translate(${f(x + px)} ${f(y + py)}) rotate(${f(r)}) scale(${f((sx ?? s) * 1000) / 1000} ${f((sy ?? s) * 1000) / 1000}) translate(${-px} ${-py})`);

// two-tone volume: rim highlight top-left, crisp shadow bottom-right
function vol(d, { base = C.body, hi = C.hi, sh = C.sh, S = [22, 20], H = [11, 11], ink = 12, inside = '' } = {}) {
  const c = id();
  return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${P(d, sh)}<g transform="translate(${-S[0]} ${-S[1]})"><g clip-path="url(#${c})">${P(d, hi)}${P(d, base, 0, `transform="translate(${S[0] + H[0]} ${S[1] + H[1]})"`)}</g></g>${inside}</g>${ink ? P(d, 'none', ink) : ''}`;
}

function tie({ x = 256, y = 392, ang = 0, bend = 0, wave = 0, phase = 0, len = 104, w = 41 } = {}) {
  const n = 18, c = [[x, y + 22]]; let p = [x + Math.sin(ang * .5) * 14, y + 16]; c[0] = p;
  const th = [];
  for (let i = 0; i <= n; i++) { const t = i / n; th.push(ang + bend * t + wave * t * Math.sin(t * 5 + phase)); if (i) { const a = th[i]; p = [p[0] + Math.sin(a) * len / n, p[1] + Math.cos(a) * len / n]; c.push(p); } }
  const wd = (t) => (t < .78 ? 14 + (w - 14) * (t / .78) : w * (1 - t) / .22);
  const l = [], r = [];
  c.forEach((q, i) => { const a = th[i], W = wd(i / n); l.push([q[0] - Math.cos(a) * W, q[1] + Math.sin(a) * W]); r.push([q[0] + Math.cos(a) * W, q[1] - Math.sin(a) * W]); });
  const pts = (a) => a.map((q) => f(q[0]) + ' ' + f(q[1])).join('L');
  const d = 'M' + pts(l) + 'L' + pts(r.slice().reverse()) + 'Z';
  const dark = 'M' + pts(c) + 'L' + pts(r.slice().reverse()) + 'Z';
  const k = 7, bar = `M${f(l[k][0])} ${f(l[k][1])}L${f(r[k][0])} ${f(r[k][1])}`;
  const collar = P(rp([[x - 2, y - 8], [x - 58, y - 18], [x - 34, y + 26]], 5), C.white, 9) + P(rp([[x + 2, y - 8], [x + 58, y - 18], [x + 34, y + 26]], 5), C.eyeSh, 9);
  const knot = rp([[x - 25, y - 14], [x + 25, y - 14], [x + 16, y + 22], [x - 16, y + 22]], 7);
  return P(d, C.red, 11) + P(dark, C.redDk) + L(bar, C.gold, 9) + P(d, 'none', 11) + collar + P(knot, C.red, 10) + P(rp([[x + 6, y - 12], [x + 24, y - 12], [x + 15, y + 20], [x + 4, y + 20]], 4), C.redDk);
}

function gun({ x = 256, y = 214, dx = 0, dy = 36, r0 = 34, r1 = 40, brake = 47, rings = 0, bore = 25 } = {}) {
  const M = [x + dx, y + dy], len = Math.hypot(dx, dy) || 1, u = [dx / len, dy / len], nrm = [-u[1], u[0]];
  const pt = (t, side, R) => [x + dx * t + nrm[0] * side * R, y + dy * t + nrm[1] * side * R];
  const R = (t) => r0 + (r1 - r0) * t;
  const barrel = `M${pt(0, 1, r0).map(f)}L${pt(1, 1, r1).map(f)}L${pt(1, -1, r1).map(f)}L${pt(0, -1, r0).map(f)}Z`;
  let o = vol(ell(x, y, 58, 48), { S: [12, 12], H: [7, 7], ink: 11 });
  if (len > 50) {
    const a0 = pt(.12, 1, R(.12)), a1 = pt(1, 1, r1), b0 = pt(.12, -1, R(.12)), b1 = pt(1, -1, r1);
    const lit = nrm[1] < 0 ? 1 : -1, m0 = pt(.12, -lit * .25, R(.12)), m1 = pt(1, -lit * .25, r1), e0 = lit > 0 ? b0 : a0, e1 = lit > 0 ? b1 : a1, h0 = pt(.12, lit * .62, R(.12)), h1 = pt(1, lit * .62, r1);
    o += P(`M${a0.map(f)}L${a1.map(f)}L${b1.map(f)}L${b0.map(f)}Z`, C.body) + P(`M${m0.map(f)}L${m1.map(f)}L${e1.map(f)}L${e0.map(f)}Z`, C.sh) + L(`M${h0.map(f)}L${h1.map(f)}`, C.hi, 8) + L(`M${a0.map(f)}L${a1.map(f)}M${b0.map(f)}L${b1.map(f)}`, C.ink, 11);
    for (let i = 0; i < rings; i++) {
      const t = .34 + i * .14, a = pt(t, 1, R(t)), b = pt(t, -1, R(t));
      const cv = [x + dx * t + u[0] * 9, y + dy * t + u[1] * 9];
      o += L(`M${a.map(f)}Q${cv.map(f)} ${b.map(f)}`, C.ink, 21) + L(`M${a.map(f)}Q${cv.map(f)} ${b.map(f)}`, C.white, 12);
    }
  }
  // muzzle brake: collar behind, face in front
  const back = [M[0] - u[0] * 17, M[1] - u[1] * 17];
  o += P(ell(back[0], back[1], brake - 3, brake - 3), C.steelDk, 11);
  o += vol(ell(M[0], M[1], brake, brake), { base: C.steel, hi: C.steelHi, sh: C.steelDk, S: [9, 9], H: [8, 8], ink: 11 });
  o += P(ell(M[0], M[1], bore, bore), C.bore) + L(`M${f(M[0] - bore * .55)} ${f(M[1] + bore * .5)}A${bore * .75} ${bore * .75} 0 0 0 ${f(M[0] + bore * .6)} ${f(M[1] + bore * .42)}`, C.steel, 5);
  return o;
}

function eye(cx, cy, o = {}) {
  const { rx = 60, ry = 64, px = 0, py = 0, pr = 31, top = 0, ta = 0, bot = 0, kind = 'open', lid = C.sh } = o, c = id();
  if (kind === 'smile') return L(`M${cx - 50} ${cy + 20}Q${cx} ${cy - 62} ${cx + 50} ${cy + 20}`, C.ink, 22);
  if (kind === 'shut') return L(`M${cx - 50} ${cy - 4}Q${cx} ${cy + 46} ${cx + 50} ${cy - 4}`, C.ink, 22);
  if (kind === 'squeeze') { const s = cx < 256 ? 1 : -1; return L(`M${cx - 42 * s} ${cy - 36}L${cx + 40 * s} ${cy}L${cx - 42 * s} ${cy + 36}`, C.ink, 22); }
  if (kind === 'x') return L(`M${cx - 36} ${cy - 36}L${cx + 36} ${cy + 36}M${cx + 36} ${cy - 36}L${cx - 36} ${cy + 36}`, C.ink, 24);
  if (kind === 'swirl') { let d = ''; for (let i = 0; i <= 44; i++) { const a = i * .36 + (o.phase || 0), r = 4 + i * 1.02; d += (i ? 'L' : 'M') + f(cx + Math.cos(a) * r) + ' ' + f(cy + Math.sin(a) * r); } return P(ell(cx, cy, rx, ry), C.white, 11) + L(d, C.ink, 11); }
  if (kind === 'heart') return at(heart(cx, cy, 74), { r: cx < 256 ? -8 : 8, px: cx, py: cy });
  const d = ell(cx, cy, rx, ry);
  let i = P(d, C.eyeSh) + P(ell(cx - 5, cy + 7, rx, ry), C.white);
  if (kind === 'star') i += '';
  i += P(ell(cx + px, cy + py, pr, pr * 1.06), C.ink);
  if (pr > 14) i += P(ell(cx + px - pr * .34, cy + py - pr * .4, pr * .36, pr * .36), C.white) + P(ell(cx + px + pr * .38, cy + py + pr * .4, pr * .17, pr * .17), C.white);
  if (top) { const y = cy - ry + top * 2 * ry; i += G(P(`M-120 -200H120V0H-120Z`, lid) + L('M-120 0H120', C.ink, 12), `translate(${cx} ${f(y)}) rotate(${ta})`); }
  if (bot) { const y = cy + ry - bot * 2 * ry; i += P(`M${cx - 120} ${f(y + 14)}Q${cx} ${f(y - 16)} ${cx + 120} ${f(y + 14)}V400H${cx - 120}Z`, C.body) + L(`M${cx - 120} ${f(y + 14)}Q${cx} ${f(y - 16)} ${cx + 120} ${f(y + 14)}`, C.ink, 11); }
  return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${i}</g>` + P(d, 'none', 11);
}
const brow = (cx, cy, a, len = 88, w = 21, col = C.ink) => G(L(`M${-len / 2} 0Q0 -10 ${len / 2} 0`, col, w), `translate(${cx} ${cy}) rotate(${a})`);
function heart(cx, cy, s, fill = C.red, hi = '#ff7a80', ink = 11) {
  const k = s / 50, q = (x, y) => `${f(cx + x * k)} ${f(cy + y * k)}`;
  const d = `M${q(0, 44)}C${q(-20, 28)} ${q(-46, 10)} ${q(-46, -14)}C${q(-46, -34)} ${q(-30, -42)} ${q(-20, -42)}C${q(-9, -42)} ${q(-2, -34)} ${q(0, -26)}C${q(2, -34)} ${q(9, -42)} ${q(20, -42)}C${q(30, -42)} ${q(46, -34)} ${q(46, -14)}C${q(46, 10)} ${q(20, 28)} ${q(0, 44)}Z`;
  return vol(d, { base: fill, hi, sh: C.redDk, S: [6 * k, 5 * k], H: [0, 0], ink }) + P(ell(cx - 22 * k, cy - 22 * k, 9 * k, 7 * k), '#ffc2c4', 0, `transform="rotate(-35 ${cx - 22 * k} ${cy - 22 * k})"`);
}

const MY = 340;
const mouths = {
  none: () => '',
  smile: () => L(`M196 ${MY - 12}Q256 ${MY + 44} 316 ${MY - 12}`, C.ink, 17),
  smirk: () => L(`M204 ${MY + 8}Q270 ${MY + 40} 322 ${MY - 24}`, C.ink, 18) + L(`M306 ${MY - 32}Q326 ${MY - 34} 336 ${MY - 16}`, C.ink, 13),
  flat: () => L(`M206 ${MY + 8}H306`, C.ink, 17),
  slant: () => L(`M206 ${MY + 16}Q256 ${MY - 2} 306 ${MY + 4}`, C.ink, 17),
  frown: () => L(`M200 ${MY + 28}Q256 ${MY - 24} 312 ${MY + 28}`, C.ink, 17),
  wobble: () => L(`M184 ${MY + 12}Q202 ${MY - 18} 220 ${MY + 8}T256 ${MY + 8}T292 ${MY + 8}T328 ${MY + 8}`, C.ink, 16),
  grin: () => { // wide toothy grin
    const d = `M168 ${MY - 34}Q256 ${MY - 12} 344 ${MY - 34}Q346 ${MY + 40} 256 ${MY + 42}Q166 ${MY + 40} 168 ${MY - 34}Z`, c = id();
    return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${P(d, C.white)}${P(`M150 ${MY + 14}Q256 ${MY + 34} 362 ${MY + 14}V460H150Z`, C.eyeSh)}${L(`M160 ${MY + 2}Q256 ${MY + 20} 352 ${MY + 2}M214 ${MY - 40}V${MY + 50}M256 ${MY - 40}V${MY + 50}M298 ${MY - 40}V${MY + 50}`, C.ink, 8)}</g>` + P(d, 'none', 14);
  },
  open: (o = {}) => { // big happy open mouth
    const h = o.h ?? 1, d = `M172 ${MY - 34}Q256 ${MY - 18} 340 ${MY - 34}Q340 ${MY + 46 * h} 256 ${MY + 48 * h}Q172 ${MY + 46 * h} 172 ${MY - 34}Z`, c = id();
    return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${P(d, C.mouth)}${P(ell(256, MY + 44 * h, 48, 30), C.tongue)}${P(`M160 ${MY - 50}H352V${MY - 10}Q256 ${MY + 6} 160 ${MY - 10}Z`, C.white, 8)}</g>` + P(d, 'none', 14);
  },
  wail: () => {
    const d = `M256 ${MY - 38}Q336 ${MY - 38} 344 ${MY + 40}Q300 ${MY + 24} 256 ${MY + 26}Q212 ${MY + 24} 168 ${MY + 40}Q176 ${MY - 38} 256 ${MY - 38}Z`, c = id();
    return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${P(d, C.mouth)}${P(ell(256, MY + 40, 58, 34), C.tongue)}${P(`M190 ${MY - 60}H322V${MY - 20}Q256 ${MY - 30} 190 ${MY - 20}Z`, C.white, 7)}</g>` + P(d, 'none', 14);
  },
  o: (o = {}) => P(ell(256, MY + 4, o.rx ?? 34, o.ry ?? 38), C.mouth, 14) + P(ell(256, MY + 24, 18, 12), C.tongue),
  grit: () => {
    const d = rp([[176, MY - 26], [336, MY - 26], [344, MY + 34], [168, MY + 34]], 22);
    return P(d, C.white, 14) + L(`M172 ${MY + 4}H340M208 ${MY - 24}V${MY + 32}M240 ${MY - 24}V${MY + 32}M272 ${MY - 24}V${MY + 32}M304 ${MY - 24}V${MY + 32}`, C.ink, 7);
  },
  tongue: () => L(`M196 ${MY - 8}Q256 ${MY + 36} 316 ${MY - 12}`, C.ink, 17) + P(`M270 ${MY + 14}Q276 ${MY + 52} 298 ${MY + 46}Q320 ${MY + 38} 306 ${MY - 2}Z`, C.tongue, 11),
};

function track(side, scroll = 0) {
  const X = (x) => (side < 0 ? x : 512 - x), d = rp([[24, 286], [128, 280], [134, 442], [116, 474], [34, 474], [16, 440]].map(([x, y]) => [X(x), y]), 20), c = id();
  let bars = ''; for (let i = -1; i < 6; i++) { const y = 296 + i * 40 + (scroll % 40); bars += P(rp([[X(8), y], [X(140), y - 3], [X(140), y + 20], [X(8), y + 23]], 5), C.steel) + P(rp([[X(8), y], [X(140), y - 3], [X(140), y + 4], [X(8), y + 7]], 3), C.steelHi); }
  return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${P(d, C.steelDk)}${bars}${side > 0 ? P(`M${X(24)} 260H${X(0)}V480H${X(24)}Z`, C.ink, 0, 'opacity=".35"') : P('M118 260H140V480H118Z', C.ink, 0, 'opacity=".35"')}</g>` + P(d, 'none', 12);
}
const hullD = rp([[106, 258], [406, 258], [432, 312], [392, 440], [120, 440], [80, 312]], 24);
const fender = (side) => { const X = (x) => (side < 0 ? x : 512 - x); return vol(rp([[14, 262], [132, 248], [138, 292], [12, 306]].map(([x, y]) => [X(x), y]), 14), { S: [7, 9], H: [6, 7], ink: 11 }); };
const turretD = rp([[154, 62], [358, 62], [436, 122], [470, 206], [424, 276], [88, 276], [42, 206], [76, 122]], 38);

function tank(o = {}) {
  const e = o.eye || {}, eL = { ...e, ...(o.eyeL || {}) }, eR = { ...e, ...(o.eyeR || {}) }, ey = o.eyeY ?? 160;
  const cup = vol(rp([[296, 34], [378, 34], [390, 80], [284, 80]], 14), { S: [9, 6], H: [7, 7], ink: 11 });
  const eyes = o.eyes ?? (eye(156, ey, { ...eL, ta: eL.ta ?? 0 }) + eye(356, ey, { ...eR, ta: -(eR.ta ?? 0) }));
  const brows = o.brow ? brow(156, o.brow.y ?? 82, o.brow.a ?? 0, o.brow.len) + brow(356, o.brow.yR ?? o.brow.y ?? 82, -(o.brow.aR ?? o.brow.a ?? 0), o.brow.len) : '';
  const turret = (o.turretBack || '') + (o.noCup ? '' : cup) + vol(o.turretD || turretD, { S: [28, 26], H: [13, 13], ink: 12, inside: o.turretInside || '' }) + (o.turretMid || '') + eyes + brows + (o.noGun ? '' : gun(o.gun)) + (o.turretFront || '');
  const m = typeof o.mouth === 'string' || !o.mouth ? mouths[o.mouth || 'smile']() : mouths[o.mouth.k](o.mouth);
  const hull = track(-1, o.scroll) + track(1, o.scroll) + fender(-1) + fender(1) + vol(hullD, { S: [16, 14], H: [9, 9], ink: 12, inside: o.hullInside || '' }) + P(ell(256, 268, 158, 20), C.deep);
  return (o.back || '') + G(hull + (o.hullMid || '') + m + (o.noTie ? '' : tie(o.tie)), o.hullT || '') + (o.between || '') + (o.noTurret ? '' : G(turret, o.turretT || '')) + (o.front || '');
}

// cartoon gloves: 3 fingers + thumb. Local space: palm at 0,0, fingers up.
function hand(kind, { x, y, r = 0, s = 1, flip = 1, cuff = true } = {}) {
  const F = (a, b, w) => L(`M${a}L${b}`, C.ink, w + 17) , W = (a, b, w, col = C.glove) => L(`M${a}L${b}`, col, w);
  const fingers = {
    open: [['-30 -8', '-42 -62', 30], ['0 -14', '0 -78', 32], ['30 -8', '42 -60', 30]],
    flat: [['-26 -8', '-28 -66', 31], ['0 -14', '0 -80', 31], ['26 -8', '28 -66', 31]],
    point: [['-22 -10', '-24 -92', 32]],
    fist: [], grip: [],
  }[kind];
  const thumb = { open: ['-26 16', '-72 -10', 28], flat: ['-22 18', '-60 -2', 26], point: ['20 6', '-10 12', 26], fist: null, grip: null }[kind];
  const palm = kind === 'fist' || kind === 'grip' || kind === 'point' ? rp([[-42, -34], [42, -34], [46, 30], [-46, 30]], 24) : rp([[-44, -22], [44, -22], [40, 42], [-40, 42]], 26);
  let g = '';
  if (cuff) g += P(rp([[-34, 30], [34, 30], [38, 62], [-38, 62]], 9), '#2b3856', 11) + L('M-24 47H26', C.gold, 8);
  if (thumb && kind !== 'point') g += F(...thumb);
  fingers.forEach((q) => (g += F(...q)));
  g += P(palm, C.glove, 17);
  if (thumb && kind !== 'point') g += W(...thumb);
  fingers.forEach((q, i) => { g += (kind === 'flat' && i ? L(`M${q[0]}L${q[1]}`, C.ink, q[2] + 9) : '') + W(...q); });
  g += P(palm, C.glove) + (() => { const c = id(); return `<clipPath id="${c}"><path d="${palm}"/></clipPath><g clip-path="url(#${c})">${P('M60 -60V60H-60Q20 30 30 -60Z', C.gloveSh)}</g>`; })();
  if (kind === 'fist' || kind === 'grip') g += L('M-16 -32V-6M12 -32V-6', C.ink, 8) + L('M-44 2Q-10 16 24 4', C.ink, 8);
  if (kind === 'point') g += L('M6 -30V-4M26 -26V-2', C.ink, 8) + L('M-38 8Q-6 20 20 6', C.ink, 8);
  if (kind === 'open' || kind === 'flat') g += L('M-14 14Q4 24 20 12', C.gloveSh, 7);
  return G(g, `translate(${x} ${y}) rotate(${r}) scale(${s * flip} ${s})`);
}

// chunky hand-built lettering (stroked skeletons)
const glyph = {
  H: 'M16 8V116M80 8V116M16 62H80',
  I: 'M48 8V116',
  5: 'M74 10H24L18 58Q34 48 52 50Q80 54 80 82Q80 114 48 116Q26 117 12 102',
  K: 'M18 8V116M78 10L24 66M42 50L82 116',
  G: 'M80 30Q68 8 46 8Q14 10 12 62Q14 114 48 116Q82 114 82 68H54',
};
function word(t, { x, y, s = 1, fill = C.gold, hi = '#fff0a0', sh = C.orange, gap = 100, r = 0, w = 27 }) {
  const run = (col, W, dx = 0, dy = 0) => [...t].map((ch, i) => G(L(glyph[ch], col, W), `translate(${i * gap + dx} ${dy})`)).join('');
  return G(run(C.ink, w + 26, 0, 6) + run(C.ink, w + 24) + run(sh, w, 0, 5) + run(fill, w, 0, -2) + run(hi, 7, -5, -8), `translate(${x} ${y}) rotate(${r}) scale(${s})`);
}

const burst = (cx, cy, n, R, r, rot = 0, jag = 0) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = (i % 2 ? r : R * (1 - (jag && (i / 2) % 2 ? jag : 0))); p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); } return p; };
function puff(cs, base = '#f1e3c8', sh = '#cdb58c', ink = 11) { // cloud of circles
  return cs.map(([x, y, r]) => P(ell(x, y, r, r), C.ink, ink * 2)).join('') + cs.map(([x, y, r]) => P(ell(x, y, r, r), sh)).join('') + cs.map(([x, y, r]) => P(ell(x - r * .14, y - r * .16, r * .86, r * .84), base)).join('');
}
function shell(cx, cy, r, s = 1) { // brass round, nose up
  const c = vol(rp([[-26, -10], [26, -10], [26, 74], [-26, 74]], 5), { base: C.gold, hi: '#fff0a0', sh: C.goldDk, S: [14, 0], H: [8, 0], ink: 10 }) + P('M-26 -10Q-26 -58 0 -78Q26 -58 26 -10Z', C.steel, 10) + P('M8 -66Q24 -48 24 -14H8Z', C.steelDk) + P(rp([[-32, 68], [32, 68], [32, 86], [-32, 86]], 5), C.goldDk, 10);
  return G(c, `translate(${cx} ${cy}) rotate(${r}) scale(${s})`);
}
const drop = (x, y, s = 1, r = 0) => G(P('M0 -34Q24 -2 24 14A24 24 0 1 1 -24 14Q-24 -2 0 -34Z', C.tear, 10) + P(ell(-8, 14, 6, 9), C.tearHi), `translate(${x} ${y}) rotate(${r}) scale(${s})`);

module.exports = { hullD, C, id, f, rp, ell, P, L, G, at, vol, tie, gun, eye, brow, heart, mouths, tank, turretD, hand, word, burst, puff, shell, drop, MY, track, fender };
