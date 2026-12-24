import { THREE, liberar } from './util.js';
import { crearMundo } from './world.js';
import { crearModelo, liberarModelo } from './carmodel.js';
import { crearPersonaje, liberarPersonaje } from './personaje.js';
import { carById, extraDe } from '../data/cars.js';
import { alegriaDe } from '../data/personajes.js';
import { montarPodio } from './podio.js';
import { wrapAng, clamp } from '../core/track.js';

const MAXP = 700, MAXM = 900, sinMov = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export class Vista {
  constructor(canvas) {
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }));
    r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    this.cam = new THREE.PerspectiveCamera(62, 1, 0.2, 2600); this.modo = 0; this.t = 0; this.sacudida = 0; this.sombras = true; this.escala = Math.min(devicePixelRatio, 1.75);
    this.ajustar(); addEventListener('resize', () => this.ajustar());
  }
  ajustar() { const w = innerWidth || 1280, h = innerHeight || 720; this.r.setPixelRatio(this.escala); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  _limpiar() { if (this.modelos) this.modelos.forEach(liberarModelo); if (this.auto) liberarModelo(this.auto); if (this.fant) liberarModelo(this.fant); if (this.figura) liberarPersonaje(this.figura); this.podioG?.forEach((q) => { liberarPersonaje(q.fig); }); this.auto = this.fant = this.modelos = this.figura = this.podioG = null; if (this.esc) { liberar(this.esc); this.env?.dispose(); } this.mundo = null; this.esc = new THREE.Scene(); }
  _ambiente(fuente) { const p = new THREE.PMREMGenerator(this.r); this.env = p.fromScene(fuente, 0, 1, 2500); p.dispose(); return this.env.texture; }

  // ───── taller ─────
  _estudio() {
    if (this.tipo !== 'taller') {
      this._limpiar(); this.tipo = 'taller'; const s = this.esc; s.background = new THREE.Color('#10202a'); s.fog = new THREE.Fog('#10202a', 11, 26);
      const e = new THREE.Scene(); e.add(new THREE.Mesh(new THREE.SphereGeometry(50), new THREE.MeshBasicMaterial({ color: '#1b2f3a', side: THREE.BackSide }))); for (const [x, y, z, w, h, i] of [[0, 12, 0, 16, 4, 7], [-14, 5, 6, 3, 12, 4], [14, 6, -4, 3, 12, 3]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h > 5 ? h : .2, h > 5 ? .2 : h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); }
      s.environment = this._ambiente(e); liberar(e); s.environmentIntensity = 1.5;
      const piso = new THREE.Mesh(new THREE.CircleGeometry(30, 48), new THREE.MeshStandardMaterial({ color: '#1a2f3b', roughness: .55, metalness: .1 })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; s.add(piso);
      const aro = new THREE.Mesh(new THREE.RingGeometry(3.35, 3.5, 72), new THREE.MeshBasicMaterial({ color: '#ffd21f' })); aro.rotation.x = -Math.PI / 2; aro.position.y = .01; s.add(aro);
      const l = new THREE.SpotLight('#fff3dc', 900, 40, .6, .7); l.position.set(5, 11, 6); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.0005; s.add(l, l.target); const l2 = new THREE.DirectionalLight('#7fb7d6', 1.1); l2.position.set(-6, 4, -5); s.add(l2);
    }
  }
  taller(carId, color, num, kit) {
    this._estudio(); if (this.figura) { liberarPersonaje(this.figura); this.figura = null; }
    const est = kit?.estilo, clave = JSON.stringify([carId, num, kit?.ups, est, est?.franja || est?.lado || est?.capo || est?.numero ? color : 0]); if (this.clave !== clave || !this.auto) { if (this.auto) liberarModelo(this.auto); this.auto = crearModelo(carById(carId).forma, color, num, kit); this.auto.rotation.y = this.angTaller ?? .7; this.esc.add(this.auto); this.clave = clave; } this.auto.userData.pintura.color.set(color);
  }
  /** Vestidor: el personaje elegido, festejando en el mismo escenario del taller. */
  vestidor(pers) {
    this._estudio(); if (this.auto) { liberarModelo(this.auto); this.auto = null; this.clave = null; } const k = JSON.stringify(pers); if (this.figura && this.claveF === k) return;
    const ang = this.figura?.rotation.y ?? .25; if (this.figura) liberarPersonaje(this.figura); this.figura = crearPersonaje(pers); this.figura.rotation.y = ang; this.claveF = k; this.esc.add(this.figura);
  }
  pintarTaller(dt) {
    this.t += dt; if (this.figura) { const a = this.cam.aspect, ang = Math.sin(this.t * .5) * .55; this.figura.rotation.y = ang + .1; this.figura.userData.posar(this.t, { alegria: alegriaDe(1, this.figura.userData.d) }); this.cam.fov = 30; this.cam.position.set(0, 1.45, a < 1.3 ? 7.6 : 5.6); this.cam.lookAt(0, 1.1, 0); this.cam.setViewOffset(1000 * a, 1000, a < 1.3 ? 0 : -200 * a, a < 1.3 ? 160 : 0, 1000 * a, 1000); this.r.render(this.esc, this.cam); return; }
    this.angTaller = this.auto.rotation.y += dt * .28; const a = this.cam.aspect; this.cam.fov = 34; const d = a < 1.3 ? 13 : 9.6; this.cam.position.set(0, 2.5, d); this.cam.lookAt(0, .55, 0);
    this.cam.setViewOffset(1000 * a, 1000, a < 1.3 ? 0 : -190 * a, a < 1.3 ? 160 : 10, 1000 * a, 1000); this.r.render(this.esc, this.cam);
  }

  // ───── podio ─────
  podio(lista) { this._limpiar(); this.tipo = 'podio'; this.tP = 0; montarPodio(this, lista); }
  // ───── carrera ─────
  cargar(carrera, fantasma) {
    this._limpiar(); this.tipo = 'carrera'; this.c = carrera; const s = this.esc, m = (this.mundo = crearMundo(carrera.track, carrera.cfg.lluvia)); s.fog = m.niebla; s.background = m.niebla.color;
    { const e = new THREE.Scene(), q = m.cupula.clone(); e.add(q); s.environment = this._ambiente(e); s.environmentIntensity = m.noche ? 1.2 : .55; }
    s.add(m.grupo); const L = m.luz; L.castShadow = this.sombras; L.shadow.mapSize.set(2048, 2048); Object.assign(L.shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, near: 1, far: 320 }); L.shadow.bias = -.0004; L.shadow.normalBias = .05;
    this.modelos = carrera.autos.map((a) => { const g = crearModelo(carById(a.info.carId).forma, a.info.color, a.info.num, a.info); g.userData.faros.emissiveIntensity = m.noche ? 4 : 1.2; s.add(g); a.pv = { x: a.x, z: a.z, h: a.h, y: a.y, alt: a.alt, sl: a.pr.slope }; Object.assign(g.userData, { roll: 0, pitch: 0, alza: 0, vr: 0, vp: 0, va: 0, incl: 0, al: 0, vfa: a.vf, fase: Math.random() * 9 }); return g; });
    this.fantDatos = fantasma; if (carrera.modo === 'contrarreloj') { this.fant = crearModelo(carById(carrera.jugador.info.carId).forma, '#ffffff', ''); this.fant.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.material.transparent = true; o.material.opacity = .22; o.material.depthWrite = false; } }); this.fant.visible = false; s.add(this.fant); }
    if (m.noche || carrera.cfg.lluvia) { const f = (this.foco = new THREE.SpotLight(extraDe(carrera.jugador?.info.estilo, 'luces') || '#fff0d0', m.noche ? 900 : 260, 90, .5, .7, 1.7)); s.add(f, f.target); } else this.foco = null;
    if (m.noche) { this.calle = new THREE.PointLight('#ffd6a0', 260, 34, 1.6); s.add(this.calle); } else this.calle = null;
    this._particulas(); this._marcas(); this._lluvia(carrera.cfg.lluvia); this.camInit = false; this.r.compile(s, this.cam);
  }
  _particulas() {
    this.p = { i: 0, pos: new Float32Array(MAXP * 3), col: new Float32Array(MAXP * 4), tam: new Float32Array(MAXP), vel: new Float32Array(MAXP * 3), vida: new Float32Array(MAXP), dur: new Float32Array(MAXP), a0: new Float32Array(MAXP), cre: new Float32Array(MAXP) };
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p.pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.p.col, 4)); g.setAttribute('tam', new THREE.BufferAttribute(this.p.tam, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { e: { value: 500 } }, vertexShader: 'attribute vec4 color; attribute float tam; varying vec4 c; uniform float e; void main(){ c=color; vec4 p=modelViewMatrix*vec4(position,1.); gl_PointSize=c.a<=0.?0.:min(tam*e/-p.z,420.); gl_Position=projectionMatrix*p; }', fragmentShader: 'varying vec4 c; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard; gl_FragColor=vec4(c.rgb,c.a*(1.-d*d));\n#include <colorspace_fragment>\n }' });
    this.pm = new THREE.Points(g, m); this.pm.frustumCulled = false; this.esc.add(this.pm);
  }
  emitir(x, y, z, vx, vy, vz, color, a, tam, crece, dur) { const p = this.p, i = p.i; p.i = (i + 1) % MAXP; p.pos.set([x, y, z], i * 3); p.vel.set([vx, vy, vz], i * 3); p.col.set([color[0], color[1], color[2], a], i * 4); p.a0[i] = a; p.tam[i] = tam; p.cre[i] = crece; p.vida[i] = p.dur[i] = dur; }
  _pasoParticulas(dt) {
    const p = this.p; for (let i = 0; i < MAXP; i++) if (p.vida[i] > 0) { p.vida[i] -= dt; const f = Math.max(0, p.vida[i] / p.dur[i]); p.col[i * 4 + 3] = p.a0[i] * f; p.tam[i] += p.cre[i] * dt; for (let k = 0; k < 3; k++) p.pos[i * 3 + k] += p.vel[i * 3 + k] * dt; } for (const k of ['position', 'color', 'tam']) this.pm.geometry.attributes[k].needsUpdate = true; this.pm.material.uniforms.e.value = this.r.domElement.height / (2 * Math.tan((this.cam.fov * Math.PI) / 360));
  }
  _marcas() { this.mk = { i: 0, pos: new Float32Array(MAXM * 18), prev: new Map() }; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.mk.pos, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#0a0a0c', transparent: true, opacity: .34, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5 })); m.frustumCulled = false; this.mk.m = m; this.esc.add(m); }
  _marca(k, x, y, z, h, on) {
    const p = this.mk.prev.get(k); if (!on) { if (p) this.mk.prev.delete(k); return; } const wx = Math.cos(h) * .12, wz = -Math.sin(h) * .12, q = [x + wx, y + .025, z + wz, x - wx, y + .025, z - wz];
    if (p) { if (Math.hypot(p[0] - q[0], p[2] - q[2]) < .5) return; const i = this.mk.i; this.mk.i = (i + 1) % MAXM; this.mk.pos.set([...p, q[0], q[1], q[2], p[3], p[4], p[5], q[3], q[4], q[5], q[0], q[1], q[2]], i * 18); this.mk.m.geometry.attributes.position.needsUpdate = true; } this.mk.prev.set(k, q);
  }
  _lluvia(on) { this.ll = null; if (!on) return; const N = 1500, a = new Float32Array(N * 6); this.llp = Array.from({ length: N }, () => [Math.random() * 50 - 25, Math.random() * 22, Math.random() * 50 - 25]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); this.ll = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#c9d6e2', transparent: true, opacity: .38 })); this.ll.frustumCulled = false; this.esc.add(this.ll); }

  /** Guarda la posición previa a cada paso de física para interpolar. */
  previo() { for (const a of this.c.autos) { const v = a.pv; v.x = a.x; v.z = a.z; v.h = a.h; v.y = a.y; v.alt = a.alt; } }
  /** Suspensión: el cuerpo es una masa sobre resortes; cada rueda copia el piso por su cuenta. */
  _suspension(a, u, dt, alt) {
    const v = Math.abs(a.vf), t = this.t, dv = dt > 0 ? (a.vf - u.vfa) / dt : 0; u.vfa = a.vf; u.al += (clamp(dv, -40, 25) - u.al) * Math.min(1, dt * 10);
    const objR = a.aire ? 0 : clamp(a.yaw * a.vf * .0042 + a.vl * .004, -.12, .12), objP = a.aire ? 0 : clamp(-u.al * .0021, -.05, .065) - (a.nitroOn ? .02 : 0), objA = a.aire ? .07 : -Math.min(.025, v * v * 6e-6);
    if (a.caida > 0) { u.va -= Math.min(2.6, a.caida * .3); u.vp += Math.min(.5, a.caida * .05); if (this.c.jugador === a) this.sacudida = Math.min(1, this.sacudida + a.caida * .07); this._golpePiso = a; a.caida = 0; }
    for (let q = Math.min(dt, .1); q > 0; q -= 1 / 120) { const h = Math.min(q, 1 / 120); u.vr += ((objR - u.roll) * 95 - u.vr * 11) * h; u.roll += u.vr * h; u.vp += ((objP - u.pitch) * 110 - u.vp * 11) * h; u.pitch += u.vp * h; u.va += ((objA - u.alza) * 190 - u.va * 13) * h; u.alza = clamp(u.alza + u.va * h, -.11, .13); }
    const ralenti = v < 3 ? Math.sin(t * 60 + u.fase) * .0025 * (1 + 2 * a.throttle) : 0, piso = a.aire ? 0 : a.fuera ? Math.min(.05, v * .0022) : Math.min(.007, v * .00014);
    u.cuerpo.rotation.set(u.pitch, 0, u.roll); u.cuerpo.position.y = -u.baja + u.alza + ralenti + Math.sin(t * 31 + u.fase) * piso * .4;
    const bloqueo = a.freno && v > 8 && Math.abs(a.vl) > 3; u.giro += ((bloqueo ? .15 : 1) * a.vf * dt) / u.radio; u.patina = (u.patina || 0) + (a.patina > 0 || (a.humo > 0 && v < 14) ? 46 * dt : 0);
    u.ruedas.forEach((r, k) => {
      const obj = a.aire ? -.09 : Math.sin(t * (17 + k * 2.3) + k * 1.9 + u.fase) * piso + Math.sin(a.dist * 1.7 + k * 2.1) * piso * .7; r.alto += (obj - r.alto) * Math.min(1, dt * (a.aire ? 9 : 30)); r.piv.position.y = r.y0 + Math.max(a.aire ? -.1 : -.01, r.alto);
      r.r.rotation.x = u.giro + (r.del ? 0 : u.patina); r.piv.rotation.z = -r.lado * (.015 + clamp(-u.alza, 0, .1) * .5) + (r.del ? u.roll * .35 : 0); r.b.visible = u.borron.opacity > .02;
      // la rueda de adentro gira un poco más; al derrapar se ve el contravolante
      if (r.del) { const g = -a.steer * (.5 - Math.min(.24, v * .0045)) + clamp(a.vf > 8 ? Math.atan2(a.vl, a.vf) * -.8 : 0, -.4, .4); r.piv.rotation.y = g * (1 + (Math.sign(g) === r.lado ? .14 : -.06)); }
    });
    u.borron.opacity = clamp((v - 20) / 30, 0, .62);
    u.sombra.position.y = .03 - alt; u.sombra.scale.setScalar(1 + alt * .1); u.sombra.material.opacity = 1 / (1 + alt * .55); if (u.neon) { u.neon.userData.malla.position.y = .045 - alt; u.neon.opacity = .7 / (1 + alt * .5); }
    const noche = this.mundo.noche || this.c.cfg.lluvia; u.haloP.opacity = a.freno ? .85 : noche ? .32 : 0; u.haloF.opacity = this.mundo.noche ? .7 : noche ? .4 : 0; u.brillos.forEach((s, k) => { s.visible = (k % 2 ? u.haloP : u.haloF).opacity > 0; });
  }
  pintar(alfa, dt, { mirarAtras = false, orbita = false, intro = null } = {}) {
    this.t += dt; const C = this.c, J = C.jugador; let jx, jy, jz, jh;
    C.autos.forEach((a, i) => {
      const g = this.modelos[i], u = g.userData; g.visible = !a.oculto; if (a.oculto) return; const v = a.pv, x = v.x + (a.x - v.x) * alfa, z = v.z + (a.z - v.z) * alfa, y = v.y + (a.y - v.y) * alfa, h = v.h + wrapAng(a.h - v.h) * alfa;
      const cos = Math.cos(wrapAng(a.h - a.pr.h)), k = Math.min(1, dt * 9); v.sl += (a.pr.slope * cos - v.sl) * k; const alt = v.alt + (a.alt - v.alt) * alfa; u.incl += (a.incl - u.incl) * Math.min(1, dt * (a.aire ? 7 : 20)); g.position.set(x, y, z); g.rotation.set(-Math.atan(v.sl + u.incl), h, 0, 'YXZ');
      this._suspension(a, u, dt, alt);
      u.pilotos.emissiveIntensity = a.freno ? 4 : C.cfg.lluvia || this.mundo.noche ? 1.3 : .4;
      for (const f of u.fuego) { f.visible = a.nitroOn; if (a.nitroOn) { const s = .7 + Math.random() * .7; f.scale.set(1, s, 1); } }
      if (a === J) { jx = x; jy = y; jz = z; jh = h; }
      // humo, polvo y marcas
      if (a.humo > 0) a.humo -= dt;
      const toca = this._golpePiso === a; if (toca) this._golpePiso = null; const desl = a.drift > .1 || (a.freno && a.vf > 14 && a.freno && Math.abs(a.vl) > 1) || a.patina > 0 || a.humo > 0, atr = u.ruedas.slice(2), cer = !J || (a.x - this.cam.position.x) ** 2 + (a.z - this.cam.position.z) ** 2 < 14000;
      if (cer && dt > 0) atr.forEach((r, w) => { const p = r.piv.position, wx = x + Math.cos(h) * p.x + Math.sin(h) * p.z, wz = z - Math.sin(h) * p.x + Math.cos(h) * p.z; this._marca(i * 2 + w, wx, y, wz, h, (desl || toca) && !a.fuera && !a.aire); if (toca) for (let q = 0; q < 5; q++) this.emitir(wx, y + .15, wz, a.vx * .2 + (Math.random() - .5) * 5, .9, a.vz * .2 + (Math.random() - .5) * 5, this.polvo(), .4, .8, 3.4, .8); if (a.aire) return;
        if (desl && !a.fuera && Math.random() < dt * (a.humo > 0 ? 22 : 45)) this.emitir(wx, y + .2, wz, a.vx * .15, .7, a.vz * .15, this._humo(a), (a.humo > 0 ? .16 : .3) + .2 * a.drift, .9, 3.2, .9); else if (a.fuera && a.vf > 8 && Math.random() < dt * 40) this.emitir(wx, y + .2, wz, a.vx * .1, 1.2, a.vz * .1, this.polvo(), .38, .8, 3, .9); else if (C.cfg.lluvia && a.vf > 15 && Math.random() < dt * 30) this.emitir(wx, y + .2, wz, a.vx * .3, 1.4, a.vz * .3, [.78, .83, .88], .2, .7, 3.4, .6); });
    });
    this._pasoParticulas(dt);
    if (this.fant) { const d = this.fantDatos, q = J.tVuelta * 10, k = Math.floor(q); if (d && J.vuelta > 0 && J.fin == null && k + 1 < d.length) { const a = d[k], b = d[k + 1], f = q - k, G = this.fant; G.visible = Math.hypot(a[0] - jx, a[1] - jz) > 5; const gx = a[0] + (b[0] - a[0]) * f, gz = a[1] + (b[1] - a[1]) * f; this.pf ||= { i: 0 }; C.track.proyectar(gx, gz, this.pf, true); G.position.set(gx, this.pf.y, gz); G.rotation.y = a[2] + wrapAng(b[2] - a[2]) * f; } else this.fant.visible = false; }

    // cámara
    const cam = this.cam; cam.clearViewOffset(); const vel = Math.max(0, J.vf), S = Math.sin, K = Math.cos; let fov = 60 + Math.min(20, vel * .2) + (J.nitroOn ? 8 : 0) + (J.aire ? 5 : 0);
    if (!this.camInit) { this.camH = jh; this.camF = fov; this.camY = jy; this.camInit = true; this.camD = 7.2; }
    const dirV = vel > 6 ? Math.atan2(J.vx, J.vz) : jh, obj = jh + wrapAng(dirV - jh) * .45; this.camH += wrapAng(obj - this.camH) * Math.min(1, dt * 7); this.camF += (fov - this.camF) * Math.min(1, dt * 4); this.camY += (jy - this.camY) * Math.min(1, dt * (J.aire ? 8 : 14)); this.camD += (7 + (J.nitroOn ? 1.1 : 0) - vel * .006 - this.camD) * Math.min(1, dt * 3); this.sacudida = Math.max(0, this.sacudida - dt * 2.2);
    const q = this.sacudida * .16 + (J.nitroOn ? .015 : 0) + (J.fuera ? vel * .0006 : 0), rx = (Math.random() - .5) * q, ry = (Math.random() - .5) * q;
    if (typeof intro === 'number') { // presentación: recorre la parrilla y termina justo detrás de tu auto
      const E = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, T = C.track, k = intro;
      if (k < .55) { const w = E(k / .55), s0 = C.autos[0].dist + 9, s1 = C.autos[C.autos.length - 1].dist - 1, s = s0 + (s1 - s0) * w, P = T.punto(s, Math.min(T.lim - 1.4, 6.4)), M = T.punto(s - 6, 0); cam.position.set(P.x, P.y + .9 + w * .7, P.z); cam.lookAt(M.x, M.y + .6, M.z); this.camF = 50; }
      else { const w = E((k - .55) / .45), h = jh - (1 - w) * 2.5 * (Math.sign(J.pr.lat) || 1), d = 5.4 + 1.6 * w; cam.position.set(jx - S(h) * d, jy + 1.1 + 1.35 * w - J.pv.sl * d * .7 * w, jz - K(h) * d); cam.lookAt(jx + S(jh) * 6 * w, jy + .7 + .35 * w + J.pv.sl * 6 * w, jz + K(jh) * 6 * w); this.camF = 50 + 10 * w; }
      this.camH = jh; this.camY = jy; this.camD = 7;
    } else if (orbita || intro) { const a = this.t * .35; cam.position.set(jx + S(a) * 8, jy + 2.6, jz + K(a) * 8); cam.lookAt(jx, jy + .8, jz); this.camF = 50; }
    else if (this.modo === 2) { const h = mirarAtras ? jh + Math.PI : jh; cam.position.set(jx + S(jh) * .5 + rx, jy + 1.32 + ry, jz + K(jh) * .5); cam.lookAt(jx + S(h) * 20, jy + 1 + 20 * J.pv.sl * (mirarAtras ? -1 : 1), jz + K(h) * 20); this.camF += 6 * dt; }
    else { const lejos = this.modo === 1 ? 1.45 : 1, h = this.camH + (mirarAtras ? Math.PI : 0), d = this.camD * lejos; cam.position.set(jx - S(h) * d + rx, this.camY + 2.45 * lejos + ry - J.pv.sl * d * .7 * (mirarAtras ? -1 : 1), jz - K(h) * d); cam.lookAt(jx + S(h) * 6, this.camY + 1.05 + J.pv.sl * 6 * (mirarAtras ? -1 : 1), jz + K(h) * 6); if (!sinMov) { this.camR = (this.camR || 0) + (clamp(J.yaw * vel * .0011, -.035, .035) - (this.camR || 0)) * Math.min(1, dt * 4); cam.rotateZ(mirarAtras ? 0 : -this.camR); } }
    this.modelos[C.autos.indexOf(J)].visible = !(this.modo === 2 && !orbita && intro == null); cam.fov = this.camF; cam.updateProjectionMatrix();
    const L = this.mundo.luz; L.castShadow = this.sombras; const tx = jx + S(jh) * 26, tz = jz + K(jh) * 26, g = 110 / 2048 * 8; L.target.position.set(Math.round(tx / g) * g, jy, Math.round(tz / g) * g); L.position.copy(L.target.position).addScaledVector(this.mundo.sol, 150);
    if (this.foco) { this.foco.position.set(jx + S(jh) * 1.5, jy + 1.1, jz + K(jh) * 1.5); this.foco.target.position.set(jx + S(jh) * 30, jy - .5 + J.pv.sl * 30, jz + K(jh) * 30); }
    if (this.calle) this.calle.position.set(jx - S(jh) * 3, jy + 7, jz - K(jh) * 3);
    if (this.ll) { const a = this.ll.geometry.attributes.position.array, ex = J.vx * .022, ez = J.vz * .022; this.llp.forEach((d, i) => { d[1] -= 26 * dt; d[0] -= J.vx * dt * .9; d[2] -= J.vz * dt * .9; if (d[1] < 0) d[1] += 22; for (const e of [0, 2]) { if (d[e] < -25) d[e] += 50; if (d[e] > 25) d[e] -= 50; } const X = cam.position.x + d[0], Y = cam.position.y - 8 + d[1], Z = cam.position.z + d[2]; a.set([X, Y, Z, X + ex, Y + .55, Z + ez], i * 6); }); this.ll.geometry.attributes.position.needsUpdate = true; }
    this.mundo.act(this.t, cam.position); this.r.render(this.esc, cam);
  }
  /** Luz verde: humo en las ruedas de todos y un tirón de cámara. */
  salida() { for (const a of this.c.autos) a.humo = .55 + Math.random() * .3; this.sacudida = .5; this.camF -= 9; }
  /** Color del humo comprado en el taller; el arcoíris cambia con el tiempo. */
  _humo(a) { const h = extraDe(a.info.estilo, 'humo'); if (!h) return [.85, .86, .88]; const c = (this._cH ||= new THREE.Color()); h === 'iris' ? c.setHSL((this.t * .6) % 1, .9, .6) : c.set(h); return [c.r, c.g, c.b]; }
  polvo() { return { nieve: [.95, .97, 1], desierto: [.9, .82, .66], sierra: [.5, .45, .33], costa: [.62, .58, .42] }[this.c.track.def.ambiente] || [.55, .54, .52]; }
  chispas(f) { const J = this.c.jugador; this.sacudida = Math.min(1.2, this.sacudida + f * .06); for (let i = 0; i < Math.min(24, f * 2); i++) this.emitir(J.x + (Math.random() - .5) * 2, J.y + .5, J.z + (Math.random() - .5) * 2, J.vx * .5 + (Math.random() - .5) * 9, 1 + Math.random() * 4, J.vz * .5 + (Math.random() - .5) * 9, [1, .75, .3], 1, .16, 0, .35); }
}
