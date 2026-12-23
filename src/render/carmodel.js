import { THREE, unir, lienzo } from './util.js';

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
};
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
  const f = F[forma], anillo = ([z, y0, y1, y2, w0, w1, w2]) => [[-w0, y0, z], [w0, y0, z], [w1, y1, z], [w2 + (w1 - w2) * .35, y1 + (y2 - y1) * .7, z], [w2 * .9, y2, z], [-w2 * .9, y2, z], [-w2 - (w1 - w2) * .35, y1 + (y2 - y1) * .7, z], [-w1, y1, z]];
  const casco = loft(f.b.map(anillo));
  const vidrio = loft(f.c.map(([z, y0, w0, y1, w1]) => [[-w0, y0, z], [w0, y0, z], [w1, y1, z], [-w1, y1, z]]));
  const [, , ct, cf] = f.c, c1 = f.c[1]; // techo y pilares
  const techo = [[loft([[c1[0] - .06, c1], [ct[0] + .06, ct]].map(([z, q]) => [[-q[4] - .02, q[3] - .02, z], [q[4] + .02, q[3] - .02, z], [q[4] * .93, q[3] + .035, z], [-q[4] * .93, q[3] + .035, z]])), '#fff']];
  for (const s of [-1, 1]) for (const [a, b] of [[ct, cf], [c1, f.c[0]]]) {
    const p = new THREE.Vector3(s * a[4], a[3], a[0]), q = new THREE.Vector3(s * b[4], b[3] - .02, b[0]), d = q.clone().sub(p), L = d.length(), g = caja(.07, .05, L); g.lookAt(d); g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); techo.push([g, '#fff']);
  }
  const N = f.b[f.b.length - 1], N1 = f.b[f.b.length - 2], T = f.b[0], T1 = f.b[1], osc = [], pint = techo;
  osc.push([caja(N1[5] * 2.02, .05, .5), '#15171a', { p: [0, N1[1] - .02, N1[0] + .02] }], [caja(1.1, .12, .06), '#0c0d0f', { p: [0, (N[1] + N[2]) / 2, N[0] + .005] }], [caja(1.3, .16, .1), '#15171a', { p: [0, T[1] - .02, T[0] + .04] }]);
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
  if (forma === 'proto') { ala(1.12, -2.22, 1.9, .34); pint.push([caja(.05, .42, 1.3), '#fff', { p: [0, .98, -1.5] }]); }
  const faros = [], pilotos = [];
  for (const s of [-1, 1]) {
    faros.push([caja(.36, .1, .16), '#fff', { p: [s * N1[5] * .72, N1[2] + .1, N1[0] + .06], r: [0, s * .3, 0] }]);
    pilotos.push([caja(.42, .09, .08), '#fff', { p: [s * T1[5] * .62, (T[2] + T[3]) / 2 + .02, T[0] - .01] }]);
  }
  const R = f.w, llanta = [[new THREE.CylinderGeometry(R, R, .27, 20), '#131417', { r: [0, 0, Math.PI / 2] }], [new THREE.CylinderGeometry(R * .68, R * .68, .28, 14), '#2a2d32', { r: [0, 0, Math.PI / 2] }], [new THREE.CylinderGeometry(R * .16, R * .16, .3, 8), '#d7dade', { r: [0, 0, Math.PI / 2] }]];
  for (let i = 0; i < 5; i++) llanta.push([caja(.29, R * .15, R * 1.26), '#c4c8cd', { r: [(i * Math.PI) / 5, 0, 0] }]);
  const arcos = []; for (const z of f.eje) { let i = 0; while (i < f.b.length - 2 && f.b[i + 1][0] < z) i++; const a = f.b[i], b = f.b[i + 1], t = (z - a[0]) / (b[0] - a[0]), w = a[5] + (b[5] - a[5]) * t; for (const s of [-1, 1]) pint.push([new THREE.CylinderGeometry(R + .13, R + .13, .34, 14, 1, false, 0, Math.PI), '#fff', { p: [s * (w - .165), R, z], r: [0, 0, Math.PI / 2] }]), arcos.push([new THREE.CylinderGeometry(R + .075, R + .075, .3, 20, 1, false, -.5, Math.PI + 1), '#0b0c0e', { p: [s * (w - .13), R, z], r: [0, 0, Math.PI / 2] }]); f['w' + z] = w; }
  return (cache[forma] = { f, casco, vidrio, pint: unir(pint), osc: unir(osc.concat(arcos)), faros: unir(faros), pilotos: unir(pilotos), llanta: unir(llanta) });
}
let sombraTex;
export function crearModelo(forma, color, num) {
  const P = partes(forma), f = P.f, g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);
  const pintura = new THREE.MeshPhysicalMaterial({ color, metalness: 0.25, roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.15, flatShading: true });
  const mate = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.2 });
  const vid = new THREE.MeshStandardMaterial({ color: '#0d1319', roughness: 0.08, metalness: 0.6, flatShading: true });
  const add = (geo, mat, p = cuerpo) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; p.add(m); return m; };
  add(P.casco, pintura); add(P.pint, pintura); add(P.vidrio, vid); add(P.osc, mate);
  const mf = new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff1cf', emissiveIntensity: 1.2 }), mp = new THREE.MeshStandardMaterial({ color: '#7a0d08', emissive: '#ff2010', emissiveIntensity: 0.5 });
  add(P.faros, mf); add(P.pilotos, mp);
  // dorsal: puertas y techo
  const dor = lienzo(128, 128, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.fillStyle = '#111418'; c.font = '700 74px Bahnschrift, "Arial Narrow", Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(num, 64, 69, 104); }, { repetir: false });
  const md = new THREE.MeshStandardMaterial({ map: dor, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 });
  const m3 = f.b[3], m2 = f.b[2], lado = (m2[5] + m3[5]) / 2; for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(.52, .52), md); d.position.set(s * (lado + .012), (m3[1] + m3[3]) / 2 + .03, -.15); d.rotation.y = (s * Math.PI) / 2; cuerpo.add(d); }
  if (forma !== 'proto') { const c1 = f.c[1], c2 = f.c[2], d = new THREE.Mesh(new THREE.PlaneGeometry(.62, .62), md), z = (c1[0] + c2[0]) / 2; d.position.set(0, Math.max(c1[3], c2[3]) + .042, z); d.rotation.set(-Math.PI / 2, 0, Math.PI); cuerpo.add(d); }
  const ruedas = []; for (const [i, z] of f.eje.entries()) for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(s * (f['w' + z] - .08), f.w, z); const r = add(P.llanta, mate, piv); g.add(piv); ruedas.push({ piv, r, del: i === 0 }); }
  const fuego = []; const mfu = new THREE.MeshBasicMaterial({ color: '#6fc8ff', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(.1, 1, 8, 1, true), mfu); c.rotation.x = -Math.PI / 2; c.position.set(s * .42, f.b[0][1] + .02, f.b[0][0] - .55); c.visible = false; cuerpo.add(c); fuego.push(c); }
  sombraTex ||= lienzo(64, 128, (c, w, h) => { const d = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = Math.abs(x / w - .5) * 2, v = Math.abs(y / h - .5) * 2, q = Math.max(0, 1 - Math.pow(u, 4)) * Math.max(0, 1 - Math.pow(v, 6)); d.data[(y * w + x) * 4 + 3] = 170 * q; } c.putImageData(d, 0, 0); }, { repetir: false });
  const so = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 5.1), new THREE.MeshBasicMaterial({ map: sombraTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); so.rotation.x = -Math.PI / 2; so.position.y = 0.03; g.add(so);
  g.userData = { cuerpo, ruedas, fuego, pilotos: mp, faros: mf, pintura, radio: f.w, giro: 0, mats: [pintura, mate, vid, mf, mp, md, mfu, so.material], dor };
  return g;
}
/** Libera los materiales propios; las geometrías y la sombra se comparten entre autos. */
export function liberarModelo(g) { g.userData.mats.forEach((m) => m.dispose()); g.userData.dor.dispose(); g.removeFromParent(); }
