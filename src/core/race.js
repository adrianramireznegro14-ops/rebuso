import { Track, clamp, wrapAng } from './track.js';
import { crearAuto, paso, ubicar, chocar, vertical, aterrizar } from './physics.js';
import { Piloto } from './ai.js';

export const DT = 1 / 60;
export const rngDe = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const cache = new Map();
export const trackDe = (def) => { if (!cache.has(def.id)) cache.set(def.id, new Track(def)); return cache.get(def.id); };
export const CADA_ELIMINACION = 18, CONTEO = 3.6;
const AYUDA = { facil: 0.93, normal: 0.975, dificil: 1.01 };

/**
 * cfg: { pista, vueltas, modo: 'carrera'|'eliminacion'|'contrarreloj', lluvia, dificultad, semilla,
 *        parrilla: [{ nombre, num, color, carId, stats, hab, jugador }] en orden de salida }
 */
export class Carrera {
  constructor(cfg) {
    this.cfg = cfg; this.track = trackDe(cfg.pista); this.modo = cfg.modo || 'carrera'; this.vueltas = cfg.vueltas || cfg.pista.vueltas;
    this.env = { grip: cfg.pista.agarre * (cfg.lluvia ? 0.84 : 1) };
    this.rng = rngDe(cfg.semilla ?? 1); this.t = -CONTEO; this.fase = 'conteo'; this.eventos = [];
    this.gasDesde = null; this.final = false; this.grabacion = []; this.mejorGrabacion = null; this.sigElim = CADA_ELIMINACION;
    this.autos = cfg.parrilla.map((e, i) => {
      const c = crearAuto(e.stats), lado = i % 2 ? 1 : -1, s = -9 - i * 8, p = this.track.punto(s, lado * 3);
      Object.assign(c, { x: p.x, z: p.z, h: p.h, y: p.y, info: e, idx: i, vuelta: 0, tVuelta: 0, tiempos: [], fin: null, puesto: i + 1, salio: i + 1, reaccion: 0.05 + this.rng() * 0.3, oculto: false });
      ubicar(c, this.track, true); c.dist = s;
      c.ia = new Piloto(this.track, e.stats, this.env, e.jugador ? 0.8 : e.hab, this.rng);
      c.est = { golpes: 0, rebufo: 0, derrape: 0, fuera: 0, vmax: 0, adelantos: 0, saltos: 0, salidaPerfecta: false };
      return c;
    });
    this.jugador = this.autos.find((c) => c.info.jugador) || null; this.orden = this.autos.slice(); this.meta = this.vueltas * this.track.L;
  }
  ev(t, d = {}) { this.eventos.push({ t, ...d }); }

  /** Avanza un paso fijo. mandos = controles del jugador. */
  step(mandos) {
    const dt = DT, antes = this.t; this.t += dt; const J = this.jugador;
    if (this.fase === 'conteo') {
      for (const n of [3, 2, 1]) if (antes < -n && this.t >= -n) this.ev('conteo', { n });
      if (J) { if (mandos.gas > 0.5) this.gasDesde ??= this.t; else this.gasDesde = null; J.throttle = mandos.gas; }
      if (this.t < 0) return;
      this.fase = 'carrera'; this.ev('salida');
      if (J && this.gasDesde != null) {
        const ant = -this.gasDesde;
        if (ant <= 0.55) { J.impulso = 1.1; J.est.salidaPerfecta = true; this.ev('salidaPerfecta'); } else if (ant > 1.3) { J.patina = 0.9; this.ev('patina'); }
      }
    }
    this._rebufo(dt);
    for (const c of this.autos) {
      if (c.oculto) continue; if (c.info.remoto) { this._remoto(c, dt); continue; }
      let inp;
      if (c.info.jugador && c.fin == null && mandos) inp = mandos;
      else {
        inp = c.ia.decidir(c, this.autos, dt, this._ritmo(c));
        if (this.t < c.reaccion) inp.gas = 0;
        if (c.fin != null) { inp.nitro = false; if (c.vf > 38) { inp.gas = 0; inp.freno = 0.3; } }
      }
      const nitroAntes = c.nitroOn; paso(c, inp, dt, this.track, this.env);
      if (c === J && c.nitroOn && !nitroAntes) this.ev('nitro');
      if (c.salto) { const t = c.salto; c.salto = 0; if (t > .3 && c.fin == null) { const extra = Math.min(.2, t * .22); c.nitro = Math.min(1, c.nitro + extra); c.est.saltos++; if (c === J) this.ev('salto', { tiempo: t, extra }); } }
      if (c.golpe) { if (c.fin == null && c.golpe > 3) c.est.golpes++; if (c === J) this.ev('golpe', { fuerza: c.golpe }); c.golpe = 0; }
      if (c.fin == null) {
        const e = c.est; if (c.draft > 0.3) e.rebufo += dt; if (c.drift > 0) e.derrape += dt; if (c.fuera) e.fuera += dt; if (c.vf > e.vmax) e.vmax = c.vf;
        this._vuelta(c);
      }
    }
    for (let i = 0; i < this.autos.length; i++) for (let j = i + 1; j < this.autos.length; j++) {
      const a = this.autos[i], b = this.autos[j]; if (a.oculto || b.oculto) continue; const f = chocar(a, b);
      if (f) { ubicar(a, this.track); ubicar(b, this.track); if (f > 3 && (a === J || b === J)) { if (J.fin == null) J.est.golpes++; this.ev('golpe', { fuerza: f }); } }
    }
    this._orden(); if (this.modo === 'eliminacion') this._eliminar();
    if (this.modo === 'contrarreloj' && J.fin == null && J.vuelta > 0) { const k = Math.floor(J.tVuelta * 10); while (this.grabacion.length <= k) this.grabacion.push([+J.x.toFixed(2), +J.z.toFixed(2), +J.h.toFixed(3)]); }
    if (!this.final && (J ? J.fin != null : this.autos.every((c) => c.fin != null))) { this.final = true; this.ev('final', { puesto: J?.puesto }); }
  }

  /** Auto de otra persona: sigue la última posición recibida (c.red) y la predice hasta 1 s. La edad del dato se conoce porque todos comparten reloj. */
  _remoto(c, dt) {
    const r = c.red; if (!r) return; r.edad += dt; const vivo = r.edad < 1 ? 1 : 0, e = Math.min(r.edad, 1), k = 1 - Math.exp(-9 * dt); c.vx = r.vx * vivo; c.vz = r.vz * vivo; c.yaw = r.yaw * vivo; c.x += c.vx * dt; c.z += c.vz * dt; c.h += c.yaw * dt;
    const ex = r.x + r.vx * e - c.x, ez = r.z + r.vz * e - c.z, salto = ex * ex + ez * ez > 625; c.x += ex * (salto ? 1 : k); c.z += ez * (salto ? 1 : k); c.h = wrapAng(c.h + wrapAng(r.h + r.yaw * e - c.h) * (salto ? 1 : k));
    const s = Math.sin(c.h), q = Math.cos(c.h); c.vf = c.vx * s + c.vz * q; c.vl = -c.vx * q + c.vz * s; c.steer = r.steer; c.throttle = r.gas; c.freno = r.freno; c.nitroOn = r.nitro && !!vivo; c.fuera = Math.abs(c.pr.lat) > this.track.half + 0.4; c.drift = c.vf > 12 && Math.abs(Math.atan2(c.vl, c.vf)) > 0.13 ? 0.6 : 0;
    if (salto) aterrizar(c); ubicar(c, this.track, salto); if (vertical(c, dt, this.track)) aterrizar(c); c.salto = 0; if (c.aire) c.fuera = false; c.dist = r.dist + c.vf * e; c.vuelta = r.vuelta; c.tiempos = r.tiempos; c.fin = r.fin;
  }

  _ritmo(c) {
    const base = AYUDA[this.cfg.dificultad] ?? 1; if (!this.jugador || this.jugador.fin != null) return base;
    // acercamiento suave: nunca más de un 3 % de diferencia
    return base * (1 - clamp((c.dist - this.jugador.dist) / 200, -1, 1) * 0.03);
  }
  _rebufo(dt) {
    for (const c of this.autos) {
      let obj = 0;
      if (!c.oculto && c.vf > 22) { const s = Math.sin(c.h), k = Math.cos(c.h);
        for (const o of this.autos) { if (o === c || o.oculto || o.vf < 20) continue; const dx = o.x - c.x, dz = o.z - c.z, d = dx * s + dz * k; if (d < 4 || d > 32) continue; if (Math.abs(-dx * k + dz * s) < 1.6 + d * 0.03) obj = Math.max(obj, 1 - Math.max(0, d - 12) / 26); } }
      c.draft += clamp(obj - c.draft, -1.1 * dt, 1.4 * dt);
    }
  }
  _vuelta(c) {
    const L = this.track.L; c.tVuelta += DT;
    if (c.vuelta === 0 && c.dist >= 0) { c.vuelta = 1; c.tVuelta = this.modo === 'contrarreloj' ? 0 : this.t; if (c === this.jugador) this.grabacion = []; return; }
    if (c.vuelta > 0 && c.dist >= c.vuelta * L) {
      const t = c.tVuelta; c.tiempos.push(t); c.tVuelta = 0; const J = c === this.jugador, mejor = t <= Math.min(...c.tiempos);
      if (J && this.modo === 'contrarreloj') { if (mejor) this.mejorGrabacion = this.grabacion; this.grabacion = []; }
      if (this.modo !== 'eliminacion' && c.vuelta >= this.vueltas) c.fin = this.t; else c.vuelta++;
      if (J) this.ev('vuelta', { tiempo: t, mejor, ultima: c.fin == null && this.modo === 'carrera' && c.vuelta === this.vueltas });
    }
  }
  _orden() {
    const J = this.jugador, antes = J?.puesto;
    this.orden.sort((a, b) => (a.elim ?? 0) - (b.elim ?? 0) || (a.fin ?? 1e9) - (b.fin ?? 1e9) || b.dist - a.dist);
    this.orden.forEach((c, i) => (c.puesto = i + 1));
    if (J && J.fin == null && J.puesto < antes) { J.est.adelantos += antes - J.puesto; this.ev('adelanto', { puesto: J.puesto }); }
  }
  _eliminar() {
    if (this.t < this.sigElim || this.jugador?.fin != null) return;
    const vivos = this.orden.filter((c) => !c.elim); if (vivos.length < 2) return;
    const u = vivos[vivos.length - 1]; u.elim = vivos.length; // cuantos más quedaban, peor puesto
    this.sigElim += CADA_ELIMINACION;
    u.fin = this.t; if (!u.info.jugador) u.oculto = true; this._orden(); this.ev('eliminado', { nombre: u.info.nombre, jugador: !!u.info.jugador });
    if (vivos.length === 2) { vivos[0].fin = this.t; }
  }
  /** Tras terminar el jugador, simula lo que falta para clasificar a todos con tiempos reales. */
  completar() {
    if (this.modo === 'eliminacion') return;
    for (let k = 0; k < 60 * 240 && this.autos.some((c) => c.fin == null); k++) this.step(null);
    this._orden();
  }
  get mejorVuelta() { let m = null; for (const c of this.autos) for (const t of c.tiempos) if (!m || t < m.t) m = { t, c }; return m; }
  resumen() {
    const J = this.jugador, mv = this.mejorVuelta;
    return { modo: this.modo, pista: this.cfg.pista.id, puesto: J.puesto, salio: J.salio, tiempo: J.fin, mejor: J.tiempos.length ? Math.min(...J.tiempos) : null, vueltaRapida: this.modo === 'carrera' && mv?.c === J, ...J.est,
      tabla: this.orden.map((c) => ({ nombre: c.info.nombre, num: c.info.num, color: c.info.color, carId: c.info.carId, jugador: !!c.info.jugador, tiempo: c.fin, eliminado: !!c.elim, mejor: c.tiempos.length ? Math.min(...c.tiempos) : null })) };
  }
}
