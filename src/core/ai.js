import { clamp, wrapAng } from './track.js';
import { agarreDe, giroMax } from './physics.js';

/** Piloto automático: sigue la trazada ideal, adelanta y gestiona el nitro. Usa los mismos mandos que el jugador. */
export class Piloto {
  constructor(track, st, env, habilidad, rng) {
    this.t = track; this.v = track.perfil(st, env); this.vs = track.rampas.length ? track.perfil(st, env, true) : this.v; this.salta = null; this.vista = null; this.env = env; this.hab = habilidad; this.rng = rng;
    this.desvio = 0; this.atasco = 0; this.reversa = 0; this.fallo = 0; this.prox = 6 + rng() * 14; this.fase = rng() * 6;
    this.inp = { gas: 0, freno: 0, dir: 0, mano: false, nitro: false };
  }
  decidir(c, autos, dt, ritmo = 1) {
    const t = this.t, n = t.n, inp = this.inp, v = Math.max(0, c.vf);
    // errores ocasionales: los menos hábiles fallan más
    this.prox -= dt; if (this.prox < 0) { this.fallo = (1 - this.hab) * 2.5 * this.rng(); this.prox = 7 + this.rng() * 14; }
    this.fallo = Math.max(0, this.fallo - dt);

    // tráfico: se calcula el carril libre [izq, der] según los autos que están al lado o justo delante
    const borde = t.half - 1.2; let izq = -borde, der = borde, tapado = 1e9, urgente = false;
    for (const o of autos) {
      if (o === c || o.oculto) continue;
      let d = o.dist - c.dist; d -= Math.round(d / t.L) * t.L; // también cuenta a los doblados
      const lat = o.pr.lat - c.pr.lat, cierre = v - o.vf;
      if (Math.abs(d) < 6.2) {
        if (Math.abs(lat) < 5) { if (lat > 0) der = Math.min(der, o.pr.lat - 2.7); else izq = Math.max(izq, o.pr.lat + 2.7); urgente = true; }
        if (d > 3 && Math.abs(lat) < 2.1) tapado = Math.min(tapado, o.vf - 1.5);
      } else if (d > 0 && d < 10 + Math.max(0, cierre) * 1.7 && Math.abs(lat) < 2.6 && cierre > -1.5) {
        const hi = o.pr.lat + borde, hd = borde - o.pr.lat; // hueco a cada lado
        if (!this.lado || this.ladoDe !== o) { this.lado = Math.abs(lat) > 0.9 ? -Math.sign(lat) : hd > hi ? 1 : -1; if ((this.lado > 0 ? hd : hi) < 2.7) this.lado = -this.lado; this.ladoDe = o; }
        if (this.lado > 0) izq = Math.max(izq, o.pr.lat + 2.8); else der = Math.min(der, o.pr.lat - 2.8);
        if (Math.abs(lat) < 2.2) tapado = Math.min(tapado, o.vf + (d - 6.2) * 1.3);
      }
    }
    tapado = Math.max(tapado, 6); // nunca frenar hasta pararse por tráfico
    izq = Math.min(izq, borde); der = Math.max(der, -borde);
    if (izq > der) { tapado = Math.min(tapado, Math.max(12, v - 4)); izq = der = clamp((izq + der) / 2, -borde, borde); }

    // rampas: al acercarse decide una sola vez si va por ella
    let ir = null; for (const r of t.rampas) { const d = (((r.s - (c.pr.i + c.pr.f) * t.ds) % t.L) + t.L) % t.L; if (d < 85 && d > 45 && this.vista !== r) { this.vista = r; this.salta = this.rng() < 0.55 ? r : null; } if (this.salta === r && d > 85 && d < t.L - 75) this.salta = null; if (this.salta === r && (d < 85 || d > t.L - r.largo)) ir = r; }
    if (!this.salta && this.vista && (((this.vista.s - (c.pr.i + c.pr.f) * t.ds) % t.L) + t.L) % t.L > 90) this.vista = null;
    const V = this.salta ? this.vs : this.v;

    const la = 6 + v * 0.3, q = Math.round(la / t.ds), j = (c.pr.i + q) % n;
    const quiere = clamp(ir ? ir.lat : t.line[j], izq, der) - t.line[j], vel = (urgente || ir ? 9 : 4.5) * dt;
    this.desvio += clamp(quiere - this.desvio, -vel, vel);
    const lat = clamp(t.line[j] + this.desvio, -borde, borde);
    const dx = t.x[j] + t.nx[j] * lat - c.x, dz = t.z[j] + t.nz[j] * lat - c.z;
    const err = wrapAng(Math.atan2(dx, dz) - c.h);
    const giro = Math.max(0.05, giroMax(agarreDe(c.st, v) * this.env.grip, v, c.carga));
    inp.dir = clamp((-2 * Math.max(v, 4) * Math.sin(err)) / Math.hypot(dx, dz) / giro, -1, 1);

    // velocidad: la que permite la curva, ajustada por habilidad
    const i2 = (c.pr.i + Math.round((v * 0.12) / t.ds)) % n;
    let meta = V[i2] * (0.86 + 0.14 * this.hab) * ritmo * (this.fallo > 0 ? 0.93 : 1);
    if (Math.abs(this.desvio) > 1.5 && !ir) meta *= 0.97;
    meta = Math.min(meta, tapado, c.st.vmax * (0.93 + 0.07 * this.hab) * ritmo * (1.04 + 0.075 * c.draft + (c.nitroOn ? 0.13 : 0)));
    inp.gas = v < meta ? 1 : v < meta + 1 ? 0.4 : 0; inp.freno = v > meta + 1.2 ? clamp((v - meta) / 4, 0.25, 1) : 0;
    let recto = true; for (let k = 0; k < 60; k += 6) if (V[(c.pr.i + k) % n] < v * 1.12) { recto = false; break; }
    inp.nitro = recto && inp.gas === 1 && (inp.nitro ? c.nitro > 0.03 : c.nitro > 0.45 + 0.2 * Math.sin(this.fase + c.dist * 0.003));
    inp.mano = false;

    // salir de un atasco
    if (Math.abs(c.vf) < 2.5) this.atasco += dt; else this.atasco = 0;
    if (this.atasco > 1.6) { this.reversa = 1.1; this.atasco = 0; }
    if (this.reversa > 0) { this.reversa -= dt; inp.gas = 0; inp.freno = 1; inp.dir = -inp.dir; inp.nitro = false; }
    return inp;
  }
}
