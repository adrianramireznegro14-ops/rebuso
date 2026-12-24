import { THREE, unir, lienzo, redondear } from './util.js';
import { extraDe, limpiarUps, limpiarEstilo } from '../data/cars.js';
import { texturaPegatina } from './pegatinas.js';

// Estación de carrocería: [z, piso, cintura, techo, anchoPiso, anchoCintura, anchoTecho] (metros; z+ = morro)
const F = {
  hatch: { w: 0.34, eje: [1.22, -1.2], via: 0.8,
    b: [[-1.9, .42, .66, .92, .7, .8, .68], [-1.72, .26, .62, .98, .8, .88, .76], [-.9, .24, .6, .96, .84, .9, .78], [.5, .24, .58, .92, .84, .9, .78], [1.3, .24, .56, .84, .82, .88, .72], [1.78, .26, .5, .7, .76, .84, .62], [1.95, .36, .48, .58, .66, .74, .54]],
    c: [[-1.78, .95, .68, 1.1, .6], [-1.5, .95, .74, 1.45, .58], [-.1, .93, .76, 1.47, .58], [.85, .88, .74, .9, .7]] },
  cupe: { w: 0.35, eje: [1.3, -1.28], via: 0.82,
    b: [[-2.1, .45, .68, .88, .68, .8, .68], [-1.9, .26, .62, .95, .8, .9, .74], [-1, .22, .58, .9, .86, .92, .78], [.5, .22, .55, .84, .86, .92, .78], [1.4, .22, .52, .76, .84, .9, .72], [1.98, .24, .46, .62, .78, .85, .6], [2.18, .34, .45, .52, .66, .74, .52]],
    c: [[-1.75, .9, .66, .93, .6], [-.9, .88, .74, 1.3, .54], [-.1, .86, .75, 1.32, .55], [.9, .8, .72, .82, .68]] },
  muscle: { w: 0.38, eje: [1.42, -1.35], via: 0.86,
    b: [[-2.28, .45, .74, .98, .76, .86, .78], [-2.1, .28, .68, 1.02, .86, .95, .84], [-1, .25, .64, .98, .9, .97, .85], [.5, .25, .62, .94, .9, .96, .84], [1.5, .25, .62, .92, .9, .96, .82], [2.15, .26, .6, .86, .86, .93, .78], [2.32, .36, .6, .78, .78, .86, .72]],
    c: [[-1.95, 1, .7, 1.02, .64], [-.95, .96, .76, 1.36, .56], [-.2, .94, .77, 1.37, .57], [.65, .92, .74, .94, .68]] },
  rally: { w: 0.38, eje: [1.26, -1.24], via: 0.86, alto: 0.1,
    b: [[-1.98, .5, .76, 1.02, .72, .84, .7], [-1.8, .36, .72, 1.08, .86, .97, .78], [-.9, .34, .68, 1.02, .88, .95, .8], [.5, .34, .66, .98, .88, .95, .8], [1.3, .34, .66, .92, .88, .97, .76], [1.86, .36, .6, .78, .82, .9, .66], [2.04, .46, .58, .66, .7, .78, .56]],
    c: [[-1.85, 1.04, .68, 1.22, .6], [-1.45, 1.03, .76, 1.54, .58], [-.1, 1, .77, 1.56, .59], [.9, .94, .74, .97, .7]] },
  gt: { w: 0.38, eje: [1.4, -1.32], via: 0.88,
    b: [[-2.2, .4, .66, .84, .74, .86, .74], [-2, .22, .6, .92, .86, .98, .78], [-1.1, .2, .56, .88, .9, .97, .8], [.5, .18, .5, .78, .9, .95, .8], [1.5, .18, .5, .72, .9, .97, .76], [2.1, .18, .42, .56, .84, .9, .64], [2.34, .26, .38, .44, .7, .78, .54]],
    c: [[-1.95, .88, .62, .9, .56], [-1, .86, .74, 1.17, .5], [-.25, .82, .76, 1.2, .5], [.85, .74, .72, .77, .68]] },
  super: { w: 0.4, eje: [1.42, -1.34], via: 0.9,
    b: [[-2.18, .42, .7, .86, .8, .9, .8], [-2, .2, .64, .92, .9, 1.02, .8], [-1.1, .16, .56, .86, .92, 1, .78], [.4, .14, .46, .7, .92, .95, .8], [1.4, .14, .46, .64, .92, .99, .74], [2.05, .14, .34, .46, .88, .94, .62], [2.36, .18, .28, .33, .74, .8, .5]],
    c: [[-1.8, .86, .56, .9, .48], [-.7, .8, .7, 1.1, .46], [0, .74, .74, 1.12, .47], [1.15, .64, .7, .67, .66]] },
  proto: { w: 0.4, eje: [1.5, -1.42], via: 0.9,
    b: [[-2.36, .3, .56, .72, .84, .94, .86], [-2.1, .14, .54, .84, .94, 1.02, .82], [-1.2, .12, .5, .72, .94, 1, .74], [0, .1, .36, .5, .9, .94, .74], [1.1, .1, .42, .62, .94, 1, .76], [1.9, .1, .36, .54, .94, 1, .74], [2.44, .12, .2, .26, .86, .9, .66]],
    c: [[-2, .72, .2, .84, .1], [-.85, .66, .5, 1.0, .32], [-.1, .54, .54, 1.04, .34], [.95, .5, .48, .54, .4]] },
  buggy: { w: 0.43, eje: [1.3, -1.22], via: 0.9, ancho: 1, atras: true,
    b: [[-1.75, .5, .7, .92, .46, .54, .46], [-1.5, .4, .66, .98, .56, .64, .54], [-.8, .36, .62, .95, .66, .76, .62], [.4, .36, .6, .86, .66, .76, .6], [1.2, .4, .6, .8, .48, .56, .44], [1.65, .44, .58, .72, .36, .42, .32], [1.85, .48, .56, .64, .26, .3, .22]],
    c: [[-1.25, .9, .5, .98, .46], [-.95, .9, .56, 1.5, .46], [-.1, .88, .56, 1.52, .46], [.55, .84, .54, .88, .5]] },
  pickup: { w: 0.45, eje: [1.42, -1.42], via: 0.9,
    b: [[-2.36, .55, .85, 1.08, .82, .9, .84], [-2.2, .42, .8, 1.13, .9, .97, .9], [-1, .4, .76, 1.13, .92, .98, .9], [.5, .4, .74, 1.12, .92, .98, .88], [1.5, .4, .74, 1.1, .92, .98, .84], [2.12, .42, .72, 1.02, .88, .95, .8], [2.3, .5, .7, .92, .8, .87, .74]],
    c: [[-.72, 1.09, .78, 1.16, .74], [-.56, 1.09, .81, 1.76, .66], [.3, 1.08, .81, 1.78, .66], [1.05, 1.07, .79, 1.12, .75]] },
  clasico: { w: 0.36, eje: [1.42, -1.22], via: 0.82,
    b: [[-2.1, .42, .6, .74, .48, .64, .48], [-1.85, .28, .58, .87, .72, .84, .62], [-1.1, .24, .56, .92, .82, .92, .7], [.4, .24, .54, .85, .8, .87, .68], [1.45, .24, .54, .81, .8, .89, .6], [2.12, .28, .52, .68, .64, .73, .46], [2.38, .38, .5, .57, .4, .48, .3]],
    c: [[-1.6, .88, .48, .92, .42], [-1.1, .87, .62, 1.24, .45], [-.5, .85, .64, 1.27, .47], [.2, .83, .61, .87, .57]] },
  electrico: { w: 0.38, eje: [1.46, -1.42], via: 0.88,
    b: [[-2.22, .4, .74, 1, .76, .86, .74], [-2.05, .24, .66, 1.06, .85, .94, .78], [-1, .2, .58, .98, .88, .95, .8], [.5, .2, .54, .87, .88, .95, .8], [1.42, .2, .53, .79, .88, .96, .76], [2.08, .22, .47, .62, .82, .9, .64], [2.28, .32, .43, .5, .66, .76, .5]],
    c: [[-2, 1.03, .66, 1.07, .56], [-.8, .97, .77, 1.38, .53], [.05, .92, .78, 1.4, .54], [1.35, .8, .75, .84, .7]] },
  tuner: { w: 0.39, eje: [1.38, -1.32], via: 0.9,
    b: [[-2.16, .42, .7, .95, .76, .87, .74], [-1.96, .22, .62, 1.01, .88, 1.02, .78], [-1, .18, .56, .92, .9, .94, .8], [.5, .18, .54, .84, .9, .94, .8], [1.4, .18, .52, .78, .9, 1.02, .74], [2.04, .18, .44, .6, .84, .93, .64], [2.24, .26, .4, .5, .72, .83, .54]],
    c: [[-1.78, .95, .68, .99, .6], [-.9, .92, .76, 1.3, .54], [-.1, .87, .77, 1.32, .55], [.92, .81, .73, .84, .68]] },
  formula: { w: 0.42, eje: [1.62, -1.5], via: 0.95, ancho: 1.04, atras: true, sinTecho: true,
    b: [[-2.3, .28, .42, .58, .14, .18, .13], [-1.9, .14, .36, .72, .3, .38, .24], [-1, .1, .34, .72, .6, .72, .32], [.1, .1, .32, .6, .54, .66, .32], [.9, .14, .32, .52, .3, .34, .24], [1.9, .18, .3, .42, .17, .2, .14], [2.45, .2, .26, .32, .1, .12, .08]],
    c: [[-1.5, .66, .1, .72, .06], [-.85, .68, .2, 1.02, .12], [-.45, .62, .22, .82, .17], [.3, .57, .23, .6, .2]] },
  // superdeportivos y monoplazas de la 1.5
  cuna: { w: 0.4, eje: [1.46, -1.36], via: 0.92,
    b: [[-2.15, .4, .7, .9, .82, .96, .84], [-1.98, .18, .64, .95, .94, 1.04, .82], [-1.1, .14, .55, .88, .94, 1.01, .78], [.4, .12, .44, .68, .93, .96, .8], [1.4, .12, .4, .58, .93, .99, .72], [2.1, .12, .3, .4, .88, .94, .6], [2.42, .16, .24, .28, .7, .76, .44]],
    c: [[-1.85, .88, .54, .92, .44], [-.75, .82, .68, 1.06, .44], [-.05, .74, .74, 1.09, .45], [1.3, .58, .68, .61, .64]] },
  berlineta: { w: 0.39, eje: [1.4, -1.32], via: 0.9,
    b: [[-2.15, .42, .68, .84, .74, .86, .72], [-1.95, .2, .64, .94, .9, 1.02, .74], [-1.1, .16, .58, .88, .93, 1.01, .76], [.4, .14, .46, .7, .9, .93, .78], [1.4, .14, .5, .72, .91, 1, .7], [2.04, .14, .36, .48, .84, .91, .56], [2.34, .2, .3, .35, .62, .7, .42]],
    c: [[-1.7, .9, .54, .94, .46], [-.7, .82, .7, 1.13, .47], [0, .76, .74, 1.16, .48], [1.12, .66, .7, .69, .66]] },
  trasero: { w: 0.38, eje: [1.32, -1.3], via: 0.88,
    b: [[-2.12, .42, .62, .76, .7, .82, .6], [-1.92, .24, .62, .86, .88, .98, .68], [-1.1, .2, .6, .92, .9, .98, .76], [.4, .2, .54, .8, .87, .92, .78], [1.35, .2, .54, .78, .87, .94, .66], [1.98, .2, .46, .6, .8, .86, .54], [2.2, .28, .42, .47, .62, .7, .42]],
    c: [[-1.85, .84, .5, .88, .44], [-.75, .9, .72, 1.22, .5], [-.05, .86, .74, 1.26, .52], [.92, .77, .7, .8, .66]] },
  aleta: { w: 0.39, eje: [1.42, -1.34], via: 0.9,
    b: [[-2.1, .42, .66, .8, .8, .92, .74], [-1.92, .18, .6, .9, .92, 1.02, .74], [-1.1, .14, .54, .86, .92, .98, .7], [.4, .12, .44, .66, .9, .93, .76], [1.4, .12, .47, .67, .91, .98, .68], [2.05, .12, .34, .44, .85, .92, .54], [2.34, .17, .27, .31, .66, .74, .4]],
    c: [[-1.9, .84, .4, .88, .3], [-.8, .82, .66, 1.1, .42], [0, .73, .74, 1.14, .46], [1.25, .6, .7, .64, .64]] },
  hiper: { w: 0.41, eje: [1.44, -1.36], via: 0.93,
    b: [[-2.2, .42, .72, .9, .78, .92, .76], [-2, .2, .66, .98, .92, 1.04, .8], [-1.1, .16, .58, .92, .95, 1.03, .8], [.4, .14, .5, .76, .93, .97, .82], [1.42, .14, .52, .76, .93, 1.01, .76], [2.1, .16, .44, .6, .86, .94, .62], [2.32, .22, .4, .5, .7, .8, .5]],
    c: [[-1.9, .9, .5, .94, .4], [-.8, .86, .7, 1.14, .46], [0, .79, .76, 1.18, .48], [1.1, .71, .72, .74, .68]] },
  monoA: { w: 0.43, eje: [1.72, -1.6], via: 0.95, ancho: 1.06, atras: true, sinTecho: true, mono: { fin: 0, ala: .92, pisos: 3 },
    b: [[-2.35, .26, .4, .54, .13, .17, .12], [-1.9, .12, .34, .66, .24, .3, .18], [-1, .07, .3, .72, .54, .68, .28], [.1, .07, .3, .6, .6, .74, .34], [.95, .12, .32, .53, .3, .34, .24], [2, .18, .3, .4, .15, .18, .12], [2.6, .18, .25, .3, .1, .12, .08]],
    c: [[-1.75, .62, .07, .7, .05], [-1.05, .68, .17, 1.02, .1], [-.72, .62, .2, .84, .16], [.25, .57, .23, .6, .2]] },
  monoB: { w: 0.43, eje: [1.72, -1.6], via: 0.95, ancho: 1.06, atras: true, sinTecho: true, mono: { fin: 1, ala: 1, pisos: 4 },
    b: [[-2.35, .24, .38, .52, .15, .19, .13], [-1.9, .1, .36, .7, .32, .4, .2], [-1, .07, .34, .72, .62, .76, .3], [.1, .07, .34, .6, .56, .72, .32], [.95, .12, .34, .54, .3, .35, .25], [2, .16, .29, .38, .19, .23, .16], [2.6, .16, .23, .27, .17, .2, .14]],
    c: [[-1.75, .62, .07, .7, .05], [-1.05, .68, .17, 1.02, .1], [-.72, .62, .2, .84, .16], [.25, .57, .23, .6, .2]] },
  monoC: { w: 0.43, eje: [1.72, -1.6], via: 0.95, ancho: 1.06, atras: true, sinTecho: true, mono: { fin: .6, ala: .86, pisos: 3, bigote: 1 },
    b: [[-2.35, .26, .4, .54, .12, .15, .1], [-1.9, .12, .34, .64, .2, .26, .16], [-1, .07, .28, .7, .42, .54, .26], [.1, .07, .28, .6, .5, .6, .32], [.95, .13, .33, .55, .28, .32, .22], [2, .2, .32, .43, .13, .16, .1], [2.6, .22, .28, .33, .08, .1, .06]],
    c: [[-1.75, .62, .07, .7, .05], [-1.05, .68, .17, 1.02, .1], [-.72, .62, .2, .84, .16], [.25, .57, .23, .6, .2]] },
};
const BAJOS = ['super', 'cuna', 'berlineta', 'aleta', 'hiper'];
/** Carrocería a una altura z: índices del anillo 1 piso, 2 cintura, 3 techo, 4..6 anchos. */
const corte = (f, z, k) => {
  const B = f.b, m = B.length; let i = 0; while (i < m - 2 && B[i + 1][0] < z) i++; const a = B[i], b = B[i + 1], L = b[0] - a[0], t = Math.min(1, Math.max(0, (z - a[0]) / L));
  // curva suave que no se pasa de los valores dados: así las piezas pegadas encima quedan a ras
  const pend = (j) => (B[j + 1][k] - B[j][k]) / (B[j + 1][0] - B[j][0]), tan = (j) => { if (j === 0) return pend(0); if (j === m - 1) return pend(m - 2); const p = pend(j - 1), q = pend(j); return p * q <= 0 ? 0 : (2 * p * q) / (p + q); };
  const t2 = t * t, t3 = t2 * t; return a[k] * (2 * t3 - 3 * t2 + 1) + tan(i) * L * (t3 - 2 * t2 + t) + b[k] * (3 * t2 - 2 * t3) + tan(i + 1) * L * (t3 - t2);
};
/** Medio contorno de la carrocería en z, del piso al centro del techo: [x, y]. */
const contorno = (f, z) => { const [y0, y1, y2, w0, w1, w2] = [1, 2, 3, 4, 5, 6].map((k) => corte(f, z, k)), h = y2 - y1, d = w1 - w2; return [[0, y0], [w0 * .93, y0], [w0, y0 + (y1 - y0) * .1], [w0 + (w1 - w0) * .8, y0 + (y1 - y0) * .5], [w1, y1 - .01], [w1 - .004, y1 + h * .12], [w1 - d * .22, y1 + h * .45], [w1 - d * .62, y1 + h * .78], [w2 * .97, y1 + h * .94], [w2 * .86, y2], [w2 * .4, y2 + .003], [0, y2 + .004]]; };
function carroceria(f) {
  const z0 = f.b[0][0], z1 = f.b[f.b.length - 1][0], N = 40, filas = []; for (let i = 0; i <= N; i++) filas.push(z0 + .045 + ((z1 - z0 - .09) * i) / N);
  const A = filas.map((z) => contorno(f, z).map(([x, y]) => [x, y, z])), tapa = (z, B) => { const ym = (B[0][1] + B[B.length - 1][1]) / 2; return B.map(([x, y]) => [x * .93, ym + (y - ym) * .86, z]); }; A.unshift(tapa(z0, A[0])); A.push(tapa(z1, A[A.length - 1]));
  const pos = [], idx = [], m = A[0].length, W = 2 * m - 2; for (const a of A) { for (const p of a) pos.push(...p); for (let k = m - 2; k > 0; k--) pos.push(-a[k][0], a[k][1], a[k][2]); }
  for (let i = 0; i < A.length - 1; i++) for (let k = 0; k < W; k++) { const a = i * W + k, b = i * W + ((k + 1) % W), c = a + W, d = b + W; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const plana = (a, frente) => { const v = []; for (let k = 0; k < m - 1; k++) { const p = a[k], q = a[k + 1], P = [-p[0], p[1], p[2]], Q = [-q[0], q[1], q[2]]; v.push(...(frente ? [...p, ...q, ...Q, ...p, ...Q, ...P] : [...p, ...Q, ...q, ...p, ...P, ...Q])); } const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); t.computeVertexNormals(); return t; };
  return unir([[g, '#fff', { n: 1 }], [plana(A[0], false), '#fff'], [plana(A[A.length - 1], true), '#fff']]);
}
function loft(anillos, cierra = true) {
  const v = [], tri = (a, b, c) => v.push(...a, ...c, ...b), quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); }, n = anillos[0].length;
  for (let i = 0; i < anillos.length - 1; i++) for (let k = 0; k < n; k++) { const m = (k + 1) % n; quad(anillos[i][k], anillos[i + 1][k], anillos[i + 1][m], anillos[i][m]); }
  if (cierra) { const a = anillos[0], b = anillos[anillos.length - 1]; for (let k = 1; k < n - 1; k++) { tri(a[0], a[k], a[k + 1]); tri(b[0], b[k + 1], b[k]); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
}
const caja = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const cache = {};
function partes(forma) {
  if (cache[forma]) return cache[forma];
  const f = F[forma], casco = carroceria(f);
  const vidrio = redondear(loft(f.c.map(([z, y0, w0, y1, w1]) => { const x = (k) => w0 + (w1 - w0) * k + .035 * Math.sin(k * 3), y = (k) => y0 + (y1 - y0) * k; return [[-w0, y0, z], [w0, y0, z], [x(.35), y(.35), z], [x(.7), y(.7), z], [w1, y1, z], [-w1, y1, z], [-x(.7), y(.7), z], [-x(.35), y(.35), z]]; })));
  const [, , ct, cf] = f.c, c1 = f.c[1]; // techo y pilares
  const techo = [[loft([[c1[0] - .06, c1], [ct[0] + .06, ct]].map(([z, q]) => [[-q[4] - .02, q[3] - .02, z], [q[4] + .02, q[3] - .02, z], [q[4] * .98, q[3] + .015, z], [q[4] * .84, q[3] + .035, z], [-q[4] * .84, q[3] + .035, z], [-q[4] * .98, q[3] + .015, z]])), '#fff']];
  for (const s of [-1, 1]) for (const [a, b] of [[ct, cf], [c1, f.c[0]]]) {
    const p = new THREE.Vector3(s * a[4], a[3], a[0]), q = new THREE.Vector3(s * b[4], b[3] - .02, b[0]), d = q.clone().sub(p), L = d.length(), g = caja(.07, .05, L); g.lookAt(d); g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); techo.push([g, '#fff']);
  }
  const N = f.b[f.b.length - 1], N1 = f.b[f.b.length - 2], T = f.b[0], T1 = f.b[1], osc = [], pint = techo;
  osc.push([caja(N1[5] * 2.02, .05, .5), '#15171a', { p: [0, N1[1] - .02, N1[0] + .02] }], [caja(Math.min(1.1, N[4] * 1.7), .13, .06), '#08090a', { p: [0, (N[1] + N[2]) / 2, N[0] + .005] }], [caja(1.3, .16, .1), '#15171a', { p: [0, T[1] - .02, T[0] + .04] }]);
  // parrilla, placa y difusor
  const gw = Math.min(1.04, N[4] * 1.6); for (const k of [-1, 0, 1]) osc.push([caja(gw, .012, .02), '#4a5057', { p: [0, (N[1] + N[2]) / 2 + k * .036, N[0] + .04] }]); if (!f.ancho) { osc.push([caja(.44, .12, .02), '#e9e9e2', { p: [0, (T[1] + T[2]) / 2 + .02, T[0] - .012] }]); for (const x of [-.45, -.27, .27, .45]) osc.push([caja(.022, .1, .3), '#0c0d0f', { p: [x, T1[1] + .03, T[0] + .08] }]); }
  // juntas de puertas y capó, y manijas
  const junta = (z, a = 2, b = 9) => { const c = contorno(f, z).slice(a, b), d = contorno(f, z + .014).slice(a, b); for (const s of [-1, 1]) osc.push([cinta(c.map(([x, y], i) => [[s * (x + .004), y + (i > 5 ? .004 : 0), z], [s * (d[i][0] + .004), d[i][1] + (i > 5 ? .004 : 0), z + .014]])), '#090a0c']); };
  if (!f.ancho && forma !== 'proto') { const za = Math.min(cf[0] - .12, f.eje[0] - f.w - .2), zb = Math.max(c1[0] + .25, f.eje[1] + f.w + .2); junta(za); junta(zb); for (const s of [-1, 1]) osc.push([caja(.025, .028, .17), '#22262a', { p: [s * (corte(f, zb + .2, 5) - .01), corte(f, zb + .2, 2) + .07, zb + .2] }]); }
  // casco del piloto en los autos sin techo
  if (f.sinTecho) { const z = f.mono ? -.42 : forma === 'formula' ? -.5 : -.45, y = f.mono ? .8 : forma === 'formula' ? .84 : 1.2; pint.push([new THREE.SphereGeometry(.15, 14, 10), '#fff', { p: [0, y, z], s: [1, 1.05, 1.12], n: 1 }]); osc.push([new THREE.SphereGeometry(.152, 14, 6, 0, Math.PI, 1.15, .62), '#0a0d12', { p: [0, y, z], s: [1.02, 1.05, 1.15], n: 1 }]); }
  for (const s of [-1, 1]) {
    osc.push([caja(.06, .1, 1.7), '#15171a', { p: [s * (f.b[3][4] + .02), f.b[3][1] + .03, 0] }], [new THREE.CylinderGeometry(.06, .06, .16, 8), '#8a8f96', { p: [s * .42, T[1] + .02, T[0] - .02], r: [Math.PI / 2, 0, 0] }]);
    pint.push([caja(.2, .11, .12), '#fff', { p: [s * (cf[2] + .2), cf[1] + .12, cf[0] - .22] }]);
  }
  const ala = (y, z, w, alto) => { pint.push([caja(w, .045, .36), '#fff', { p: [0, y, z], r: [-.12, 0, 0] }]); for (const s of [-1, 1]) osc.push([caja(.05, alto, .2), '#15171a', { p: [s * w * .34, y - alto / 2, z] }]); };
  if (forma === 'hatch') pint.push([caja(1.1, .05, .26), '#fff', { p: [0, 1.46, -1.62] }]);
  if (forma === 'cupe') pint.push([caja(1.35, .05, .2), '#fff', { p: [0, .98, -1.98], r: [.25, 0, 0] }]);
  if (forma === 'muscle') { osc.push([caja(.62, .13, .75), '#15171a', { p: [0, .98, 1.15] }]); pint.push([caja(1.6, .06, .22), '#fff', { p: [0, 1.06, -2.12] }]); }
  if (forma === 'rally') { ala(1.68, -1.75, 1.45, .3); for (const x of [-.45, -.15, .15, .45]) osc.push([new THREE.CylinderGeometry(.11, .11, .08, 12), '#fff6d8', { p: [x, .98, 1.72], r: [Math.PI / 2, 0, 0] }]); osc.push([caja(.4, .14, .4), '#15171a', { p: [0, 1.63, .1] }]); }
  if (forma === 'gt') ala(1.16, -2.08, 1.75, .28);
  if (forma === 'super') { ala(1.12, -2.05, 1.8, .24); for (const s of [-1, 1]) osc.push([caja(.1, .3, .6), '#0c0d0f', { p: [s * .97, .58, -.55] }]); }
  const tubo = (a, b, r = .035, col = '#15171a') => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p), g = new THREE.CylinderGeometry(r, r, d.length(), 6); g.rotateX(Math.PI / 2); g.lookAt(d); g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); osc.push([g, col]); };
  if (f.ancho) for (const z of f.eje) for (const s of [-1, 1]) for (const [dy, dz] of [[.05, .18], [.05, -.18], [-.12, 0]]) tubo([s * corte(f, z + dz, 5) * .8, f.w + dy, z + dz], [s * (f.ancho - .18), f.w + dy * .6, z], .025);
  if (forma === 'buggy') { for (const s of [-1, 1]) { tubo([s * .46, 1.5, -.95], [s * .5, .8, -1.6], .035, '#d7dade'); tubo([s * .46, 1.52, -.1], [s * .46, 1.5, -.95], .04, '#d7dade'); } tubo([-.46, 1.55, -.5], [.46, 1.55, -.5], .035, '#d7dade'); osc.push([caja(.62, .3, .5), '#3a3f45', { p: [0, 1, -1.45] }]); for (const x of [-.3, 0, .3]) osc.push([new THREE.CylinderGeometry(.1, .1, .08, 12), '#fff6d8', { p: [x, 1.62, .02], r: [Math.PI / 2, 0, 0] }]); tubo([-.36, .5, 1.95], [.36, .5, 1.95], .04, '#d7dade'); }
  if (forma === 'pickup') { osc.push([caja(1.56, .04, 1.36), '#0f1113', { p: [0, 1.14, -1.5] }]); for (const s of [-1, 1]) tubo([s * .72, 1.12, -.86], [s * .62, 1.7, -.86], .05, '#d7dade'); tubo([-.62, 1.7, -.86], [.62, 1.7, -.86], .05, '#d7dade'); osc.push([caja(1.5, .2, .14), '#15171a', { p: [0, .52, 2.3] }]); for (const x of [-.42, -.14, .14, .42]) osc.push([caja(.2, .1, .1), '#fff6d8', { p: [x, 1.86, .1] }]); }
  if (forma === 'clasico') { osc.push([new THREE.CylinderGeometry(.24, .24, .08, 16), '#2a2d32', { p: [0, .5, 2.36], r: [Math.PI / 2, 0, 0], s: [1.3, 1, .7] }]); for (const s of [-1, 1]) { tubo([s * .1, .47, 2.42], [s * .5, .47, 2.3], .03, '#d7dade'); for (const z of [.5, .7, .9]) osc.push([caja(.03, .16, .08), '#0c0d0f', { p: [s * (corte(f, z, 5) - .01), .62, z] }]); } pint.push([caja(.5, .08, 1), '#fff', { p: [0, .85, 1.1] }]); }
  if (forma === 'electrico') osc.push([caja(1.2, .03, .06), '#bff3ff', { p: [0, .58, 2.2] }], [caja(1.4, .05, .06), '#ff3a28', { p: [0, .86, -2.2] }]);
  if (forma === 'tuner') { ala(1.44, -1.95, 1.72, .46); for (const s of [-1, 1]) osc.push([caja(.36, .02, .26), '#0c0d0f', { p: [s * .34, .81, 1.3], r: [.1, 0, 0] }]); }
  if (forma === 'formula') { ala(1, -2.2, 1.7, .5); pint.push([caja(1.96, .04, .42), '#fff', { p: [0, .17, 2.42], r: [-.08, 0, 0] }], [caja(1.9, .035, .2), '#fff', { p: [0, .27, 2.24], r: [-.25, 0, 0] }]); for (const s of [-1, 1]) osc.push([caja(.04, .26, .62), '#15171a', { p: [s * .97, .24, 2.36] }], [caja(.05, .3, .5), '#0c0d0f', { p: [s * .68, .45, -.1] }]); tubo([-.24, .88, -.1], [0, .84, .32], .03); tubo([.24, .88, -.1], [0, .84, .32], .03); tubo([0, .58, .36], [0, .84, .32], .03); }
  if (forma === 'proto') { ala(1.12, -2.22, 1.9, .34); pint.push([caja(.05, .42, 1.3), '#fff', { p: [0, .98, -1.5] }]); }
  const barrido = (pts, r, col) => { for (let i = 0; i < pts.length - 1; i++) tubo(pts[i], pts[i + 1], r, col); }, negro = '#0c0d0f', lamas = (z0, z1, n, w) => { for (let i = 0; i < n; i++) { const z = z0 + ((z1 - z0) * i) / (n - 1); osc.push([caja(w, .025, .09), negro, { p: [0, corte(f, z, 3) + .012, z], r: [.25, 0, 0] }]); } };
  if (forma === 'cuna') { ala(1.16, -2.02, 1.78, .26); lamas(-1.95, -1.75, 3, .9); osc.push([caja(.5, .09, .42), negro, { p: [0, 1.11, -.62], r: [-.12, 0, 0] }]);
    for (const s of [-1, 1]) { osc.push([caja(.09, .3, .5), negro, { p: [s * .985, .6, -.62], r: [.35, 0, 0] }], [caja(.42, .1, .3), negro, { p: [s * .56, .24, 2.24], r: [0, -s * .35, 0] }]); pint.push([caja(.05, .05, 1.5), '#fff', { p: [s * .97, .3, -.05], r: [.07, 0, 0] }]); } }
  if (forma === 'berlineta') { pint.push([caja(1.5, .05, .2), '#fff', { p: [0, .98, -1.98], r: [.3, 0, 0] }]); lamas(-1.72, -1.5, 3, .8); for (const s of [-1, 1]) { osc.push([caja(.09, .22, .62), negro, { p: [s * .965, .7, -.72], r: [-.18, 0, 0] }], [caja(.5, .1, .16), negro, { p: [s * .42, .22, 2.28], r: [0, -s * .2, 0] }]); } }
  if (forma === 'trasero') { ala(1.16, -1.92, 1.5, .3); lamas(-1.86, -1.6, 4, .7); osc.push([caja(1.2, .12, .1), negro, { p: [0, .32, 2.15] }]); }
  if (forma === 'aleta') { ala(1.04, -2.04, 1.66, .2); osc.push([caja(.3, .14, .5), negro, { p: [0, 1.15, -.45] }]); lamas(-1.8, -1.55, 3, .6); for (const s of [-1, 1]) { osc.push([caja(.08, .34, .7), negro, { p: [s * .95, .56, -.6], r: [-.3, 0, 0] }]); pint.push([caja(.04, .2, .8), '#fff', { p: [s * 1, .62, -.45], r: [-.3, 0, 0] }]); } }
  if (forma === 'hiper') { osc.push([new THREE.TorusGeometry(.2, .035, 8, 22), '#d7dade', { p: [0, .42, 2.33], s: [.85, 1.05, 1], n: 1 }], [new THREE.CylinderGeometry(.18, .18, .06, 20), negro, { p: [0, .42, 2.31], r: [Math.PI / 2, 0, 0], s: [.85, 1, 1.05] }]); pint.push([caja(1.6, .05, .26), '#fff', { p: [0, 1.02, -2.02], r: [.15, 0, 0] }]); lamas(-1.95, -1.72, 3, 1);
    for (const s of [-1, 1]) { const C = []; for (let i = 0; i <= 9; i++) { const a = -1.25 + (i / 9) * 2.6; C.push([s * (.985 - Math.max(0, Math.sin(a)) * .24), .64 + Math.sin(a) * .42, -.5 - Math.cos(a) * .42]); } barrido(C, .028, '#d7dade'); osc.push([caja(.07, .4, .34), negro, { p: [s * .985, .56, -.72] }], [caja(.4, .12, .12), negro, { p: [s * .5, .28, 2.2] }]); } }
  if (f.mono) { const M = f.mono, carb = '#16181b', zd = 2.62;
    osc.push([caja(1.5, .03, 2.7), carb, { p: [0, .075, -.35] }]); // piso
    for (let i = 0; i < M.pisos; i++) (i % 2 ? osc : pint).push([caja(1.98 - i * .06, .025, .17), i % 2 ? carb : '#fff', { p: [0, .13 + i * .055, zd - i * .13], r: [-.1 - i * .14, 0, 0] }]);
    for (const s of [-1, 1]) { pint.push([caja(.03, .26, .62), '#fff', { p: [s * .985, .22, zd - .2] }]); osc.push([caja(.08, .2, .3), negro, { p: [s * corte(f, .42, 5) * .82, .44, .42] }], [caja(.15, .07, .06), carb, { p: [s * .62, .74, .28] }]); tubo([s * .3, .62, .26], [s * .58, .72, .28], .014);
      pint.push([caja(.035, .5, .56), '#fff', { p: [s * .8, .88, -2.38] }]); osc.push([caja(.035, .34, .4), carb, { p: [s * .8, .48, -2.32] }]); if (M.bigote) osc.push([caja(.03, .16, .6), carb, { p: [s * .5, .7, .02], r: [0, s * .2, 0] }]); }
    pint.push([caja(1.58, .04, .34), '#fff', { p: [0, M.ala, -2.36], r: [-.16, 0, 0] }]); osc.push([caja(1.58, .035, .2), carb, { p: [0, M.ala + .13, -2.52], r: [-.6, 0, 0] }], [caja(1.5, .03, .2), carb, { p: [0, .4, -2.34], r: [-.2, 0, 0] }], [caja(.05, .5, .16), carb, { p: [0, .68, -2.3] }]);
    pint.push([new THREE.CylinderGeometry(.13, .2, .42, 14), '#fff', { p: [0, .94, -.92], r: [.12, 0, 0], s: [1, 1, 1.5], n: 1 }]); osc.push([new THREE.CylinderGeometry(.1, .1, .06, 14), negro, { p: [0, 1.04, -.66], r: [Math.PI / 2, 0, 0] }], [caja(.3, .03, .06), '#f2c21b', { p: [0, 1.19, -.9] }]); // toma de aire y cámara
    if (M.fin) pint.push([loft([[-2.1, .56, .72], [-1.1, .66, .76 + .4 * M.fin]].map(([z, a, b]) => [[-.018, a, z], [.018, a, z], [.012, b, z], [-.012, b, z]])), '#fff']);
    const H = []; for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; H.push([Math.cos(a) * .3, .86 + Math.sin(a) * .1, -.72 + Math.sin(a) * .92]); } barrido(H, .034, '#2a2d31'); tubo([0, .95, .2], [0, .58, .5], .03, '#2a2d31'); // halo
  }
  const faros = [], pilotos = [], luces = [];
  for (const s of [-1, 1]) {
    const moderno = ['gt', 'proto', 'tuner', 'electrico', ...BAJOS].includes(forma), redondo = ['clasico', 'buggy', 'muscle'].includes(forma), zf = N1[0] + (N[0] - N1[0]) * .35, fx = s * (f.ancho ? N1[5] * .72 : redondo ? N[5] * .8 : corte(f, zf, 6) * (moderno ? .7 : .76)), fy = f.ancho ? N1[2] + .1 : redondo ? (N[2] + N[3]) / 2 : corte(f, zf, 3), fz = f.ancho ? N1[0] + .06 : redondo ? N[0] - .02 : zf, inc = Math.atan((corte(f, zf - .06, 3) - corte(f, zf + .06, 3)) / .12), px = s * T1[5] * .62, py = (T[2] + T[3]) / 2 + .02, bola = (r) => new THREE.SphereGeometry(r, 14, 10);
    if (redondo) { faros.push([bola(.115), '#fff', { p: [fx, fy, fz], n: 1 }]); osc.push([new THREE.TorusGeometry(.125, .022, 8, 20), '#d7dade', { p: [fx, fy, fz + .02], n: 1 }]); }
    else if (f.mono) faros.push([caja(.05, .03, .05), '#fff', { p: [s * .06, corte(f, 2.3, 3) + .01, 2.3] }]);
    else if (f.ancho) faros.push([caja(.16, .1, .16), '#fff', { p: [fx, fy, fz], r: [0, s * .3, 0] }]);
    else if (forma !== 'trasero') { const L = moderno ? .085 : .15, W = moderno ? .46 : .38, g = -s * (moderno ? .32 : .12), en = (dx, dy, dz) => [fx + s * dx, fy + dy * Math.cos(inc) - dz * Math.sin(inc), fz + dy * Math.sin(inc) + dz * Math.cos(inc)]; osc.push([caja(W, .05, L), '#0a0b0d', { p: en(0, .002, 0), r: [inc, g, 0] }]); if (moderno) { faros.push([caja(W * .94, .02, .022), '#fff', { p: en(0, .024, .022), r: [inc, g, 0] }]); for (const k of [-.13, 0, .13]) faros.push([caja(.07, .02, .03), '#fff', { p: en(k, .022, -.018 + k * Math.tan(.32)), r: [inc, g, 0] }]); } else { faros.push([bola(.055), '#fff', { p: en(-.1, .02, .005), s: [1, .5, 1], r: [inc, 0, 0], n: 1 }]); faros.push([caja(.2, .02, .09), '#fff', { p: en(.07, .022, -.005), r: [inc, g, 0] }]); } }
    if (forma === 'trasero') { pilotos.push([caja(.86, .035, .05), '#fff', { p: [s * .4, py, T[0] - .012] }]); faros.push([bola(.125), '#fff', { p: [s * .6, corte(f, 1.88, 3) - .035, 1.88], s: [1, .75, 1.15], n: 1 }]); osc.push([new THREE.TorusGeometry(.13, .016, 8, 22), '#d7dade', { p: [s * .6, corte(f, 1.88, 3) - .01, 1.9], r: [-.9, 0, 0], n: 1 }]); }
    else if (forma === 'berlineta') { for (const x of [.5, .74]) { pilotos.push([bola(.085), '#fff', { p: [s * x, py, T[0] - .005], s: [1, 1, .4], n: 1 }]); osc.push([new THREE.TorusGeometry(.095, .016, 8, 18), '#2a2d32', { p: [s * x, py, T[0] - .02], n: 1 }]); } }
    else if (forma === 'cuna') for (const [dx, dy, r] of [[-.14, 0, 0], [.08, .055, .5], [.08, -.055, -.5]]) pilotos.push([caja(.24, .03, .05), '#fff', { p: [s * (.62 + dx), py + dy, T[0] - .01], r: [0, 0, s * r] }]);
    else if (moderno) pilotos.push([caja(T1[5] * .72, .035, .05), '#fff', { p: [s * T1[5] * .46, py + .02, T[0] - .012] }], [caja(.05, .13, .05), '#fff', { p: [s * T1[5] * .8, py - .02, T[0] - .008] }]);
    else if (forma === 'muscle') osc.push([caja(.47, .15, .05), '#0a0b0d', { p: [px, py, T[0] + .005] }]); if (forma === 'muscle') for (const k of [0, 1, 2]) pilotos.push([caja(.11, .1, .05), '#fff', { p: [px + s * (k - 1) * .14, py, T[0] - .01] }]);
    else if (!moderno && forma !== 'trasero') { if (!f.ancho) osc.push([caja(forma === 'clasico' ? .2 : .46, .13, .05), '#0a0b0d', { p: [px, py, T[0] + .005] }]); pilotos.push([caja(f.ancho ? .2 : forma === 'clasico' ? .16 : .42, .09, .08), '#fff', { p: [px, py, T[0] - .01] }]); }
    luces.push(f.mono ? [s * .08, .4, 2.5, 1] : [fx, fy, fz + .16, 1], [px, py, T[0] - .12, 0]);
  }
  const R = f.w;
  const arcos = []; for (const z of f.eje) { let i = 0; while (i < f.b.length - 2 && f.b[i + 1][0] < z) i++; const a = f.b[i], b = f.b[i + 1], t = (z - a[0]) / (b[0] - a[0]), w = f.ancho ?? a[5] + (b[5] - a[5]) * t; if (!f.ancho) for (const s of [-1, 1]) pint.push([new THREE.CylinderGeometry(R + .125, R + .125, .34, 26, 1, false, 0, Math.PI), '#fff', { p: [s * (w - .165), R, z], r: [0, 0, Math.PI / 2], n: 1 }]), arcos.push([new THREE.CylinderGeometry(R + .075, R + .075, .3, 20, 1, false, -.5, Math.PI + 1), '#0b0c0e', { p: [s * (w - .13), R, z], r: [0, 0, Math.PI / 2] }]); f['w' + z] = w; }
  return (cache[forma] = { f, luces, casco, vidrio, pint: unir(pint), osc: unir(osc.concat(arcos)), faros: unir(faros), pilotos: unir(pilotos) });
}
const ruedasHechas = {};
/** Rueda según rin elegido, nivel de neumáticos (más ancha) y de frenos (disco y pinza). Se comparte entre autos. */
function rueda(R, rin, goma, freno) {
  const k = [R, rin, goma, freno].join(); if (ruedasHechas[k]) return ruedasHechas[k]; const E = { r: [0, 0, Math.PI / 2] }, w = .27 + goma * .022, col = ['#c4c8cd', '#e6eaee', '#5b6269', '#d9a62e', '#2b2f34', '#c9764a'][rin], cil = (r, l, n) => new THREE.CylinderGeometry(r, r, l, n);
  const q = w / 2, goma2 = new THREE.LatheGeometry([[.6, -q + .02], [.72, -q], [.9, -q + .008], [.975, -q + .035], [1, -q + .075], [1, 0], [1, q - .075], [.975, q - .035], [.9, q - .008], [.72, q], [.6, q - .02]].map(([r, y]) => new THREE.Vector2(r * R, y)), 30);
  const P = [[goma2, '#17181b', { ...E, n: 1 }], [cil(R * .68, w + .01, 14), '#1d2024', E], [cil(R * .16, w + .03, 8), '#d7dade', E]]; if (goma >= 3) P.push([cil(R * .9, w + .006, 20), '#f2c21b', E], [cil(R * .84, w + .008, 20), '#131417', E]);
  if (freno) P.push([cil(R * (.42 + freno * .035), w + .014, 18), '#8f969d', E]);
  const barra = (n, g, l = 1.26, giro = 0) => { for (let i = 0; i < n; i++) P.push([caja(w + .02, R * g, R * l), col, { r: [(i * Math.PI) / n + giro, 0, 0] }]); };
  if (rin === 1) { barra(9, .055); P.push([cil(R * .7, w + .004, 20), col, E]); } else if (rin === 2) { P.push([cil(R * .6, w + .018, 18), col, E]); barra(6, .06, 1.1); } else if (rin === 3) { barra(3, .2); P.push([cil(R * .73, w + .004, 20), col, E]); } else if (rin === 4) { barra(5, .2, 1.3); P.push([cil(R * .3, w + .016, 5), '#e0301e', E]); } else if (rin === 5) { P.push([cil(R * .72, w + .002, 20), '#3a3f45', E]); barra(4, .1, 1.3); barra(4, .1, 1.3, .22); } else barra(5, .15);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; P.push([caja(.012, .024, .024), '#0c0d0f', { p: [s * (w / 2 + .014), Math.sin(a) * R * .1, Math.cos(a) * R * .1] }]); }
  return (ruedasHechas[k] = unir(P));
}
const cinta = (pts) => { const v = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [d, c] = pts[i + 1]; v.push(...a, ...d, ...c, ...a, ...c, ...b, ...a, ...c, ...d, ...a, ...b, ...c); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; };
/** Piezas compradas en el taller: cada nivel se nota en el auto. Devuelve [las que van pintadas, las oscuras]. */
function piezas(forma, f, u, e, color) {
  const pint = [], osc = [], y = (z) => corte(f, z, 3), w = (z) => corte(f, z, 5), n = f.b.length, morro = f.b[n - 1], cola = f.b[0], carbon = '#1b1e22', c1 = f.c[1], c2 = f.c[2], cf = f.c[3], cap = (cf[0] + morro[0]) / 2 + .05;
  if (u.motor) { const z = f.atras || forma === 'proto' || BAJOS.includes(forma) ? f.c[0][0] - .05 : cap, a = .07 + u.motor * .035; osc.push([caja(.3 + u.motor * .07, a, .5 + u.motor * .05), carbon, { p: [0, y(z) + a / 2 - .01, z] }], [caja(.24 + u.motor * .06, a * .6, .03), '#000', { p: [0, y(z) + a / 2, z + .26 + u.motor * .025] }]); if (u.motor === 4 && forma !== 'electrico') for (const s of [-1, 1]) osc.push([new THREE.CylinderGeometry(.045, .045, .2, 8), '#d7dade', { p: [s * .13, y(z) + a + .06, z] }]); }
  if (u.turbo) { osc.push([caja(.42 + u.turbo * .1, .1 + u.turbo * .015, .05), '#b9c0c7', { p: [0, (morro[1] + morro[2]) / 2, morro[0] + .035] }]); if (u.turbo >= 3 && !f.atras) for (const s of [-1, 1]) osc.push([caja(.2, .025, .3), '#0c0d0f', { p: [s * .36, y(cap - .1) + .008, cap - .1] }]); }
  if (u.escape && forma !== 'electrico') { const r = .06 + u.escape * .013; for (const s of [-1, 1]) for (const x of u.escape >= 3 ? [.34, .54] : [.42]) osc.push([new THREE.CylinderGeometry(r, r, .24, 10), u.escape === 4 ? '#6f8fd8' : '#d7dade', { p: [s * Math.min(x, cola[4]), f.b[1][1] + .03, cola[0] - .05], r: [Math.PI / 2, 0, 0] }]); }
  if (u.aero) { osc.push([caja(morro[5] * 2 + .16, .035, .34), carbon, { p: [0, f.b[n - 2][1] - .03, morro[0] - .02] }]); if (u.aero >= 2 && !f.ancho) for (const s of [-1, 1]) osc.push([caja(.12, .06, f.eje[0] - f.eje[1] - .95), carbon, { p: [s * (w(0) - .01), f.b[3][1] + .02, .04] }]);
    if (u.aero >= 3) { const alto = u.aero === 4 ? .5 : .34, z = cola[0] + .16, b = y(z) + (f.mono ? .5 : ['tuner', 'rally', 'gt', 'proto', 'formula', 'trasero', ...BAJOS].includes(forma) ? .3 : 0) + alto; pint.push([caja(1.5 + u.aero * .06, .04, .34), '#fff', { p: [0, b, z], r: [-.16, 0, 0] }]); if (u.aero === 4) pint.push([caja(1.6, .03, .18), '#fff', { p: [0, b + .13, z - .14], r: [-.4, 0, 0] }]); for (const s of [-1, 1]) osc.push([caja(.04, alto + .3, .16), carbon, { p: [s * .5, b - (alto + .3) / 2, z] }], [caja(.03, .26, .42), carbon, { p: [s * (.75 + u.aero * .03), b + .04, z - .04] }]); }
    if (u.aero === 4 && !f.ancho) for (const s of [-1, 1]) osc.push([caja(.2, .02, .24), carbon, { p: [s * (w(morro[0] - .3) + .06), .42, morro[0] - .32], r: [-.25, 0, s * .25] }]); }
  const lamina = (z0, z1, k, alza) => { const N = 16, P = []; for (let i = 0; i <= N; i++) { const z = z0 + ((z1 - z0) * i) / N, a = corte(f, z, 6) * .9 * k; P.push([[-a, y(z) + alza, z], [a, y(z) + alza, z]]); } return cinta(P); };
  if (u.peso >= 1 && !f.ancho) osc.push([lamina(cf[0] + .06, f.b[n - 2][0] - .05, .82, .006), carbon]); if (u.peso >= 3 && !f.sinTecho) osc.push([cinta([[[-c1[4] * .9, c1[3] + .042, c1[0]], [c1[4] * .9, c1[3] + .042, c1[0]]], [[-c2[4] * .9, c2[3] + .042, c2[0]], [c2[4] * .9, c2[3] + .042, c2[0]]]]), carbon]);
  const k = new THREE.Color(color), clara = k.r * .3 + k.g * .59 + k.b * .11 > .35, tono = clara ? '#14171a' : '#f4f6f8';
  if (e.franja === 1 || e.franja === 2) for (const [a, b] of e.franja === 1 ? [[-.27, -.09], [.09, .27]] : [[-.2, .2]]) {
    const tira = (z0, z1) => { const P = []; for (let i = 0; i <= 18; i++) { const z = z0 + ((z1 - z0) * i) / 18, m = corte(f, z, 6) * .88; P.push([[Math.max(a, -m), y(z) + .012, z], [Math.min(b, m), y(z) + .012, z]]); } osc.push([cinta(P), tono]); }; tira(cf[0] + .02, morro[0] - .05); if (f.c[0][0] - cola[0] > .15) tira(cola[0] + .05, f.c[0][0] - .02); if (!f.sinTecho) osc.push([cinta([[[a, c1[3] + .05, c1[0] - .05], [b, c1[3] + .05, c1[0] - .05]], [[a, c2[3] + .05, c2[0] + .05], [b, c2[3] + .05, c2[0] + .05]]]), tono]);
  }
  if (e.franja === 3) for (const s of [-1, 1]) { const P = []; for (const r of f.b.slice(1, n - 1)) P.push([[s * (r[5] + .01), r[2] - .075, r[0]], [s * (r[5] + .01), r[2] + .02, r[0]]]); osc.push([cinta(P), tono]); }
  return [pint, osc];
}
function adorno(f, i) {
  const a = f.c[1], b = f.c[2], z = f.sinTecho ? f.b[1][0] + .1 : (a[0] + b[0]) / 2, y = f.sinTecho ? corte(f, z, 3) - .01 : Math.max(a[3], b[3]) + .03, P = [], oro = '#f0b72a';
  if (i === 1) P.push([new THREE.CylinderGeometry(.012, .012, .62, 6), '#d7dade', { p: [0, y + .3, z - .2] }], [caja(.012, .2, .34), '#e0301e', { p: [0, y + .5, z - .38] }], [new THREE.SphereGeometry(.03, 8, 6), oro, { p: [0, y + .62, z - .2] }]);
  if (i === 2) P.push([loft([[-.3, .03], [-.12, .26], [.02, .2], [.3, .02]].map(([d, h]) => [[-.03, y - .02, z + d], [.03, y - .02, z + d], [.008, y + h, z + d - .12], [-.008, y + h, z + d - .12]])), '#1b1e22']);
  if (i === 3) for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const t = k / 5; P.push([new THREE.SphereGeometry(.075 - t * .055, 10, 8), k > 3 ? '#fff6e0' : '#d9c7a0', { p: [s * (.22 + Math.sin(t * 1.7) * .2), y + .02 + t * .3, z + t * .1], s: [1, 1.35, 1], n: 1 }]); }
  if (i === 4) { P.push([new THREE.CylinderGeometry(.19, .16, .12, 20), oro, { p: [0, y + .06, z], n: 1 }]); for (let k = 0; k < 7; k++) { const g = (k / 7) * 6.283, q = [Math.sin(g) * .17, y + .19, z + Math.cos(g) * .17]; P.push([new THREE.ConeGeometry(.045, .16, 6), oro, { p: q }], [new THREE.SphereGeometry(.026, 8, 6), k % 2 ? '#e0301e' : '#39b8ff', { p: [q[0], q[1] + .09, q[2]], n: 1 }]); } }
  return P;
}
const malla = (filas, uv) => { const v = [], t = [], idx = [], n = filas[0].length; filas.forEach((a, i) => a.forEach((p, k) => { v.push(...p); t.push(...uv(i / (filas.length - 1), k / (n - 1))); })); for (let i = 0; i < filas.length - 1; i++) for (let k = 0; k < n - 1; k++) { const a = i * n + k; idx.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
/** Costado entre las ruedas, siguiendo la curva de la carrocería; el frente del auto queda a la izquierda del dibujo. */
function pielLado(f, s) { const z0 = f.eje[1] + f.w + .17, z1 = f.eje[0] - f.w - .17, F = []; for (let i = 0; i <= 24; i++) { const z = z0 + ((z1 - z0) * i) / 24, c = contorno(f, z).slice(2, 9), y0 = c[0][1], h = c[6][1] - y0; F.push(c.map(([x, y]) => [s * (x + .009), y0 + (y - y0), z, h])); } return malla(F.map((a) => a.map((p) => p.slice(0, 3))), (u, k) => [1 - u, k]); }
function pielCapo(f) { const n = f.b.length, z0 = f.c[3][0] + .06, z1 = f.b[n - 2][0] - .02, F = [], a = Math.min(.46, (z1 - z0) * .5, corte(f, (z0 + z1) / 2, 6) * .95); const m = (z0 + z1) / 2, L = Math.min((z1 - z0) / 2, a); for (let i = 0; i <= 14; i++) { const z = m - L + (2 * L * i) / 14; const b = Math.min(a, corte(f, z, 6) * .97); F.push([-1, -.5, 0, .5, 1].map((k) => [k * b, corte(f, z, 3) + .018, z])); } return malla(F, (u, k) => [k, 1 - u]); }
let sombraTex, neonTex, haloTex; const borron = {};
const mancha = (c, w, h, blanco) => { const d = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = Math.abs(x / w - .5) * 2, v = Math.abs(y / h - .5) * 2, q = blanco ? (Math.max(0, 1 - u * u) * Math.max(0, 1 - v * v)) ** 1.4 * 1.3 : Math.max(0, 1 - Math.pow(u, 4)) * Math.max(0, 1 - Math.pow(v, 6)), i = (y * w + x) * 4; if (blanco) d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; d.data[i + 3] = 170 * q; } c.putImageData(d, 0, 0); };
/** kit: { ups, estilo } con lo comprado en el taller; sin kit, el auto sale de fábrica. */
export function crearModelo(forma, color, num, kit = {}) {
  const ups = limpiarUps(kit.ups), est = limpiarEstilo(kit.estilo), geos = [];
  const P = partes(forma), f = P.f, g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);
  const pintura = new THREE.MeshPhysicalMaterial({ color, metalness: 0.32, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.1, envMapIntensity: 0.7, ...[{}, { roughness: .82, metalness: .05, clearcoat: 0, envMapIntensity: .35 }, { roughness: .32, metalness: .8, clearcoat: .8, envMapIntensity: 1.1 }, { roughness: .24, metalness: .45, iridescence: 1, iridescenceIOR: 1.9, clearcoat: 1, envMapIntensity: 1 }, { roughness: .07, metalness: 1, clearcoat: 1, envMapIntensity: 1.5 }][est.acabado] });
  const mate = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.2 });
  const vid = new THREE.MeshStandardMaterial({ color: ['#33444f', '#0b0d10', '#2f7fe0', '#e0a93a'][est.vidrio], roughness: 0.05, metalness: 0.95, envMapIntensity: 1.5 });
  const add = (geo, mat, p = cuerpo) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; p.add(m); return m; };
  add(P.casco, pintura); add(P.pint, pintura); add(P.vidrio, vid); add(P.osc, mate);
  piezas(forma, f, ups, est, color).forEach((l, i) => { if (l.length) { const q = unir(l); geos.push(q); add(q, i ? mate : pintura); } });
  const luzF = extraDe(est, 'luces'), mf = new THREE.MeshStandardMaterial({ color: luzF || '#fff', emissive: luzF || '#fff1cf', emissiveIntensity: 1.2 }), mp = new THREE.MeshStandardMaterial({ color: '#7a0d08', emissive: '#ff2010', emissiveIntensity: 0.5 });
  add(P.faros, mf); add(P.pilotos, mp);
  // dorsal: puertas y techo
  const dor = lienzo(128, 128, (c) => {
    const e = est.numero, claro = (c.fillStyle = color, parseInt(c.fillStyle.slice(1, 3), 16) * .3 + parseInt(c.fillStyle.slice(3, 5), 16) * .59 + parseInt(c.fillStyle.slice(5, 7), 16) * .11 > 120); if (e === 4) return;
    c.fillStyle = e === 1 ? '#111418' : '#fff'; c.beginPath(); if (e === 0) { c.arc(64, 64, 60, 0, 7); c.fill(); } else if (e === 1) { c.roundRect(6, 14, 116, 100, 14); c.fill(); } else if (e === 3) { c.moveTo(8, 10); c.lineTo(120, 10); c.lineTo(120, 70); c.quadraticCurveTo(112, 104, 64, 124); c.quadraticCurveTo(16, 104, 8, 70); c.closePath(); c.fill(); c.lineWidth = 6; c.strokeStyle = '#111418'; c.stroke(); }
    c.fillStyle = e === 1 || (e === 2 && !claro) ? '#fff' : '#111418'; c.font = `700 ${e === 2 ? 104 : e === 3 ? 66 : 74}px Bahnschrift, "Arial Narrow", Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(num, 64, e === 3 ? 60 : 69, 104);
  }, { repetir: false });
  const md = new THREE.MeshStandardMaterial({ map: dor, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 });
  const m3 = f.b[3], m2 = f.b[2], lado = (m2[5] + m3[5]) / 2; for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(.52, .52), md); d.position.set(s * (f.mono ? Math.max(...[-.75, -.5, -.25, 0].map((z) => corte(f, z, 5))) + .02 : lado + .012), (m3[1] + m3[3]) / 2 + .03, f.mono ? -.5 : BAJOS.includes(forma) ? .1 : -.15); d.rotation.y = (s * Math.PI) / 2; cuerpo.add(d); }
  if (forma !== 'proto' && !f.sinTecho) { const c1 = f.c[1], c2 = f.c[2], d = new THREE.Mesh(new THREE.PlaneGeometry(.62, .62), md), z = (c1[0] + c2[0]) / 2; d.position.set(0, Math.max(c1[3], c2[3]) + .056, z); d.rotation.set(-Math.PI / 2, 0, Math.PI); cuerpo.add(d); }
  // pegatinas y adorno
  const mPeg = [], peg = (tipo, i, geo) => { const m = new THREE.MeshStandardMaterial({ map: texturaPegatina(tipo, i, extraDe(est, 'tinta'), color), transparent: true, roughness: .35, metalness: .1, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }); const q = new THREE.Mesh(geo, m); q.renderOrder = 1; cuerpo.add(q); geos.push(geo); mPeg.push(m); };
  if (est.lado) for (const s of [-1, 1]) peg('lado', est.lado, pielLado(f, s)); if (est.capo) peg('capo', est.capo, pielCapo(f));
  if (est.adorno) { const l = adorno(f, est.adorno), q = unir(l); geos.push(q); add(q, mate); }
  const baja = f.ancho ? 0 : ups.suspension * .014, geoRueda = rueda(f.w, est.rin, ups.llantas, ups.frenos);
  const ruedas = []; for (const [i, z] of f.eje.entries()) for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(s * (f['w' + z] - .08), f.w, z); const r = add(geoRueda, mate, piv); g.add(piv); ruedas.push({ piv, r, del: i === 0, lado: s, y0: f.w, alto: 0 }); }
  // rin borroso a alta velocidad
  const mb = new THREE.MeshBasicMaterial({ color: '#7f868d', transparent: true, opacity: 0, depthWrite: false }), gb = (borron[f.w + '/' + ups.llantas] ||= new THREE.CylinderGeometry(f.w * .66, f.w * .66, .27 + ups.llantas * .022 + .05, 24).rotateZ(Math.PI / 2)); for (const r of ruedas) { r.b = new THREE.Mesh(gb, mb); r.b.visible = false; r.piv.add(r.b); }
  // resplandor de faros y luces de freno
  haloTex ||= lienzo(64, 64, (c) => { const q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(.25, 'rgba(255,255,255,.4)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); }, { repetir: false });
  const halo = (color) => new THREE.SpriteMaterial({ map: haloTex, color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), hf = halo(luzF || '#ffe9c4'), hp = halo('#ff2a14'), brillos = [];
  for (const [x, y, z, del] of P.luces) { const s = new THREE.Sprite(del ? hf : hp); s.position.set(x, y, z); s.scale.setScalar(del ? 1.1 : .95); s.visible = false; cuerpo.add(s); brillos.push(s); }
  const fuego = []; const mfu = new THREE.MeshBasicMaterial({ color: ['#6fc8ff', '#5fb4ff', '#6f8cff', '#a071ff', '#ff62d8'][ups.nitro], transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(.1 + ups.nitro * .012, 1 + ups.nitro * .12, 8, 1, true), mfu); c.rotation.x = -Math.PI / 2; c.position.set(s * .42, f.b[0][1] + .02, f.b[0][0] - .55); c.visible = false; cuerpo.add(c); fuego.push(c); }
  sombraTex ||= lienzo(64, 128, (c, w, h) => mancha(c, w, h, false), { repetir: false });
  const so = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 5.1), new THREE.MeshBasicMaterial({ map: sombraTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); so.rotation.x = -Math.PI / 2; so.position.y = 0.03; g.add(so);
  const luz = extraDe(est, 'neon'); let mn = null; if (luz) { neonTex ||= lienzo(64, 128, (c, w, h) => mancha(c, w, h, true), { repetir: false }); mn = new THREE.MeshBasicMaterial({ map: neonTex, color: luz, transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -6 }); const pl = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 7), mn); pl.rotation.x = -Math.PI / 2; pl.position.y = .045; pl.renderOrder = 2; g.add(pl); mn.userData.malla = pl; geos.push(pl.geometry); }
  g.userData = { haloF: hf, haloP: hp, brillos, borron: mb, sombra: so, neon: mn, baja, geos, cuerpo, ruedas, fuego, pilotos: mp, faros: mf, pintura, radio: f.w, giro: 0, mats: [hf, hp, mb, pintura, mate, vid, mf, mp, md, mfu, so.material, ...(mn ? [mn] : []), ...mPeg], dor };
  cuerpo.position.y = -baja;
  return g;
}
/** Libera los materiales propios; las geometrías y la sombra se comparten entre autos. */
export function liberarModelo(g) { g.userData.mats.forEach((m) => m.dispose()); g.userData.geos.forEach((q) => q.dispose()); g.userData.dor.dispose(); g.removeFromParent(); }
