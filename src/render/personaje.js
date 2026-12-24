// Personajes articulados hechos con formas simples: cadera, torso, cabeza, brazos y piernas que giran por separado.
import { THREE } from './util.js';
import { personajeById, limpiarPers, PRENDAS } from '../data/personajes.js';
const OP = (id, i) => PRENDAS.find((s) => s.id === id).op[i];
export function crearPersonaje(d) {
  d = limpiarPers(d); const C = personajeById(d.id), v = d.viste, G = new THREE.Group(), mats = [], geos = [];
  const mat = (color, rough = .6, metal = 0, extra) => { const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra }); mats.push(m); return m; };
  const met = v.traje >= 6, colT = OP('traje', v.traje)[2] || C.traje, traje = mat(colT, met ? .25 : .62, met ? .9 : 0), piel = mat(C.piel, C.tipo === 'robot' ? .3 : .62, C.tipo === 'robot' ? .75 : 0), pelo = mat(C.pelo, .8), osc = mat('#15181b', .5), claro = mat('#f4f6f8', .5), oro = mat('#f0b72a', .25, .9), am = mat('#ffd21f', .5);
  const M = (geo, m, p, padre = G, r, s) => { geos.push(geo); const q = new THREE.Mesh(geo, m); q.castShadow = true; if (p) q.position.set(...p); if (r) q.rotation.set(...r); if (s) q.scale.set(...s); padre.add(q); return q; }, grupo = (padre, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); padre.add(g); return g; };
  const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 5, 14), esf = (r, a = 22, b = 16) => new THREE.SphereGeometry(r, a, b), caja = (x, y, z) => new THREE.BoxGeometry(x, y, z), cil = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n), W = C.ancho;
  const cadera = grupo(G, 0, .84, 0), torso = grupo(cadera, 0, .04, 0);
  // torso del traje de carreras: cierre, cinturón y franjas
  M(cap(.19, .3), traje, [0, .27, 0], torso, null, [W, 1, .78]); M(cil(.19, .19, .06), osc, [0, .05, 0], torso, null, [W, 1, .8]); M(caja(.02, .34, .02), claro, [0, .3, .148], torso); for (const s of [-1, 1]) M(caja(.045, .3, .02), claro, [s * .1 * W, .32, .14], torso, [0, s * .35, 0]); M(caja(.1, .05, .02), am, [.1 * W, .42, .148], torso, [0, .35, 0]);
  if (C.tipo === 'calaca') for (let i = 0; i < 3; i++) M(new THREE.TorusGeometry(.12 - i * .012, .011, 6, 18, Math.PI), claro, [0, .36 - i * .075, .055], torso, [Math.PI / 2 - .2, 0, 0], [W, 1, 1]);
  if (C.tipo === 'robot') M(cil(.06, .06, .03), mat('#39b8ff', .3, 0, { emissive: '#39b8ff', emissiveIntensity: 1.6 }), [0, .3, .15], torso, [Math.PI / 2, 0, 0]);
  M(cil(.07, .08, .1), C.tipo === 'robot' ? osc : piel, [0, .56, 0], torso);
  // cabeza
  const cab = grupo(torso, 0, .62, 0); let ojos = [], alto = .33;
  if (C.tipo === 'robot') { M(new THREE.CapsuleGeometry(.17, .08, 4, 6), piel, [0, .16, 0], cab, [0, Math.PI / 6, 0]); M(caja(.27, .13, .06), osc, [0, .19, .14], cab); M(cil(.01, .01, .13, 6), piel, [0, .42, 0], cab); M(esf(.03), mat('#ff5a43', .4, 0, { emissive: '#ff3020', emissiveIntensity: 1.2 }), [0, .5, 0], cab); alto = .37; }
  else M(esf(.2, 28, 22), piel, [0, .17, 0], cab, null, C.tipo === 'rex' ? [1, 1, 1.02] : [.95, 1.08, .96]);
  const zO = C.tipo === 'robot' ? .172 : .178, blanco = C.tipo === 'robot' ? mat('#8fe3ff', .3, 0, { emissive: '#39b8ff', emissiveIntensity: 1.8 }) : claro;
  for (const s of [-1, 1]) { const o = grupo(cab, s * .072, .205, zO); if (C.tipo === 'calaca') M(esf(.047), osc, [0, 0, -.012], o, null, [1, 1.1, .5]); else { M(esf(.034), blanco, [0, 0, -.008], o, null, [1, 1.2, .5]); if (C.tipo !== 'robot') M(esf(.018), osc, [0, 0, .008], o, null, [1, 1.25, .5]); } ojos.push(o); if (C.tipo === 'humano') { M(caja(.062, .014, .02), pelo, [s * .074, .262, .172], cab, [0, 0, s * -.12]); M(esf(.036), piel, [s * .19, .17, 0], cab, null, [.5, 1, .8]); } }
  if (C.tipo === 'humano') M(esf(.026), piel, [0, .155, .195], cab); if (C.tipo === 'calaca') M(new THREE.ConeGeometry(.022, .04, 3), osc, [0, .145, .186], cab);
  if (C.tipo === 'gato') { for (const s of [-1, 1]) { M(new THREE.ConeGeometry(.065, .14, 4), piel, [s * .115, .4, 0], cab, [0, Math.PI / 4, -s * .25]); for (const k of [-1, 0, 1]) M(caja(.12, .005, .005), claro, [s * .16, .125 + k * .02, .17], cab, [0, s * -.4, s * k * .16]); } M(esf(.075), pelo, [0, .105, .15], cab, null, [1.15, .75, .7]); M(esf(.018), mat('#ff8fa8'), [0, .145, .205], cab); }
  if (C.tipo === 'rex') { M(esf(.13), piel, [0, .1, .16], cab, null, [1.1, .7, 1.15]); for (const s of [-1, 1]) M(esf(.014), osc, [s * .04, .155, .285], cab); for (let i = 0; i < 4; i++) M(new THREE.ConeGeometry(.04, .1, 4), pelo, [0, .37 - i * .1, -.09 - i * .035], cab, [-.5 - i * .35, 0, 0]); M(new THREE.ConeGeometry(.12, .6, 12), piel, [0, -.02, -.34], cadera, [-1.95, 0, 0]); for (const o of ojos) o.position.z = .172; }
  // boca: una media luna que se abre con la alegría
  const zB = { gato: .205, rex: .305, robot: .172 }[C.tipo] || .183, yB = { gato: .082, rex: .075, robot: .085 }[C.tipo] || .1, boca = grupo(cab, 0, yB, zB); const media = new THREE.CircleGeometry(.062, 20, Math.PI, Math.PI); M(media, C.tipo === 'robot' ? blanco : mat('#5a1512', .8), [0, .012, 0], boca); if (C.tipo !== 'robot') M(caja(.1, .013, .004), claro, [0, .006, .003], boca); const linea = M(new THREE.TorusGeometry(.055, .008, 6, 18, Math.PI * .8), C.tipo === 'robot' ? blanco : mat('#5a1512', .8), [0, .045, -.002], cab, [0, 0, Math.PI * 1.1]); linea.position.set(0, yB + .045, zB);
  if (C.bigote) for (const s of [-1, 1]) M(cap(.024, .06), pelo, [s * .046, .125, .19], cab, [0, 0, s * 1.25]);
  // pelo
  const conCasco = v.cabeza === 3, tapa = [1, 4, 5].includes(v.cabeza);
  if (!conCasco) { const casq = () => M(new THREE.SphereGeometry(.212, 24, 14, 0, 6.283, 0, 1.45), pelo, [0, .185, -.012], cab, [-.28, 0, 0], [.97, 1.08, 1]);
    if (C.corte === 'corto') casq(); if (C.corte === 'cola') { casq(); M(cap(.055, .2), pelo, [0, .12, -.235], cab, [.35, 0, 0]); M(esf(.05), am, [0, .24, -.21], cab, null, [1, .6, 1]); for (const k of [-1, 1]) M(cap(.032, .2), pelo, [k * .185, .09, .02], cab, [0, 0, k * .1]); } if (C.corte === 'puntas') { casq(); if (!tapa) for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283, r = i % 3 ? .12 : .04; M(new THREE.ConeGeometry(.055, .19, 6), pelo, [Math.sin(a) * r, .385, Math.cos(a) * r - .02], cab, [Math.cos(a) * .55, 0, -Math.sin(a) * .55]); } } if (C.corte === 'afro') M(esf(.285), pelo, [0, tapa ? .2 : .26, -.075], cab, null, tapa ? [1, .8, .9] : [1, .95, .9]); if (C.corte === 'calvo') M(new THREE.TorusGeometry(.178, .038, 8, 20, Math.PI), pelo, [0, .15, -.01], cab, [Math.PI / 2, 0, Math.PI], [1, 1, 1.5]); }
  // cabeza: prendas
  const y0 = alto; if (v.cabeza === 1) { M(new THREE.SphereGeometry(.222, 22, 10, 0, 6.283, 0, 1.5), traje, [0, y0 - .125, -.005], cab, null, [1, .95, 1]); M(cil(.15, .15, .018), traje, [0, y0 - .11, .17], cab, [.12, 0, 0], [1, 1, 1.05]); M(esf(.02), claro, [0, y0 + .087, 0], cab); }
  if (v.cabeza === 2) { M(new THREE.TorusGeometry(.225, .02, 8, 24, Math.PI), osc, [0, .18, 0], cab); for (const s of [-1, 1]) { M(cil(.075, .075, .06), osc, [s * .215, .17, 0], cab, [0, 0, Math.PI / 2]); M(cil(.045, .045, .066), am, [s * .217, .17, 0], cab, [0, 0, Math.PI / 2]); } }
  if (conCasco) { M(new THREE.SphereGeometry(.262, 26, 18, 0, 6.283, 0, 1.12), traje, [0, .18, -.01], cab); M(new THREE.SphereGeometry(.258, 28, 18, Math.PI / 2 + .74, 6.283 - 1.48, .9, 1.5), Object.assign(traje, { side: THREE.DoubleSide }), [0, .18, -.01], cab); M(new THREE.TorusGeometry(.262, .012, 6, 28), am, [0, .295, -.01], cab, [Math.PI / 2, 0, 0], [.9, .9, 1]); }
  if (v.cabeza === 4) { M(cil(.35, .35, .02, 28), mat('#8a5a2b', .9), [0, y0 - .03, 0], cab, [-.06, 0, 0]); M(cil(.15, .2, .19), mat('#8a5a2b', .9), [0, y0 + .06, 0], cab); M(cil(.202, .206, .045), osc, [0, y0 - .005, 0], cab); }
  if (v.cabeza === 5) { M(new THREE.CylinderGeometry(.185, .165, .09, 22, 1, true), Object.assign(oro, { side: THREE.DoubleSide }), [0, y0 + .02, 0], cab); for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; M(new THREE.ConeGeometry(.045, .12, 5), oro, [Math.sin(a) * .178, y0 + .11, Math.cos(a) * .178], cab); M(esf(.018, 8, 6), i % 2 ? mat('#e0301e', .3) : mat('#39b8ff', .3), [Math.sin(a) * .18, y0 + .18, Math.cos(a) * .18], cab); } }
  const zL = C.tipo === 'robot' ? .195 : .205; if (v.cara) { const vid = mat(['', '#0b0d10', '#e0932a', '#ff4fa3'][v.cara], .12, .6); for (const s of [-1, 1]) { if (v.cara === 3) { const e = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 + Math.PI / 2, r = i % 2 ? .036 : .078; e[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } M(new THREE.ExtrudeGeometry(e, { depth: .012, bevelEnabled: false }), vid, [s * .078, .205, zL - .005], cab); } else M(v.cara === 1 ? caja(.105, .068, .022) : cil(.058, .05, .022), vid, [s * .072, .203, zL], cab, v.cara === 1 ? [0, s * .2, 0] : [Math.PI / 2, 0, 0]); M(caja(.012, .014, .2), osc, [s * .178, .215, .1], cab, [0, s * .16, 0]); } M(caja(.05, .012, .014), osc, [0, .215, zL + .004], cab); }
  // brazos y piernas
  const brazo = (s) => { const h = grupo(torso, s * .205 * W, .45, 0), corto = C.tipo === 'rex' ? .72 : 1; M(esf(.082), traje, null, h); M(cap(.058, .17 * corto), traje, [0, -.13 * corto, 0], h); const c = grupo(h, 0, -.27 * corto, 0); M(cap(.05, .15 * corto), traje, [0, -.11 * corto, 0], c); M(cil(.056, .056, .03), claro, [0, -.18 * corto, 0], c); const m = grupo(c, 0, -.25 * corto, 0); M(esf(.066), C.tipo === 'humano' ? osc : piel, null, m); M(cap(.02, .035), C.tipo === 'humano' ? osc : piel, [-s * .035, .0, .04], m, [1, 0, 0]); return { h, c, m }; };
  const pierna = (s) => { const h = grupo(cadera, s * .1 * W, 0, 0); M(cap(.078, .24), traje, [0, -.18, 0], h); const c = grupo(h, 0, -.39, 0); M(cap(.064, .22), traje, [0, -.17, 0], c); M(caja(.13, .1, .24), osc, [0, -.4, .045], c); M(caja(.134, .026, .25), claro, [0, -.437, .045], c); return { h, c }; };
  const B = [brazo(1), brazo(-1)], L = [pierna(1), pierna(-1)];
  // espalda
  let capa = null, alas = [], fuego = []; if (v.espalda === 1) { capa = grupo(torso, 0, .5, -.13); const g = new THREE.PlaneGeometry(.46, .86, 6, 8); g.translate(0, -.43, 0); capa.tela = M(g, mat('#c8171f', .7, 0, { side: THREE.DoubleSide }), null, capa); capa.base = g.attributes.position.array.slice(); }
  if (v.espalda === 2) for (const s of [-1, 1]) { M(cap(.07, .26), claro, [s * .09, .3, -.22], torso); M(new THREE.ConeGeometry(.07, .1, 14), mat('#e0301e'), [s * .09, .53, -.22], torso); const f = M(new THREE.ConeGeometry(.055, .3, 10), mat('#ffb02a', .5, 0, { emissive: '#ff8a1a', emissiveIntensity: 2 }), [s * .09, -.02, -.22], torso, [Math.PI, 0, 0]); f.castShadow = false; fuego.push(f); }
  if (v.espalda === 3) for (const s of [-1, 1]) { const g = grupo(torso, s * .06, .42, -.15); for (let i = 0; i < 5; i++) M(cap(.035, .42 - i * .06), claro, [s * (.2 - i * .015), .1 - i * .085, -.02 - i * .006], g, [0, 0, -s * (1.0 + i * .16)], [1, 1, .4]); alas.push(g); }
  G.scale.setScalar(C.alto);
  G.userData = { mats, geos, d, posar };
  const E = { x: 0 };
  /** Postura en el instante t. alegria 0–1 · sostiene: lleva un trofeo en la mano derecha · quieto: solo respira. */
  function posar(t, { alegria = .5, puesto = 0, sostiene = false, quieto = false } = {}) {
    const a = quieto ? 0 : alegria, S = Math.sin, K = Math.cos, r = 2.6 + a * 4.2, f = t * r, baile = v.baile; let y = 0, giro = 0, lad = 0, inc = 0; const b = [[.08, .12, -.25], [.08, .12, -.25]], p = [[0, .02], [0, .02]]; // brazo: [adelante, afuera, codo]
    b[0][1] += S(t * 1.7) * .02; b[1][1] += S(t * 1.7 + 1) * .02;
    if (!quieto) {
      const salto = Math.abs(S(f)) * a;
      if (baile === 0) { b[0] = [-.2 * a, 2.0 + a * .7 + S(f * 1.6) * .28, -.35]; b[1] = a > .7 ? [-.2, 2.5 + S(f) * .2, -.3] : a > .45 ? [-1.1, .1, -1.5 - S(f * 1.4) * .3] : [.1, .45, -1.3]; if (a > .45) y = salto * .16 * (a - .3); lad = S(f * .5) * .05; }
      if (baile === 1) { y = salto * .42; b[0] = b[1] = [-.3, .5 + 2.2 * a + salto * .3, -.3]; const e = 1 - Math.abs(S(f)); p[0] = p[1] = [-.35 * e * a, .7 * e * a]; }
      if (baile === 2) { giro = f * (.45 + a * .35); b[0] = b[1] = [0, 1.5 + S(f * .5) * .2 * a, -.15]; y = Math.abs(S(f)) * .06 * a; p[0] = [-.25 * a, .5 * a]; }
      if (baile === 3) { const q = Math.floor(f / 1.3) % 4, k = [[-1.5, 0], [0, 1.55], [-1.5, .8], [0, 2.6]]; b[0] = [k[q][0] * (.5 + a / 2), .15 + k[q][1] * (.5 + a / 2), -1.45]; b[1] = [k[(q + 1) % 4][0] * (.5 + a / 2), .15 + k[(q + 1) % 4][1] * (.5 + a / 2), -1.45]; giro = [-.3, 0, .3, 0][q] * a; }
      if (baile === 4) { b[0] = [0, 1.55 + S(f) * .75 * a, -.2 + S(f - .8) * .5]; b[1] = [0, 1.55 + S(f + 2.4) * .75 * a, -.2 + S(f + 1.6) * .5]; lad = S(f + 1) * .14 * a; }
      if (baile === 5) { const q = S(f); b[0] = [-.3, 2.75 - (q > 0 ? .55 * a : 0), -.9 + q * .7]; b[1] = [-.3, 2.75 - (q < 0 ? .55 * a : 0), -.9 - q * .7]; y = salto * .12; inc = .06 * S(f * 2) * a; }
      if (sostiene) b[0] = [-.35, puesto === 1 ? 2.75 + S(f) * .12 : puesto === 2 ? 2.2 + S(f) * .1 : 1.1, puesto === 3 ? -1.2 : -.25];
      if (baile !== 1 && baile !== 2) { const e = Math.max(0, S(f * .5)) * .22 * a; p[0] = [-e, e * 1.6]; p[1] = [-Math.max(0, -S(f * .5)) * .22 * a, Math.max(0, -S(f * .5)) * .35 * a]; }
    }
    G.children[0].position.y = .84 + y + S(t * 2.1) * .006 - (p[0][1] + p[1][1]) * .035; cadera.rotation.set(0, giro, lad * .5); torso.rotation.set(inc + S(t * 2.1) * .012, 0, lad); cab.rotation.set(-.08 * a + S(f) * .06 * a, S(t * .9) * .16, -lad * .7 + S(f * .5) * .07 * a);
    B.forEach((q, i) => { const s = i ? -1 : 1, [ad, af, co] = b[i]; q.h.rotation.set(ad, 0, s * af); q.c.rotation.set(co, 0, 0); }); L.forEach((q, i) => { q.h.rotation.x = p[i][0]; q.c.rotation.x = p[i][1]; });
    const abre = quieto ? 0 : Math.max(0, (alegria - .42) * 1.6); boca.visible = abre > .05; linea.visible = !boca.visible; boca.scale.set(.8 + abre * .4, .3 + abre * (.75 + S(f * 1.3) * .15), 1); const par = t % 3.7 < .12 ? .1 : 1; for (const o of ojos) o.scale.y = C.tipo === 'calaca' ? 1 : par * (alegria > .85 && !quieto && C.tipo === 'humano' ? .6 : 1);
    if (capa) { const q = capa.tela.geometry.attributes.position, z = capa.base; for (let i = 0; i < q.count; i++) { const h = -z[i * 3 + 1]; q.array[i * 3 + 2] = -h * (.18 + .2 * a) - S(t * 5 + h * 6 + z[i * 3] * 5) * h * (.04 + .07 * a); } q.needsUpdate = true; capa.tela.geometry.computeVertexNormals(); }
    alas.forEach((g, i) => (g.rotation.y = (i ? -1 : 1) * (.25 + S(t * (3 + a * 5)) * (.1 + .3 * a)))); fuego.forEach((q) => { const k = a * (.6 + Math.random() * .7); q.visible = k > .1; q.scale.y = Math.max(.1, k); }); E.x = y;
  }
  G.userData.mano = B[0].m; G.userData.pecho = torso; posar(0, { quieto: true }); return G;
}
export function liberarPersonaje(g) { g.userData.mats.forEach((m) => m.dispose()); g.userData.geos.forEach((q) => q.dispose()); g.removeFromParent(); }
