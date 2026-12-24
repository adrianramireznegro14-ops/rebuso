// Ceremonia del podio: escenario, trofeos, cámara por turnos (3.º, 2.º, 1.º) y lluvia del ganador.
import { THREE, lienzo, unir } from './util.js';
import { crearModelo } from './carmodel.js';
import { crearPersonaje } from './personaje.js';
import { carById } from '../data/cars.js';
const METAL = ['#f0b72a', '#c9d3da', '#c07a3e'], X = [0, -1.75, 1.75], ALTO = [1.15, .8, .5], ENTRA = [3.4, 1.9, .4];
const S = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
/** Segundos que dura la presentación, hasta el plano general. */
export const LLEGADA = 5.6;
function trofeo(m, k) { const o = { n: 1 }, cop = new THREE.LatheGeometry([[0, 0], [.03, .01], [.075, .07], [.095, .16], [.1, .22], [.088, .22], [.07, .1], [0, .05]].map(([x, y]) => new THREE.Vector2(x, y)), 24), P = [[new THREE.CylinderGeometry(.06, .075, .05, 20), '#22262a', { p: [0, .025, 0], ...o }], [new THREE.CylinderGeometry(.014, .03, .1, 12), m, { p: [0, .1, 0], ...o }], [cop, m, { p: [0, .14, 0], ...o }]]; for (const s of [-1, 1]) P.push([new THREE.TorusGeometry(.055, .011, 8, 16, Math.PI), m, { p: [s * .095, .27, 0], r: [0, 0, -s * Math.PI / 2], ...o }]); const g = new THREE.Mesh(unir(P), new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .85, roughness: .24, side: THREE.DoubleSide })); g.scale.setScalar(k); g.castShadow = true; return g; }
const lluvia = (tipo) => (tipo === 1 ? { col: ['#ffd21f', '#fff1a8', '#f0b72a'], t: [.13, .13], est: true } : tipo === 3 ? { col: ['#6fbf73', '#4e9d5b', '#a7dba4'], t: [.24, .11] } : { col: ['#ffd21f', '#ff5a43', '#39b8ff', '#5fd08a', '#ff4fa3', '#ffffff'], t: [.1, .06] });

export function montarPodio(V, lista) {
  const s = V.esc; s.background = new THREE.Color('#0d1a23'); s.fog = new THREE.Fog('#0d1a23', 16, 42);
  const e = new THREE.Scene(); e.add(new THREE.Mesh(new THREE.SphereGeometry(50), new THREE.MeshBasicMaterial({ color: '#26404e', side: THREE.BackSide }))); for (const [x, y, z, w, h] of [[0, 14, 8, 18, 5], [-14, 6, 8, 4, 10], [14, 6, 8, 4, 10]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .2), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 5, 5) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); } s.environment = V._ambiente(e); s.environmentIntensity = .9; e.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  const add = (g, m, p, r) => { const q = new THREE.Mesh(g, m); if (p) q.position.set(...p); if (r) q.rotation.set(...r); q.receiveShadow = true; s.add(q); return q; };
  add(new THREE.CircleGeometry(40, 48), new THREE.MeshStandardMaterial({ color: '#1a2f3b', roughness: .5, metalness: .1 }), null, [-Math.PI / 2, 0, 0]);
  add(new THREE.BoxGeometry(7.6, .16, 3.4), new THREE.MeshStandardMaterial({ color: '#23404f', roughness: .7 }), [0, .08, -.1]).castShadow = true; add(new THREE.BoxGeometry(7.7, .05, 3.5), new THREE.MeshStandardMaterial({ color: '#ffd21f' }), [0, .03, -.1]);
  // fondo con el nombre del juego y damero
  const fondo = lienzo(1024, 384, (c, w, h) => { c.fillStyle = '#10202a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 32; i++) for (let k = 0; k < 2; k++) { c.fillStyle = (i + k) % 2 ? '#eef3f5' : '#10161a'; c.fillRect(i * 32, k * 32, 32, 32); c.fillRect(i * 32, h - 64 + k * 32, 32, 32); } c.fillStyle = '#ffd21f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 190px Bahnschrift, "Arial Narrow", Arial'; c.fillText('REBUFO', w / 2, h / 2 + 10); }, { repetir: false });
  add(new THREE.PlaneGeometry(9.6, 3.6), new THREE.MeshStandardMaterial({ map: fondo, roughness: .8, emissive: '#ffffff', emissiveMap: fondo, emissiveIntensity: .25 }), [0, 2.75, -2.3]); for (const x of [-4.9, 4.9]) add(new THREE.CylinderGeometry(.07, .07, 5, 12), new THREE.MeshStandardMaterial({ color: '#aeb8c0', metalness: .8, roughness: .35 }), [x, 2.5, -2.3]);
  const sol = new THREE.SpotLight('#fff3dc', 620, 40, .55, .7); sol.position.set(3.5, 9, 9); sol.target.position.set(0, 1.2, 0); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.bias = -.0005; s.add(sol, sol.target); const azul = new THREE.DirectionalLight('#7fb7d6', 1); azul.position.set(-6, 4, 5); s.add(azul);
  // cajones, personajes y trofeos
  V.podioG = lista.map((d) => {
    const i = d.puesto - 1, h = ALTO[i], num = lienzo(128, 128, (c) => { c.fillStyle = METAL[i]; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 120px Bahnschrift, "Arial Narrow", Arial'; c.fillText(d.puesto, 64, 70); }, { repetir: false });
    add(new THREE.BoxGeometry(1.6, h, 1.3), new THREE.MeshStandardMaterial({ color: '#eef3f5', roughness: .55 }), [X[i], .16 + h / 2, 0]).castShadow = true; add(new THREE.BoxGeometry(1.64, .05, 1.34), new THREE.MeshStandardMaterial({ color: METAL[i], metalness: .7, roughness: .3 }), [X[i], .16 + h, 0]);
    add(new THREE.PlaneGeometry(h * .8, h * .8), new THREE.MeshStandardMaterial({ color: '#10161a' }), [X[i], .16 + h / 2, .652]); add(new THREE.PlaneGeometry(h * .72, h * .72), new THREE.MeshBasicMaterial({ map: num, transparent: true }), [X[i], .16 + h / 2, .656]);
    const fig = crearPersonaje(d.pers); fig.visible = false; s.add(fig); const cop = trofeo(METAL[i], [1.3, 1.05, .9][i]); cop.visible = false; cop.position.set(0, -.05, .03); cop.rotation.x = Math.PI; fig.userData.mano.add(cop); // la mano apunta hacia abajo del brazo: la copa va al revés
    const med = new THREE.Group(), cinta = new THREE.Mesh(new THREE.TorusGeometry(.11, .012, 6, 20), new THREE.MeshStandardMaterial({ color: '#c8321f' })), dis = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .015, 20), new THREE.MeshStandardMaterial({ color: METAL[i], metalness: .85, roughness: .25 })); cinta.scale.set(1, 1.25, 1); cinta.rotation.x = -.25; cinta.position.set(0, .42, .115); dis.rotation.x = Math.PI / 2; dis.position.set(0, .28, .18); med.add(cinta, dis); med.visible = false; fig.userData.pecho.add(med);
    return { d, fig, cop, med, i, piso: .185 + h };
  });
  // el auto del ganador, al lado del podio
  const g = lista[0]; if (g) { V.auto = crearModelo(carById(g.carId).forma, g.color, g.num, g); V.auto.position.set(-5.3, 0, -.4); V.auto.rotation.y = .75; s.add(V.auto); }
  // papelitos
  const ef = g?.pers.viste.efecto || 0, L = lluvia(ef), N = 260; let geo = new THREE.PlaneGeometry(...L.t); if (L.est) { const f = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 + Math.PI / 2, r = i % 2 ? .035 : .08; f[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } geo = new THREE.ShapeGeometry(f); }
  const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .5, metalness: L.est ? .6 : 0 }), N); im.frustumCulled = false; const c = new THREE.Color(); for (let i = 0; i < N; i++) im.setColorAt(i, c.set(L.col[i % L.col.length])); s.add(im);
  const O = Array.from({ length: N }, () => ({ x: (Math.random() - .5) * 9, y: 5 + Math.random() * 6, z: -1.8 + Math.random() * 4.6, v: .7 + Math.random() * .8, g: Math.random() * 6, w: 1.5 + Math.random() * 4 })); V._particulas(); V.papel = { im, O, ef, prox: 0 };
}
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), eu = new THREE.Euler(), v3 = new THREE.Vector3(), uno = new THREE.Vector3(1, 1, 1), nada = new THREE.Vector3(0, 0, 0);
export function pintarPodio(V, dt, quieto = false) {
  const t = (V.tP += dt), P = V.podioG, cam = V.cam; V.t += dt; if (!P) return;
  for (const o of P) {
    const k = (t - ENTRA[o.i]) / .7, F = o.fig; F.visible = k > 0 || quieto; if (!F.visible) continue; const a = quieto ? 1 : S(k), sub = a < 1 ? Math.sin(a * Math.PI) * .75 : 0;
    F.position.set(X[o.i], o.piso * a + .16 * (1 - a) + sub, -1.5 * (1 - a)); const lista = quieto || k > 1.5; o.cop.visible = lista; o.med.visible = quieto || k > 1.1;
    F.userData.posar(t + o.i * .9, { alegria: o.d.alegria, puesto: o.d.puesto, sostiene: lista, quieto: !quieto && k < 1 });
  }
  // cámara: cada uno tiene su momento y luego se abre el plano
  const A = cam.aspect, lejos = Math.max(8.6, 13.6 / Math.max(.8, A)), gen = [Math.sin(t * .22) * 1.1, 2.35, lejos, 0, 1.62], cerca = (o) => [X[o.i] * .8 + .35, o.piso + 1.25, 4.5, X[o.i], o.piso + .98];
  const orden = [...P].reverse(); let de = gen, a = gen, w = 1; if (!quieto && t < LLEGADA) { const act = orden.filter((o) => t >= ENTRA[o.i] - .2).pop() || orden[0]; const i = orden.indexOf(act), ini = ENTRA[act.i] - .2; if (t > 4.7) { de = cerca(orden[orden.length - 1]); a = gen; w = S((t - 4.7) / .9); } else { a = cerca(act); de = i ? cerca(orden[i - 1]) : a; w = S((t - ini) / .5); } }
  const p = de.map((n, i) => n + (a[i] - n) * w); cam.clearViewOffset(); cam.fov = 34; cam.position.set(p[0], p[1], p[2]); cam.lookAt(p[3], p[4], 0); cam.updateProjectionMatrix();
  // lluvia del ganador
  const L = V.papel, cae = t > ENTRA[0] + .5 || quieto; L.O.forEach((o, i) => { if (cae && !quieto) { o.y -= o.v * dt; if (o.y < .05) { o.y = 5 + Math.random() * 3; o.x = (Math.random() - .5) * 9; } } const x = o.x + Math.sin(t * o.w * .5 + o.g) * .25; m4.compose(v3.set(x, o.y, o.z), q4.setFromEuler(eu.set(t * o.w + o.g, o.g, t * o.w * .6)), cae && L.ef !== 2 ? uno : nada); L.im.setMatrixAt(i, m4); }); L.im.instanceMatrix.needsUpdate = true;
  if (L.ef === 2 && cae && (L.prox -= dt) <= 0) { L.prox = .38; const x = (Math.random() - .5) * 11, y = 4.2 + Math.random() * 1.8, z = -3.5, c = [[1, .8, .2], [1, .35, .25], [.3, .7, 1], [.4, 1, .5], [1, .4, .8]][Math.floor(Math.random() * 5)]; for (let i = 0; i < 46; i++) { const a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1), v = 2.6 + Math.random() * .7; V.emitir(x, y, z, Math.sin(b) * Math.cos(a) * v, Math.cos(b) * v, Math.sin(b) * Math.sin(a) * v, c, 1, .11, -.03, 1.1); } }
  // el ganador riega la botella
  if (P[0] && t > LLEGADA && !quieto && t % 5 < 2.2) for (let i = 0; i < 2; i++) V.emitir(X[0] - .35, P[0].piso + 1.5, .3, -1 + Math.sin(t * 5) * 2 + (Math.random() - .5), 3.2 + Math.random(), 1.2 + Math.random(), [.98, .95, .82], .5, .06, .22, .9);
  for (let i = 0, q = V.p; i < q.vida.length; i++) if (q.vida[i] > 0) q.vel[i * 3 + 1] -= (L.ef === 2 && q.pos[i * 3 + 2] < -2 ? 1.6 : 5) * dt; V._pasoParticulas(dt); V.r.render(V.esc, cam);
}
/** Dónde queda cada cajón en la pantalla, para poner los nombres encima. */
export function puntoPodio(V, i) { const o = V.podioG?.[i]; if (!o) return null; v3.set(X[o.i], .1, .75).project(V.cam); return { x: (v3.x + 1) / 2, y: (1 - v3.y) / 2, visto: V.tP > ENTRA[o.i] + .5 }; }
