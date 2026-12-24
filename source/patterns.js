// The patterns of the marks: what each nation's tanks have on their guns in World of Tanks, drawn for the panel's small barrel. And the paint of these tanks, for the panel's gun.
// What they look like in the game: worldoftanks.asia/en/news/general-news/in-development-marks-of-excellence for the first seven nations, and players' pictures for the others.
// A shape is a path around 0, 0, in the panel's units; the barrel is 15 high. small: the same for the little marks on the small gun, which are only 11 high.
const { rp } = require('./mascot'), round = (n) => +n.toFixed(2);
const box = (x, y, w, h, r) => rp([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
const turn = (points, angle, k = 1, dx = 0, dy = 0) => { const a = angle * Math.PI / 180, c = Math.cos(a) * k, s = Math.sin(a) * k; return points.map(([x, y]) => [round(x * c - y * s + dx), round(x * s + y * c + dy)]); };
const bars = (count, wide, gap, high, r) => Array.from({ length: count }, (_, i) => box(round((i - (count - 1) / 2) * (wide + gap) - wide / 2), -high / 2, wide, high, r)).join('');
const star = (R, inner, r) => rp(Array.from({ length: 10 }, (_, i) => { const a = (i * 36 - 90) * Math.PI / 180, d = i % 2 ? R * inner : R; return [round(Math.cos(a) * d), round(Math.sin(a) * d + R * .095)]; }), r);
// a hatchet: its handle goes down to the left, and its blade looks down to the right
const axe = (k, r) => rp(turn([[-1.7, 12], [-1.7, -5.2], [-4.6, -5.2], [-4.6, -11.6], [1.7, -11.6], [8.2, -14], [9.4, -8.4], [8.2, -2.8], [1.7, -5.2], [1.7, 12]], 45, k, -1.4 * k, 1.4 * k), r);
// two maces, crossed: thin where the hand is, thick at the head
const mace = [[-1.5, 11.2], [-1.2, 8.6], [-1.3, 1], [-2.9, -5], [-2.9, -8.6], [-1.3, -11.2], [1.3, -11.2], [2.9, -8.6], [2.9, -5], [1.3, 1], [1.2, 8.6], [1.5, 11.2]];
const maces = (k, r, angle = 43) => [-angle, angle].map((a) => rp(turn(mace, a, k), r)).join('');
// where one lies over the other
const crossing = (k, angle = 43) => [-1, 1].map((side) => 'M' + turn([[2.35, -3], [1.3, 1], [1.25, 3.6]].map(([x, y]) => [x * side, y]), angle, k).map((p) => p.join(' ')).join('L')).join('');
// a tank from the side: tracks, hull, turret and gun
const tank = (k, r) => rp([[-11.4, 2], [-9.6, -.6], [-5.6, -1.2], [-4.6, -6.4], [2.4, -6.4], [3.5, -4.9], [12.4, -4.9], [12.4, -2.5], [3.9, -2.5], [4.2, -1.2], [9.2, -.8], [11, 2], [8.6, 6.4], [-8.8, 6.4]].map(([x, y]) => [round(x * k), round(y * k)]), r);

// edge: a second colour between the mark and its dark outline, which stays when the player gives the mark another colour.
// lines: thin dark ones on it. middle: where the dashes of a mark still to earn go, when there's no room for them around it. colour: the one it has in the game. plain: made of stripes
const PATTERNS = {
  ussr: { shape: star(9.6, .43, .5), small: star(3.7, .45, .2), edge: '#ffffff', colour: 'red' },
  de: { shape: bars(3, 2.9, 2.1, 17, .8), small: bars(3, 1.2, .8, 9.6, .2), middle: 'M-5 -7.4V7.4M0 -7.4V7.4M5 -7.4V7.4', colour: 'white', plain: true },
  us: { shape: star(10.8, .43, .5), small: star(4.1, .45, .2), colour: 'white' },
  cn: { shape: star(9.6, .43, .5), small: star(3.7, .45, .2), edge: '#ffd321', colour: 'red' },
  fr: { shape: box(-6.2, -8.5, 12.4, 17, 2.5), small: box(-2.4, -5.2, 4.8, 10.4, 1), colour: 'white', plain: true },
  jp: { shape: axe(.82, .9), small: axe(.33, .3), colour: 'red' },
  cz: { shape: bars(2, 4.3, 2.9, 17, 1.2), small: bars(2, 1.8, 1, 9.8, .3), colour: 'white', plain: true },
  se: { shape: box(-3, -8.5, 6, 17, 1.4), small: box(-1.2, -5.2, 2.4, 10.4, .5), colour: 'yellow', plain: true },
  pl: { shape: maces(.98, .8), small: maces(.36, .2), lines: crossing(.98), colour: 'white' },
  it: { shape: tank(.98, .7), small: tank(.3, .2), lines: 'M-10.4 1.8H10.2', colour: 'white' },
};
// the nations in the order of the game's tech trees, each with the drawing it has; British and French tanks have the same bands
const NATIONS = { ussr: 'ussr', germany: 'de', usa: 'us', china: 'cn', france: 'fr', uk: 'fr', japan: 'jp', czechoslovakia: 'cz', sweden: 'se', poland: 'pl', italy: 'it' };
// The paint of their tanks, from the light on top to the shade below. Measured on ten tanks of each nation in the game's Tankopedia (worldoftanks.eu/en/tankopedia), without the
// ones that cost gold. The hue is what it was there; all of them are stronger and lighter by the same amount, or they would look grey on the dark panel.
const PAINTS = {
  ussr: { hi: '#afa480', body: '#918661', sh: '#6b603c' },
  germany: { hi: '#bbb6ae', body: '#9c978f', sh: '#767068' },
  usa: { hi: '#c9b586', body: '#aa9665', sh: '#826f3f' },
  china: { hi: '#8caf78', body: '#6d9158', sh: '#486a33' },
  france: { hi: '#84a6a0', body: '#658882', sh: '#41625d' },
  uk: { hi: '#e0cd98', body: '#c1ad76', sh: '#98854f' },
  japan: { hi: '#8f9f73', body: '#718154', sh: '#4d5b2f' },
  czechoslovakia: { hi: '#b7a180', body: '#998261', sh: '#725d3c' },
  sweden: { hi: '#9ca180', body: '#7e8361', sh: '#585d3d' },
  poland: { hi: '#af9f72', body: '#918052', sh: '#6b5a2d' },
  italy: { hi: '#eccb87', body: '#cdab64', sh: '#a4833b' },
};
module.exports = { PATTERNS, NATIONS, PAINTS };
