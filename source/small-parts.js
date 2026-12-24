// Three small pieces of the tank's face that several of the drawings share: sunglasses, blushing cheeks and the big smile.
const M = require('./mascot'), { C, L, P, ell, at, mouths } = M;
const shades = () => P('M66 118H226Q236 212 152 214Q72 212 66 118ZM286 118H446Q440 212 360 214Q276 212 286 118Z', '#1b2436', 14) + L('M226 138Q256 122 286 138', C.ink, 20) + L('M100 144L132 188M320 144L352 188', '#6f84ad', 13);
const blush = (y = 226) => P(ell(80, y, 25, 13), '#ff8f9a') + P(ell(432, y, 25, 13), '#ff8f9a');
const bigSmile = (s = 1.15, h = 1.15) => at(mouths.open({ h }), { s, py: 330 });
module.exports = { shades, blush, bigSmile };
