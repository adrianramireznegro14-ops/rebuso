import { THREE, unir, lienzo, suave, ruido } from './util.js';
import { rngDe } from '../core/race.js';

const AMB = {
  costa: { cielo: '#2f86c9', horiz: '#d8ecf0', suelo: ['#7da35a', '#a9b06a'], borde: '#93ab5f', muro: ['#f3f4f2', '#d23a2a'], sol: [0.5, 0.75, -0.45], solC: '#fff2d6', solI: 3.2, hemi: 1.1, niebla: [260, 1100], col: 26, props: { palma: 170, roca: 50, casa: 34 } },
  puerto: { cielo: '#3f5480', horiz: '#f2a66e', suelo: ['#6f6b66', '#7f7a72'], borde: '#8a857b', muro: ['#c9c4b8', '#e8b21a'], sol: [-0.8, 0.32, 0.35], solC: '#ffc48a', solI: 3, hemi: 0.95, niebla: [220, 950], col: 2, props: { contenedor: 210, grua: 7, nave: 22, farola: 1 } },
  desierto: { cielo: '#4a9bd0', horiz: '#f6e6c8', suelo: ['#e9ddc2', '#d9c49a'], borde: '#dccba4', muro: ['#f4efe4', '#b5583a'], sol: [0.35, 0.8, 0.5], solC: '#fff0cf', solI: 3.5, hemi: 1.15, niebla: [400, 1500], col: 14, props: { cactus: 130, roca: 90, mesa: 26 } },
  sierra: { cielo: '#4d8dbd', horiz: '#f1dcb0', suelo: ['#5f7f3e', '#8a8a4e'], borde: '#6d8a45', muro: ['#a9aeb2', '#a9aeb2'], sol: [-0.6, 0.55, -0.4], solC: '#ffe2ae', solI: 3.3, hemi: 0.95, niebla: [240, 1000], col: 60, props: { pino: 620, roca: 90 } },
  ciudad: { cielo: '#070b1c', horiz: '#3a3a58', suelo: ['#2a2e36', '#30353f'], borde: '#4a4e57', muro: ['#e4e6ea', '#2f6fd0'], sol: [0.3, 0.8, 0.3], solC: '#8fa6e8', solI: 1.3, hemi: 2.2, niebla: [160, 800], noche: true, col: 0, props: { edificio: 210, farola: 1 } },
  nieve: { cielo: '#5b93c4', horiz: '#eaf1f6', suelo: ['#f1f5f9', '#cfdbe6'], borde: '#e6edf3', muro: ['#c8372b', '#f3f4f6'], sol: [0.6, 0.42, 0.5], solC: '#ffeeda', solI: 2.7, hemi: 1.15, niebla: [200, 900], col: 85, props: { pinoNieve: 460, rocaNieve: 80 } },
};
const V = (x, y, z) => new THREE.Vector3(x, y, z), cil = (a, b, h, n = 7) => new THREE.CylinderGeometry(a, b, h, n), caja = (x, y, z) => new THREE.BoxGeometry(x, y, z);

const PIEZAS = {
  pino: () => unir([[cil(.25, .35, 1.6, 6), '#5b4230', { p: [0, .8, 0] }], [cil(0, 2.3, 3.4), '#2f5a34', { p: [0, 2.9, 0] }], [cil(0, 1.8, 3), '#37683b', { p: [0, 4.7, 0], r: [0, .5, 0] }], [cil(0, 1.2, 2.6), '#417544', { p: [0, 6.4, 0] }]]),
  pinoNieve: () => unir([[cil(.25, .35, 1.6, 6), '#4d3b2f', { p: [0, .8, 0] }], [cil(0, 2.3, 3.4), '#3d5f59', { p: [0, 2.9, 0] }], [cil(0, 1.8, 3), '#dfe9ef', { p: [0, 4.7, 0], r: [0, .5, 0] }], [cil(0, 1.25, 2.6), '#f6fafc', { p: [0, 6.4, 0] }]]),
  palma: () => { const l = [[cil(.16, .28, 6.4, 6), '#8a6d4b', { p: [0, 3.2, 0], r: [0, 0, .05] }]]; for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; l.push([caja(.5, .06, 2.7), i % 2 ? '#4f8f45' : '#5fa04d', { p: [Math.sin(a) * 1.2 - .16, 6.35 - .25, Math.cos(a) * 1.2], r: [.42, a, 0] }]); } return unir(l.map(([g, c, o]) => { if (o.r.length && o.r[1]) { const g2 = g.clone(); g2.applyMatrix4(new THREE.Matrix4().makeRotationX(o.r[0])); return [g2, c, { p: o.p, r: [0, o.r[1], 0] }]; } return [g, c, o]; })); },
  roca: () => unir([[new THREE.DodecahedronGeometry(1.4), '#8d857a', { p: [0, .5, 0], s: [1.3, .8, 1] }]]),
  rocaNieve: () => unir([[new THREE.DodecahedronGeometry(1.5), '#77808a', { p: [0, .5, 0], s: [1.3, .9, 1] }], [new THREE.DodecahedronGeometry(1.2), '#f2f6f9', { p: [0, 1.15, 0], s: [1.2, .5, .9] }]]),
  cactus: () => unir([[cil(.32, .36, 4, 8), '#4f7d4a', { p: [0, 2, 0] }], [cil(.22, .22, 1.2, 7), '#4f7d4a', { p: [.75, 1.9, 0], r: [0, 0, 1.57] }], [cil(.22, .22, 1.5, 7), '#5a8a54', { p: [1.25, 2.6, 0] }], [cil(.2, .2, 1, 7), '#4f7d4a', { p: [-.65, 1.4, 0], r: [0, 0, 1.57] }], [cil(.2, .2, 1.1, 7), '#5a8a54', { p: [-1.05, 1.9, 0] }]]),
  mesa: () => unir([[cil(22, 32, 20, 9), '#b56a48', { p: [0, 9, 0] }], [cil(20, 22, 9, 9), '#c98259', { p: [0, 23, 0] }], [cil(19, 20.5, 5, 9), '#a4573a', { p: [0, 30, 0] }]]),
  casa: () => unir([[caja(9, 5, 7), '#f1ebdf', { p: [0, 2, 0] }], [cil(0, 6.6, 2.6, 4), '#c4623f', { p: [0, 5.8, 0], r: [0, .785, 0], s: [1.05, 1, .85] }], [caja(1.4, 2.4, .1), '#2f6f86', { p: [-1.5, 1.2, 3.52] }], [caja(1.6, 1.3, .1), '#38505c', { p: [2, 2.6, 3.52] }], [caja(1.6, 1.3, .1), '#38505c', { p: [2, 2.6, -3.52] }]]),
  nave: () => unir([[caja(34, 11, 20), '#9a8f82', { p: [0, 5, 0] }], [cil(10.4, 10.4, 34, 3), '#6c6660', { p: [0, 11.6, 0], r: [0, 0, 1.5708], s: [.35, 1, 1.1] }], [caja(6, 6, .3), '#3a4148', { p: [-7, 3, 10.05] }], [caja(6, 6, .3), '#3a4148', { p: [7, 3, 10.05] }]]),
  grua: () => { const o = '#d9682b', l = []; for (const x of [-9, 9]) for (const z of [-7, 7]) l.push([caja(1.3, 34, 1.3), o, { p: [x, 17, z] }]); l.push([caja(20, 1.6, 1.6), o, { p: [0, 20, -7] }], [caja(20, 1.6, 1.6), o, { p: [0, 20, 7] }], [caja(2.4, 2.4, 78), '#e07a3c', { p: [0, 35, 12] }], [caja(6, 4.5, 7), '#e9e4da', { p: [0, 38, -6] }], [caja(1, 16, 1), o, { p: [0, 43, 4] }], [caja(.4, .4, 46), '#51565c', { p: [0, 43, 26], r: [.34, 0, 0] }]); return unir(l); },
};

export function crearMundo(track, lluvia, semilla = 5) {
  const A = AMB[track.def.ambiente], g = new THREE.Group(), rng = rngDe(semilla + track.n), nz = ruido(track.n), { n, half, lim } = track;
  const gris = new THREE.Color('#8e979f'), C = (c, k = 0.55) => { const q = new THREE.Color(c); return lluvia ? q.lerp(A.noche ? new THREE.Color('#1a2030') : gris, k) : q; };
  const horiz = C(A.horiz, 0.75), cielo = C(A.cielo, 0.7), sol = V(...A.sol).normalize();
  const upd = [];

  // cielo
  const mc = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: cielo }, b: { value: horiz }, s: { value: sol }, sc: { value: new THREE.Color(A.solC) }, k: { value: lluvia ? 0 : A.noche ? 0.25 : 1 }, noche: { value: A.noche && !lluvia ? 1 : 0 } },
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 a,b,s,sc; uniform float k,noche; float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
      void main(){ vec3 v=normalize(d); float t=pow(clamp(v.y*1.7,0.,1.),.62); vec3 c=mix(b,a,t); float m=max(dot(v,s),0.); c+=sc*k*(pow(m,900.)*3.+pow(m,14.)*.16);
      if(noche>.5&&v.y>.05){ vec3 q=floor(v*190.); float r=h(q); if(r>.9965) c+=vec3(.75)*(r-.9965)/.0035*smoothstep(.05,.35,v.y); }
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(1700, 32, 20), mc); cupula.renderOrder = -1; cupula.frustumCulled = false; g.add(cupula);
  const luz = new THREE.DirectionalLight(A.solC, A.solI * (lluvia ? 0.35 : 1)); luz.position.copy(sol).multiplyScalar(120); g.add(luz, luz.target);
  g.add(new THREE.HemisphereLight(horiz, C(A.suelo[0]), A.hemi * (lluvia ? 1.25 : 1) * 1.2));
  const niebla = new THREE.Fog(horiz, A.niebla[0] * (lluvia ? 0.4 : 1), A.niebla[1] * (lluvia ? 0.6 : 1));

  // cintas a lo largo de la pista: cada perfil es [lateral, altura, u]
  const cinta = (perfil, vPor, filtro) => {
    const pos = [], uv = [], idx = [], m = perfil.length, cols = []; let ultimo = false;
    for (let i = 0; i <= n; i++) { const j = i % n; for (const [l, h, u] of perfil) { pos.push(track.x[j] + track.nx[j] * l, track.y[j] + h, track.z[j] + track.nz[j] * l); uv.push(u, (i * track.ds) / vPor); } }
    for (let i = 0; i < n; i++) { if (filtro && !filtro(i)) continue; for (let k = 0; k < m - 1; k++) { const a = i * m + k, b = a + 1, c = a + m, d = c + 1; idx.push(a, b, c, b, d, c); } }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(idx); q.computeVertexNormals(); return q;
  };
  const malla = (geo, mat, sombra = true) => { const m = new THREE.Mesh(geo, mat); m.receiveShadow = sombra; g.add(m); return m; };
  const nieve = track.def.ambiente === 'nieve', base = nieve ? 92 : track.def.ambiente === 'desierto' ? 84 : 66;
  const asf = lienzo(512, 512, (c, w, h) => {
    const d = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w, r = (rng() - .5) * 20 - 10 * Math.exp(-(((u - .33) / .07) ** 2)) - 10 * Math.exp(-(((u - .67) / .07) ** 2)), q = base * (lluvia ? .62 : 1) + r, i = (y * w + x) * 4; d.data[i] = q; d.data[i + 1] = q + 1; d.data[i + 2] = q + 5; d.data[i + 3] = 255; } c.putImageData(d, 0, 0);
    c.fillStyle = 'rgba(240,240,236,.92)'; c.fillRect(8, 0, 9, h); c.fillRect(w - 17, 0, 9, h); c.fillStyle = 'rgba(240,240,236,.4)'; c.fillRect(w / 2 - 3, 0, 6, h * .4);
    c.strokeStyle = 'rgba(0,0,0,.22)'; for (let i = 0; i < 5; i++) { c.beginPath(); let x = rng() * w, y = rng() * h; c.moveTo(x, y); for (let k = 0; k < 6; k++) c.lineTo((x += (rng() - .5) * 60), (y += rng() * 40)); c.stroke(); }
  });
  malla(cinta([[-half, 0, 0], [half, 0, 1]], 14), new THREE.MeshStandardMaterial({ map: asf, roughness: lluvia ? 0.22 : 0.92, metalness: lluvia ? 0.15 : 0 }));
  const bordeTex = lienzo(128, 128, (c, w, h) => { const q = C(A.borde, .3), s = '#' + q.getHexString(); c.fillStyle = s; c.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(${rng() > .5 ? '255,255,255' : '0,0,0'},${rng() * .1})`; c.fillRect(rng() * w, rng() * h, 3, 3); } });
  const mb = new THREE.MeshStandardMaterial({ map: bordeTex, roughness: 1 }), e = lim - half;
  malla(cinta([[-lim, 0.02, 0], [-half, -0.015, e / 5]], 5), mb); malla(cinta([[half, -0.015, 0], [lim, 0.02, e / 5]], 5), mb);
  const cae = Math.min(7, lim * .6), mt = new THREE.MeshStandardMaterial({ color: C(A.suelo[0], .3), roughness: 1 });
  malla(cinta([[-lim - cae, -1.8, 0], [-lim, 0.02, 1]], 5), mt); malla(cinta([[lim, 0.02, 0], [lim + cae, -1.8, 1]], 5), mt);
  // pianos en las curvas
  const curva = new Uint8Array(n); for (let i = 0; i < n; i++) if (Math.abs(track.k[i]) > 0.007) for (let k = -4; k <= 4; k++) curva[(i + k + n) % n] = 1;
  const piano = new THREE.MeshStandardMaterial({ roughness: .7, map: lienzo(8, 64, (c) => { c.fillStyle = '#f2f2ee'; c.fillRect(0, 0, 8, 64); c.fillStyle = track.def.ambiente === 'ciudad' ? '#2f6fd0' : '#d1301f'; c.fillRect(0, 0, 8, 32); }) });
  for (const s of [-1, 1]) { const p = [[s * (half - .15), .012, 0], [s * (half + .6), .07, .5], [s * (half + 1.25), .012, 1]]; if (s < 0) p.reverse(); malla(cinta(p, 5, (i) => curva[i]), piano); }
  // muros con patrocinadores inventados
  const muro = lienzo(1024, 64, (c, w, h) => { const [a, b] = A.muro; c.fillStyle = a; c.fillRect(0, 0, w, h); if (track.def.ambiente === 'sierra') { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 14, w, 6); c.fillRect(0, 42, w, 6); return; }
    c.fillStyle = b; for (let i = 0; i < 4; i++) c.fillRect(i * 256, 0, 128, h); c.font = '700 40px Bahnschrift, "Arial Narrow", Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; ['REBUFO', 'VOLTIO', 'NEUMA', 'KERO 98', 'REBUFO', 'ALTAVÍA', 'NEUMA', 'VOLTIO'].forEach((t, i) => { c.fillStyle = i % 2 ? b : a; c.fillText(t, i * 128 + 64, h / 2 + 3, 112); }); });
  for (const s of [-1, 1]) { const t = muro.clone(); t.needsUpdate = true; if (s < 0) t.repeat.x = -1; // el texto se lee desde la pista en ambos lados
    const alto = A.noche ? 1.15 : .95, q = cinta([[s * lim, 0, 0], [s * lim, alto, 1]], 24), uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, -s * uv.getY(i) * (s < 0 ? -1 : 1), uv.getX(i));
    const m = malla(q, new THREE.MeshStandardMaterial({ map: t, roughness: .6, side: THREE.DoubleSide })); m.castShadow = true;
    malla(cinta(s < 0 ? [[-lim - .3, alto, 0], [-lim, alto, 1]] : [[lim, alto, 0], [lim + .3, alto, 1]], 5), new THREE.MeshStandardMaterial({ color: A.muro[0], roughness: .7 })); }

  // distancia a la pista, con rejilla para que sea rápido
  const cel = 40, rej = new Map(); for (let i = 0; i < n; i += 2) { const k = Math.floor(track.x[i] / cel) + ',' + Math.floor(track.z[i] / cel); (rej.get(k) || rej.set(k, []).get(k)).push(i); }
  const cerca = (x, z) => { const cx = Math.floor(x / cel), cz = Math.floor(z / cel); let b = 1e12, bi = 0; for (let r = 0; r < 14; r++) { for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) { if (Math.max(Math.abs(a), Math.abs(c)) !== r) continue; const l = rej.get(cx + a + ',' + (cz + c)); if (l) for (const i of l) { const d = (track.x[i] - x) ** 2 + (track.z[i] - z) ** 2; if (d < b) { b = d; bi = i; } } } if (b < ((r) * cel) ** 2) break; } return { d: Math.sqrt(b), i: bi }; };
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < n; i++) { x0 = Math.min(x0, track.x[i]); x1 = Math.max(x1, track.x[i]); z0 = Math.min(z0, track.z[i]); z1 = Math.max(z1, track.z[i]); }
  const costa = track.def.ambiente === 'costa', puerto = track.def.ambiente === 'puerto';
  const altura = (x, z, c) => {
    const ty = track.y[c.i], w = suave(lim + 14, lim + 110, c.d); let h = ty * .6 + A.col * (nz(x / 130, z / 130) - .28) * (1 + suave(80, 420, c.d) * 1.6);
    if (costa) h = h * suave(-35, 60, z) - 7 * (1 - suave(-75, -25, z)); if (puerto) h = z < -60 ? -6 : ty - .3;
    return (ty - .75) * (1 - w) + h * w;
  };
  { const m = 420, paso = 10, nx = Math.ceil((x1 - x0 + 2 * m) / paso), nzz = Math.ceil((z1 - z0 + 2 * m) / paso), pg = new THREE.PlaneGeometry(nx * paso, nzz * paso, nx, nzz); pg.rotateX(-Math.PI / 2); pg.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const p = pg.attributes.position, col = new Float32Array(p.count * 3), a = C(A.suelo[0], .3), b = C(A.suelo[1], .3), roc = C(nieve ? '#7d8792' : '#8b8372', .3), are = C('#e8d9ae', .3), q = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), c = cerca(x, z), h = altura(x, z, c); p.setY(i, h); q.copy(a).lerp(b, nz(x / 45 + 50, z / 45)); if (A.col > 20) q.lerp(roc, suave(A.col * .55, A.col * .95, h) * .8); if (costa && h < 1.6) q.lerp(are, suave(1.6, .4, h) || (h < .4 ? 1 : 0)); q.toArray(col, i * 3); }
    pg.setAttribute('color', new THREE.BufferAttribute(col, 3)); pg.computeVertexNormals(); malla(pg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: A.col > 20 })); }
  if (costa || puerto) { const agua = malla(new THREE.PlaneGeometry(5000, 2400), new THREE.MeshStandardMaterial({ color: C(costa ? '#1f86a8' : '#3a5068', .4), roughness: .18, metalness: .35 }), false); agua.rotation.x = -Math.PI / 2; agua.position.set(0, -.6, -1200 + (costa ? 60 : -40)); }

  // decorado
  const mv = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, flatShading: true }), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = V(0, 1, 0);
  const instanciar = (geo, mat, lista, sombra = true) => { if (!lista.length) return; const m = new THREE.InstancedMesh(geo, mat, lista.length); lista.forEach((l, i) => { M.compose(V(l.x, l.y, l.z), Q.setFromAxisAngle(UP, l.r || 0), V(...[].concat(l.s || 1).length === 3 ? l.s : [l.s || 1, l.s || 1, l.s || 1])); m.setMatrixAt(i, M); if (l.c) m.setColorAt(i, new THREE.Color(l.c)); }); m.castShadow = sombra; m.receiveShadow = true; m.computeBoundingSphere(); g.add(m); return m; };
  const esparcir = (cuantos, dmin, dmax, aire, fn) => { const l = []; for (let k = 0; k < cuantos * 30 && l.length < cuantos; k++) { const i = Math.floor(rng() * n), s = rng() < .5 ? -1 : 1, d = lim + dmin + (dmax - dmin) * rng() ** 1.7, x = track.x[i] + track.nx[i] * s * d, z = track.z[i] + track.nz[i] * s * d, c = cerca(x, z); if (c.d < lim + dmin - 1) continue; if ((costa || puerto) && z < -38) continue; if (l.some((o) => (o.x - x) ** 2 + (o.z - z) ** 2 < aire * aire)) continue; l.push({ x, z, y: altura(x, z, c) - .1, ...fn(rng, i, s) }); } return l; };
  const mirar = (i, s) => track.h[i] + (s > 0 ? Math.PI / 2 : -Math.PI / 2);
  const reg = { pino: [5, 170, 5, (r) => ({ s: .8 + r() * .9, r: r() * 6 })], pinoNieve: [5, 170, 5, (r) => ({ s: .8 + r() * .9, r: r() * 6 })], palma: [3.5, 120, 7, (r) => ({ s: .8 + r() * .5, r: r() * 6 })], roca: [4, 150, 5, (r) => ({ s: .5 + r() * 1.7, r: r() * 6 })], rocaNieve: [4, 150, 5, (r) => ({ s: .6 + r() * 1.8, r: r() * 6 })], cactus: [4, 160, 9, (r) => ({ s: .7 + r() * .7, r: r() * 6 })], mesa: [120, 380, 90, (r) => ({ s: .7 + r() * 1.1, r: r() * 6 })], casa: [12, 110, 17, (r, i, s) => ({ s: .9 + r() * .4, r: mirar(i, s) })], nave: [24, 130, 42, (r, i, s) => ({ s: .8 + r() * .3, r: mirar(i, s) })], grua: [34, 130, 90, (r) => ({ s: .9, r: r() > .5 ? 0 : Math.PI })] };
  for (const [tipo, cuantos] of Object.entries(A.props)) {
    if (reg[tipo]) instanciar(PIEZAS[tipo](), mv, esparcir(cuantos, ...reg[tipo]));
    if (tipo === 'contenedor') { const cols = ['#b5432e', '#2d6187', '#d99b2b', '#4b7a55', '#8b8f94', '#7a3b52'], bas = esparcir(cuantos, 6, 90, 8.5, (r, i, s) => ({ r: Math.round((track.h[i] * 2) / Math.PI) * (Math.PI / 2), c: cols[Math.floor(r() * 6)] })), todo = []; for (const b of bas) { const p = 1 + Math.floor(rng() * 3.4); for (let k = 0; k < p; k++) todo.push({ ...b, y: b.y + 1.4 + k * 2.65, c: k ? cols[Math.floor(rng() * 6)] : b.c }); }
      instanciar(caja(2.5, 2.6, 6.4), new THREE.MeshStandardMaterial({ roughness: .75, map: lienzo(64, 16, (c) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#fff' : '#d2d2d2'; c.fillRect(i * 4, 0, 4, 16); } }) }), todo); }
    if (tipo === 'edificio') { const ven = lienzo(128, 256, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 16) for (let x = 6; x < w; x += 16) { const r = rng(); if (r > .52) { c.fillStyle = r > .93 ? '#9fd0ff' : r > .7 ? '#ffd58c' : '#8a6a3c'; c.fillRect(x, y, 9, 10); } } });
      const l = esparcir(cuantos, 12, 150, 19, (r, i, s) => { const h = 18 + r() * r() * 75; return { s: [13 + r() * 5, h, 13 + r() * 5], r: Math.round((track.h[i] * 2) / Math.PI) * (Math.PI / 2), c: ['#59607a', '#6d6470', '#4c5a6b', '#77706a'][Math.floor(r() * 4)] }; }), geo = caja(1, 1, 1); geo.translate(0, .5, 0);
      const mat = new THREE.MeshStandardMaterial({ roughness: .8, emissive: '#fff', emissiveIntensity: 1.1, emissiveMap: ven });
      // ventanas de tamaño constante y tejado sin ventanas
      mat.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n vec3 esc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); vEmissiveMapUv = abs(normal.y)>.5 ? vec2(0.) : vec2(uv.x*floor(esc.x/3.)/8., uv.y*floor(esc.y/3.4)/16.) + floor(instanceMatrix[3].xz)/8.;`); };
      instanciar(geo, mat, l); }
    if (tipo === 'farola') { const l = [], char = []; for (let i = 0; i < n; i += Math.round(34 / track.ds)) { const s = (i / Math.round(34 / track.ds)) % 2 ? 1 : -1, p = lim + .9; l.push({ x: track.x[i] + track.nx[i] * s * p, z: track.z[i] + track.nz[i] * s * p, y: track.y[i], r: track.h[i] + (s > 0 ? Math.PI : 0) }); char.push({ x: track.x[i] + track.nx[i] * s * half * .55, z: track.z[i] + track.nz[i] * s * half * .55, y: track.y[i] + .035, r: 0 }); }
      // en este sistema la derecha es -x local, así que el brazo sale hacia -x y apunta a la pista
      instanciar(unir([[cil(.09, .14, 8.4, 6), '#4b5058', { p: [0, 4.2, 0] }], [caja(3.2, .12, .12), '#4b5058', { p: [-1.5, 8.35, 0] }]]), mv, l); const cab = caja(1, .12, .34); cab.translate(-2.8, 8.25, 0); instanciar(cab, new THREE.MeshBasicMaterial({ color: '#ffe3ad' }), l, false);
      const hal = lienzo(128, 128, (c) => { const q = c.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,214,150,1)'); q.addColorStop(.45, 'rgba(255,196,120,.42)'); q.addColorStop(1, 'rgba(255,180,100,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); }, { repetir: false }), pl = new THREE.PlaneGeometry(26, 26); pl.rotateX(-Math.PI / 2);
      const h = instanciar(pl, new THREE.MeshBasicMaterial({ map: hal, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: A.noche ? .8 : .3, polygonOffset: true, polygonOffsetFactor: -6 }), char, false); h.receiveShadow = false; }
  }
  // flechas de curva en el exterior
  { const tex = lienzo(128, 64, (c) => { c.fillStyle = '#14181d'; c.fillRect(0, 0, 128, 64); c.fillStyle = '#ffd21f'; for (const x of [14, 68]) { c.beginPath(); c.moveTo(x, 8); c.lineTo(x + 20, 8); c.lineTo(x + 44, 32); c.lineTo(x + 20, 56); c.lineTo(x, 56); c.lineTo(x + 24, 32); c.fill(); } }, { repetir: false }), der = [], izq = []; let ult = -99;
    for (let i = 0; i < n; i++) if (Math.abs(track.k[i]) > 0.0135 && i - ult > 5) { ult = i; const s = Math.sign(track.k[i]), p = lim + .5; (s > 0 ? izq : der).push({ x: track.x[i] + track.nx[i] * s * p, z: track.z[i] + track.nz[i] * s * p, y: track.y[i] + 1.75, r: track.h[i] + Math.PI - s * .35 }); }
    const ge = new THREE.PlaneGeometry(2.2, 1.1), gi = ge.clone(), u = gi.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i)); const m = new THREE.MeshStandardMaterial({ map: tex, emissive: '#fff', emissiveMap: tex, emissiveIntensity: A.noche ? .8 : .25, side: THREE.DoubleSide }); instanciar(ge, m, der); instanciar(gi, m, izq); }
  // rampas: cuña con flechas, costados inclinados y banderines a los lados
  if (track.rampas.length) {
    const tex = lienzo(256, 512, (c, w, h) => { c.fillStyle = '#20262c'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd21f'; c.fillRect(0, 0, 12, h); c.fillRect(w - 12, 0, 12, h); for (const y of [60, 190, 320]) { c.beginPath(); c.moveTo(w / 2, y); c.lineTo(w - 44, y + 74); c.lineTo(w - 44, y + 116); c.lineTo(w / 2, y + 42); c.lineTo(44, y + 116); c.lineTo(44, y + 74); c.fill(); } for (let x = 0; x < 8; x++) { c.fillStyle = x % 2 ? '#fff' : '#d1301f'; c.fillRect(x * 32, 0, 32, 26); } }, { repetir: false }), mr = new THREE.MeshStandardMaterial({ map: tex, roughness: .75, emissive: '#fff', emissiveMap: tex, emissiveIntensity: A.noche ? .5 : .08 }), ml = new THREE.MeshStandardMaterial({ color: '#d1301f', roughness: .7, side: THREE.DoubleSide }), postes = [];
    for (const r of track.rampas) {
      const N = 12, P = (k, lat, alto) => { const t = k / N, q = track.punto(r.s + r.largo * t, lat); return [q.x, q.y + alto * r.alto * t ** 1.5 + .02, q.z]; }, pos = [], uv = [], lados = [], a = r.lat - r.ancho / 2, b = r.lat + r.ancho / 2, tri = (l, ...v) => v.forEach((q) => l.push(...q));
      for (let k = 0; k < N; k++) { const p = P(k, a, 1), q = P(k, b, 1), s = P(k + 1, a, 1), u = P(k + 1, b, 1), v0 = k / N, v1 = (k + 1) / N; tri(pos, p, q, s, q, u, s); uv.push(0, v0, 1, v0, 0, v1, 1, v0, 1, v1, 0, v1); const p2 = P(k, a - r.bisel, 0), s2 = P(k + 1, a - r.bisel, 0), q2 = P(k, b + r.bisel, 0), u2 = P(k + 1, b + r.bisel, 0); tri(lados, p2, p, s2, p, s, s2, q, q2, u, q2, u2, u); }
      tri(lados, P(N, a, 1), P(N, b, 1), P(N, a - r.bisel, 0), P(N, b, 1), P(N, b + r.bisel, 0), P(N, a - r.bisel, 0));
      const g1 = new THREE.BufferGeometry(); g1.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g1.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g1.computeVertexNormals(); const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(lados, 3)); g2.computeVertexNormals(); malla(g1, mr).castShadow = true; malla(g2, ml).castShadow = true;
      for (const s of [-1, 1]) for (const d of [0, r.largo]) { const q = track.punto(r.s + d, s * (lim + .7)); postes.push({ x: q.x, y: q.y, z: q.z, r: q.h }); }
    }
    instanciar(unir([[cil(.05, .06, 5, 6), '#e8eaec', { p: [0, 2.5, 0] }], [caja(.04, 2.6, .9), '#ffd21f', { p: [0, 3.6, -.48] }], [caja(.045, .5, .9), '#d1301f', { p: [0, 3.6, -.48] }]]), mv, postes);
  }
  // meta: línea a cuadros, pórtico y tribuna
  { const p = track.punto(0), G = new THREE.Group(); G.position.set(p.x, p.y, p.z); G.rotation.y = p.h; g.add(G); const w = track.def.ancho;
    const cu = lienzo(16 * 8, 32, (c) => { for (let x = 0; x < 16; x++) for (let y = 0; y < 4; y++) { c.fillStyle = (x + y) % 2 ? '#111' : '#f5f5f2'; c.fillRect(x * 8, y * 8, 8, 8); } }); const li = new THREE.Mesh(new THREE.PlaneGeometry(w - .8, 2), new THREE.MeshStandardMaterial({ map: cu, polygonOffset: true, polygonOffsetFactor: -3 })); li.rotation.x = -Math.PI / 2; li.position.y = .02; li.receiveShadow = true; G.add(li);
    const an = 2 * lim + 2, po = new THREE.Mesh(unir([[caja(.7, 8, .7), '#23272d', { p: [-an / 2, 4, 0] }], [caja(.7, 8, .7), '#23272d', { p: [an / 2, 4, 0] }], [caja(an + .7, .5, .9), '#23272d', { p: [0, 8.2, 0] }]]), mv); po.castShadow = true; G.add(po);
    const car = lienzo(1024, 96, (c, W, H) => { c.fillStyle = '#ffd21f'; c.fillRect(0, 0, W, H); c.fillStyle = '#14181d'; for (let x = 0; x < 8; x++) for (let y = 0; y < 6; y++) if ((x + y) % 2) { c.fillRect(x * 16, y * 16, 16, 16); c.fillRect(W - 128 + x * 16, y * 16, 16, 16); } c.font = '700 66px Bahnschrift, "Arial Narrow", Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(track.def.nombre.toUpperCase(), W / 2, 52, 720); }, { repetir: false });
    const ca = new THREE.Mesh(caja(an - .8, 1.7, .5), [null, null, null, null, 1, 1].map((q) => new THREE.MeshStandardMaterial(q ? { map: car, emissive: '#fff', emissiveMap: car, emissiveIntensity: A.noche ? .7 : .15 } : { color: '#ffd21f' }))); ca.position.y = 7; ca.castShadow = true; G.add(ca);
    const pub = [], cols = ['#d23a2a', '#ffd21f', '#f2f2ee', '#2f6fd0', '#1f8a5b', '#e2571b', '#c99a78']; const gr = [];
    for (let f = 0; f < 6; f++) gr.push([caja(3, .5, 58), '#8b9097', { p: [f * 1.5, .5 + f * .85, 0], s: [1, 1 + f * .1, 1] }]); gr.push([caja(11, .3, 60), '#3a4048', { p: [4.5, 9.6, 0], r: [0, 0, .08] }]); for (const z of [-28, -9, 9, 28]) gr.push([caja(.4, 9.5, .4), '#3a4048', { p: [9, 4.7, z] }]);
    const s = 1, tr = new THREE.Group(), tm = new THREE.Mesh(unir(gr), mv); tm.castShadow = tm.receiveShadow = true; tr.add(tm); tr.position.set(s * (lim + 3), -.4, -26); G.add(tr);
    for (let f = 0; f < 6; f++) for (let k = 0; k < 62; k++) if (rng() < .82) pub.push({ x: f * 1.5 - .2, y: 1.2 + f * .85, z: -28 + k * .92, s: .9 + rng() * .25, c: cols[Math.floor(rng() * 7)], r: 0 });
    const pm = instanciar(unir([[caja(.45, .8, .5), '#fff', { p: [0, .1, 0] }], [new THREE.IcosahedronGeometry(.2), '#d8b090', { p: [0, .68, 0] }]]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), pub, false); tr.add(pm);
    const e0 = pm.instanceMatrix.array.slice(); upd.push((t, cam) => { if ((cam.x - p.x) ** 2 + (cam.z - p.z) ** 2 > 40000) return; const a = pm.instanceMatrix.array; for (let i = 0; i < pub.length; i++) a[i * 16 + 13] = e0[i * 16 + 13] + Math.max(0, Math.sin(t * 6 + i * 2.4)) * .16; pm.instanceMatrix.needsUpdate = true; }); }
  return { grupo: g, luz, sol, niebla, noche: !!A.noche, cupula, act: (t, cam) => { cupula.position.set(cam.x, 0, cam.z); upd.forEach((u) => u(t, cam)); } };
}
