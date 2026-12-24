// Dibujos de las pegatinas. Se pintan una sola vez por diseño y color, y se comparten entre autos.
import { lienzo } from './util.js';
const guardadas = {};
const camino = (c, P) => { c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
const estrella = (c, x, y, r, n = 5, k = .45, giro = -Math.PI / 2) => { camino(c, Array.from({ length: n * 2 }, (_, i) => { const a = giro + (i * Math.PI) / n, q = i % 2 ? r * k : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; })); c.fill(); };
const llama = (c, w, h, y0, alto, puntas, largo) => { // lenguas que nacen a la izquierda (el frente) y se estiran hacia atrás
  c.beginPath(); c.moveTo(0, y0); for (let i = 0; i < puntas; i++) { const a = y0 + (alto * i) / puntas, b = y0 + (alto * (i + 1)) / puntas, L = w * largo * [.72, 1, .82, .95, .6][i % 5], m = (a + b) / 2; c.bezierCurveTo(L * .35, a - h * .02, L * .6, a + h * .1, L, m - h * .06); c.bezierCurveTo(L * .66, m + h * .05, L * .5, b - h * .02, L * .22, b); } c.lineTo(0, y0 + alto); c.closePath(); c.fill();
};
const rayo = (c, P, x, y, s) => { camino(c, P.map(([a, b]) => [x + a * s, y + b * s])); c.fill(); };
// Costado: 512 × 176, el frente del auto a la izquierda. `t` es el color; `auto` avisa que nadie eligió color.
const LADO = [null,
  (c, w, h, t, auto) => { const capa = (col, y, a, l) => { c.fillStyle = col; llama(c, w, h, h * y, h * a, 5, l); }; if (auto) { capa('#d62412', .04, .92, 1); capa('#ff7a12', .16, .7, .8); capa('#ffd52e', .3, .44, .56); } else { capa(t, .04, .92, 1); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = .45; capa('#000', .3, .4, .55); } },
  (c, w, h, t) => { c.fillStyle = t; camino(c, [[0, h * .3], [w * .42, h * .2], [w * .36, h * .46], [w * .72, h * .36], [w * .64, h * .58], [w, h * .54], [w * .5, h * .86], [w * .56, h * .64], [w * .22, h * .76], [w * .3, h * .52], [0, h * .6]]); c.fill(); },
  (c, w, h, t) => { const q = h / 6; for (let i = 0; i < w / q; i++) for (let k = 0; k < 6; k++) if ((i + k) % 2) { c.globalAlpha = Math.min(1, Math.max(0, 1.15 - (i * q) / w)); c.fillStyle = t; c.fillRect(i * q, k * q, q + .5, q + .5); } },
  (c, w, h, t) => { c.fillStyle = t; for (let i = 0; i < 4; i++) { const x = w * (.16 + i * .17), a = h * (.05 + i * .03); c.beginPath(); c.moveTo(x + w * .16, a); c.quadraticCurveTo(x + w * .1, h * .5, x - w * .06, h * .96); c.quadraticCurveTo(x + w * .02, h * .5, x + w * .16, a); c.fill(); c.lineWidth = 7; c.strokeStyle = t; c.stroke(); } },
  (c, w, h, t) => { c.strokeStyle = t; c.lineCap = 'round'; for (let k = 0; k < 4; k++) { c.lineWidth = 20 - k * 4; c.globalAlpha = 1 - k * .17; c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, h * (.22 + k * .2) + Math.sin(x / 42 + k * .8) * h * .085 * (1 - x / w / 2)); c.stroke(); } },
  (c, w, h, t) => { c.fillStyle = t; for (const [x, y, r, g] of [[.1, .42, .34, 0], [.27, .7, .17, .4], [.33, .28, .22, .9], [.5, .55, .24, .2], [.63, .25, .13, .5], [.7, .68, .17, 1], [.82, .42, .13, .3], [.93, .62, .08, .7]]) estrella(c, x * w, y * h, r * h, 5, .42, g - 1.57); },
  (c, w, h, t, auto) => { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, C = auto ? ['#ff4fa3', '#39b8ff', '#ffd52e', '#a6ec2e'] : [t]; for (let i = 0; i < 90; i++) { const x = r() ** 1.5 * w, y = r() * h, q = 3 + r() ** 3 * h * .17; c.fillStyle = C[i % C.length]; c.beginPath(); c.ellipse(x, y, q * (1 + r()), q, 0, 0, 7); c.fill(); } },
];
// Capó: 256 × 256, la punta del auto arriba.
const CAPO = [null,
  (c, w, h, t) => { c.fillStyle = t; c.beginPath(); c.ellipse(128, 104, 82, 78, 0, 0, 7); c.fill(); c.beginPath(); c.roundRect(84, 150, 88, 66, 16); c.fill(); c.globalCompositeOperation = 'destination-out'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(128 + s * 36, 112, 23, 27, s * .3, 0, 7); c.fill(); } camino(c, [[128, 134], [114, 160], [142, 160]]); c.fill(); for (const x of [106, 128, 150]) c.fillRect(x - 3, 180, 6, 38); },
  (c, w, h, t) => { c.fillStyle = t; estrella(c, 128, 132, 112); },
  (c, w, h, t) => { c.fillStyle = t; rayo(c, [[.55, 0], [.15, .56], [.46, .56], [.34, 1], [.86, .4], [.54, .4], [.78, 0]], 0, 8, 240); },
  (c, w, h, t) => { c.fillStyle = t; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { c.save(); c.translate(128 + s * 22, 92 + i * 19); c.rotate(s * (-.42 + i * .13)); c.beginPath(); const L = 104 - i * 17; c.ellipse(s * L / 2, 0, L / 2, 8.5, 0, 0, 7); c.fill(); c.restore(); } camino(c, [[128, 44], [150, 96], [140, 190], [128, 226], [116, 190], [106, 96]]); c.fill(); },
  (c, w, h, t) => { c.fillStyle = t; camino(c, [[34, 190], [22, 80], [78, 130], [128, 50], [178, 130], [234, 80], [222, 190]]); c.fill(); c.fillRect(34, 200, 188, 22); for (const [x, y] of [[22, 74], [128, 42], [234, 74]]) { c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill(); } },
  (c, w, h, t, auto) => { const g = (k, col) => { c.fillStyle = col; const X = (x) => 128 + (x - 128) * k, Y = (y) => 236 + (y - 236) * k; c.beginPath(); c.moveTo(X(128), Y(12)); c.bezierCurveTo(X(150), Y(70), X(226), Y(110), X(206), Y(180)); c.bezierCurveTo(X(196), Y(226), X(160), Y(240), X(128), Y(240)); c.bezierCurveTo(X(90), Y(240), X(56), Y(222), X(50), Y(176)); c.bezierCurveTo(X(44), Y(130), X(84), Y(120), X(88), Y(80)); c.bezierCurveTo(X(108), Y(96), X(126), Y(60), X(128), Y(12)); c.fill(); }; if (auto) { g(1, '#d62412'); g(.72, '#ff7a12'); g(.44, '#ffd52e'); } else { g(1, t); c.globalCompositeOperation = 'destination-out'; g(.5, '#000'); } },
  (c, w, h, t) => { c.strokeStyle = c.fillStyle = t; c.lineWidth = 22; for (const r of [108, 66]) { c.beginPath(); c.arc(128, 128, r, 0, 7); c.stroke(); } c.beginPath(); c.arc(128, 128, 26, 0, 7); c.fill(); },
];
export function texturaPegatina(tipo, i, tinta, pintura) {
  const n = parseInt(pintura.slice(1), 16) || 0, claro = (n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11 > 105, t = tinta || (claro ? '#14171a' : '#f4f6f8'), k = [tipo, i, t, !tinta].join();
  return (guardadas[k] ||= lienzo(tipo === 'lado' ? 512 : 256, tipo === 'lado' ? 176 : 256, (c, w, h) => (tipo === 'lado' ? LADO : CAPO)[i](c, w, h, t, !tinta), { repetir: false }));
}
