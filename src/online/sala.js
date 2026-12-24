// Sala de carrera entre personas. No sabe nada de Supabase: recibe un `canal` (así se prueba con uno simulado).
// canal: { enviar(t, d), presenciar(ficha), salir(), alMensaje, alPresencia }
import { carById, statsDe, limpiarUps, limpiarEstilo } from '../data/cars.js';
import { limpiarPers } from '../data/personajes.js';
import { TRACKS, trackById } from '../data/tracks.js';
export const ESPERA_SALIDA = 4200; // ms entre el aviso del anfitrión y el inicio de la cuenta: cabe la presentación en todos los equipos
/** Quien tenga otra versión de las pistas vería otra carrera: no se mezclan en una sala. */
export const VERSION = 3;
export const MAX = 6, VUELTAS = [1, 2, 3, 5];
const N = (v) => typeof v === 'number' && Number.isFinite(v), r2 = (v) => Math.round(v * 100) / 100, r3 = (v) => Math.round(v * 1000) / 1000;

// Todo lo que llega de otro jugador se limpia antes de usarlo.
export const ficha = (d) => d && typeof d.id === 'string' && d.id.length < 64 ? { id: d.id, nombre: String(d.nombre || 'Piloto').slice(0, 16), num: Math.min(99, Math.max(1, Math.round(+d.num) || 1)), color: /^#[0-9a-f]{6}$/i.test(d.color) ? d.color : '#8899aa', carId: carById(d.carId) ? d.carId : 'chispa', ups: limpiarUps(d.ups), estilo: limpiarEstilo(d.estilo), pers: limpiarPers(d.pers), mic: !!d.mic, desde: N(d.desde) ? d.desde : 1e9 } : null;
export const limpiarCfg = (c) => ({ pista: TRACKS.some((t) => t.id === c?.pista) ? c.pista : TRACKS[0].id, vueltas: VUELTAS.includes(c?.vueltas) ? c.vueltas : 2, lluvia: !!c?.lluvia });

/** Mismo rendimiento para todos: gana quien maneja mejor, no quien lleva más horas. */
export const cfgCarrera = (m, yo) => ({ tipo: 'linea', pista: trackById(m.pista), vueltas: m.vueltas, modo: 'carrera', lluvia: m.lluvia, dificultad: 'normal', semilla: m.semilla, base: 1500,
  parrilla: m.pilotos.map((f) => ({ ...f, stats: statsDe('gavilan', { motor: 2, llantas: 2, frenos: 2, nitro: 2 }), hab: .8, jugador: f.id === yo, remoto: f.id !== yo })) });

export const empacar = (c) => [r2(c.x), r2(c.z), r3(c.h), r2(c.vx), r2(c.vz), r3(c.yaw), r2(c.steer), r2(c.dist), c.vuelta, (c.freno ? 1 : 0) | (c.nitroOn ? 2 : 0), c.fin == null ? -1 : r3(c.fin), r2(c.throttle), ...c.tiempos.slice(0, 5).map(r3)];
export function aplicar(c, a, edad = 0) {
  if (!Array.isArray(a) || a.length < 12 || a.length > 17 || !a.every(N)) return false;
  c.red = { x: a[0], z: a[1], h: a[2], vx: a[3], vz: a[4], yaw: a[5], steer: a[6], dist: a[7], vuelta: a[8], freno: !!(a[9] & 1), nitro: !!(a[9] & 2), fin: a[10] < 0 ? null : a[10], gas: a[11], tiempos: a.slice(12), edad }; return true;
}

export class Sala {
  constructor({ canal, yo, codigo, crear, malla = null, cfg, ahora = () => Date.now() }) {
    this.c = canal; this.yo = yo; yo.v = VERSION; this.codigo = codigo; this.crear = crear; this.malla = malla; this.ahora = ahora; this.al = () => {};
    this.miembros = []; this.cfg = limpiarCfg(cfg); this.fase = 'sala'; this.dentro = false; this.cerrada = false; this.seq = 0; this.ult = new Map(); this.ausente = new Map(); this.listos = new Set(); this.envio = 0; this.reloj = null; this.inicio = null;
    canal.alPresencia = (l, provisional) => this._presencia(l, provisional); canal.alMensaje = (t, d, de) => this._mensaje(t, d, de); if (malla) malla.alDato = (de, d) => this._estado(de, d);
  }
  get anfitrion() { return this.miembros[0]?.id === this.yo.id; }
  _error(t) { if (this.cerrada) return; this.salir(); this.al('error', t); }
  _presencia(lista, provisional = false) {
    if (this.cerrada) return; const hay = lista.length; lista = lista.filter((d) => d?.v === VERSION); if (!this.dentro && !this.crear && hay && !lista.length) return this._error('Esa sala usa otra versión del juego. Recarguen la página en todos los equipos.');
    const l = lista.map(ficha).filter(Boolean).sort((a, b) => a.desde - b.desde || (a.id < b.id ? -1 : 1)), otros = l.filter((m) => m.id !== this.yo.id);
    if (!this.dentro) {
      if (this.crear && otros.length) return this._error('Ese código ya está en uso. Crea la sala otra vez.'); if (!this.crear && !otros.length) return provisional ? undefined : this._error('No existe una sala con ese código.'); if (otros.length >= MAX) return this._error('La sala está llena.');
      this.dentro = true; this.yo.desde = this.crear ? 0 : Math.max(...otros.map((m) => m.desde)) + 1; return this.c.presenciar(this.yo);
    }
    if (!l.some((m) => m.id === this.yo.id)) return; if (l.findIndex((m) => m.id === this.yo.id) >= MAX) return this._error('La sala está llena.');
    const antes = new Set(this.miembros.map((m) => m.id)); this.miembros = l.slice(0, MAX); this.malla?.sincronizar(this.miembros.map((m) => m.id).filter((i) => i !== this.yo.id));
    if (this.anfitrion && l.some((m) => !antes.has(m.id))) this.c.enviar('cfg', { ...this.cfg, corriendo: this.fase !== 'sala' }); this.al('cambio');
  }
  _mensaje(t, d, de) {
    if (this.cerrada || de === this.yo.id) return; const jefe = de === this.miembros[0]?.id;
    if (t === 'rtc' && d?.para === this.yo.id) return this.malla?.recibir(de, d); if (t === 'e') return this._estado(de, d);
    if (t === 'hora' && d?.para === this.yo.id && N(d.a)) { // pregunta (sin b) o respuesta (con b)
      if (!N(d.b)) return this.anfitrion && this.c.enviar('hora', { para: de, a: d.a, b: this.ahora() }); const ida = this.ahora() - d.a; if (!jefe || ida < 0) return;
      if (this.reloj?.de !== de) this.reloj = { de, ida: 1e9, dif: 0, n: 0 }; this.reloj.n++; if (ida < this.reloj.ida) { this.reloj.ida = ida; this.reloj.dif = d.b + ida / 2 - this.ahora(); } return; // vale la muestra más rápida
    }
    if (t === 'cfg' && jefe) { this.cfg = limpiarCfg(d); this.ocupada = !!d.corriendo && this.fase === 'sala'; this.al('cambio'); }
    if (t === 'cargar' && jefe) this._cargar(d);
    if (t === 'listo' && this.anfitrion && this.fase === 'cargando') { this.listos.add(de); this._revisar(); }
    if (t === 'ya' && jefe && this.fase === 'cargando') this._ya(d?.en, de); if (t === 'sale') this._retiro(de);
  }
  /** El invitado le pregunta la hora al anfitrión; con eso todos salen en el mismo instante. */
  _preguntarHora() { const j = this.miembros[0]?.id; if (!j || this.anfitrion || !this.dentro) return; if ((this.reloj?.de === j ? this.reloj.n : 0) < 6) this.c.enviar('hora', { para: j, a: this.ahora() }); }
  /** Avisa a los demás si mi micrófono está abierto. */
  avisarMic(on) { if (!!this.yo.mic === on || this.cerrada) return; this.yo.mic = on; if (this.dentro) this.c.presenciar(this.yo); }
  configurar(c) { if (!this.anfitrion || this.fase !== 'sala') return; this.cfg = limpiarCfg({ ...this.cfg, ...c }); this.c.enviar('cfg', this.cfg); this.al('cambio'); }
  empezar(azar = Math.random) {
    if (!this.anfitrion || this.fase !== 'sala' || this.miembros.length < 2) return false; const pilotos = this.miembros.slice(); for (let i = pilotos.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [pilotos[i], pilotos[j]] = [pilotos[j], pilotos[i]]; }
    const m = { ...this.cfg, semilla: Math.floor(azar() * 1e9), pilotos }; this.c.enviar('cargar', m); this._cargar(m); return true;
  }
  _cargar(d) {
    const pilotos = (Array.isArray(d?.pilotos) ? d.pilotos : []).slice(0, MAX).map(ficha).filter(Boolean); if (this.fase !== 'sala' || !pilotos.some((f) => f.id === this.yo.id)) { this.ocupada = true; return this.al('cambio'); }
    this.fase = 'cargando'; this.ocupada = false; this.pilotos = pilotos.map((f) => f.id); this.listos.clear(); this.ult.clear(); this.ausente.clear(); this.desdeCarga = this.ahora(); this.yaListo = false; this.inicio = null; this._preguntarHora();
    this.al('cargar', cfgCarrera({ ...limpiarCfg(d), semilla: N(d.semilla) ? d.semilla : 1, pilotos }, this.yo.id));
  }
  listo() { if (this.fase !== 'cargando') return; this.yaListo = true; this.c.enviar('listo'); this.listos.add(this.yo.id); this._revisar(); }
  _revisar() { if (this.anfitrion && this.yaListo && this.pilotos.every((i) => this.listos.has(i) || !this.miembros.some((m) => m.id === i))) this._darSalida(); }
  _darSalida() { const en = this.ahora() + ESPERA_SALIDA; this.c.enviar('ya', { en }); this._ya(en, this.yo.id); }
  /** `en` es la hora de salida en el reloj de `de`; se pasa al propio. */
  _ya(en, de) {
    const t = this.ahora(); let mia = de === this.yo.id ? en : N(en) && this.reloj?.de === de ? en - this.reloj.dif : t + ESPERA_SALIDA - 120; if (!N(mia) || Math.abs(mia - t - ESPERA_SALIDA) > 8000) mia = t + ESPERA_SALIDA - 120;
    this.inicio = mia; this.fase = 'carrera'; this.al('ya', mia);
  }
  _retiro(id) { if (this.fase === 'sala' || !this.pilotos.includes(id)) return; const c = this.carrera?.autos.find((a) => a.info.id === id); if (c && c.fin == null) { c.elim = 1; c.oculto = true; } }
  _estado(de, d) { if (this.fase === 'sala' || !Array.isArray(d) || !N(d[0]) || d[0] <= (this.ult.get(de) ?? -1)) return; const C = this.carrera, edad = C ? Math.min(.5, Math.max(0, C.t - (d[0] / 1000 - 10))) : 0; const c = this.carrera?.autos.find((a) => a.info.id === de && a.info.remoto); if (c && !c.elim && aplicar(c, d.slice(1), edad)) this.ult.set(de, d[0]); }
  /** Se llama en cada cuadro de carrera: manda mi posición, directa si se puede y por el servidor si no. */
  emitir(c) {
    const t = this.ahora(); if (this.fase !== 'carrera' || t - this.envio < 50) return; const otros = this.pilotos.filter((i) => i !== this.yo.id && this.miembros.some((m) => m.id === i)); this.envio = t; this.seq = Math.max(this.seq + 1, Math.round(((this.carrera?.t ?? 0) + 10) * 1000)); const d = [this.seq, ...empacar(c)]; // el número de orden es la hora de carrera: quien lo recibe sabe cuánto tardó
    let falta = false; for (const i of otros) if (!this.malla?.enviar(i, d)) falta = true; if (falta && t - (this.envioS || 0) >= 250) { this.envioS = t; this.c.enviar('e', d); }
  }
  /** Una vez por segundo: arranque forzado si alguien no carga y retiro de quien se desconectó. */
  latido() {
    if (this.cerrada) return; if (this.fase !== 'carrera') this._preguntarHora(); const t = this.ahora(); if (this.fase === 'cargando' && this.yaListo && t - this.desdeCarga > (this.anfitrion ? 15000 : 22000)) { if (this.anfitrion) this._darSalida(); else this._ya(); }
    if (this.fase === 'carrera') for (const i of this.pilotos) { if (this.miembros.some((m) => m.id === i)) { this.ausente.delete(i); continue; } if (!this.ausente.has(i)) this.ausente.set(i, t); else if (t - this.ausente.get(i) > 6000) this._retiro(i); }
  }
  volver(abandona) { if (this.fase === 'sala') return; if (abandona) this.c.enviar('sale'); this.fase = 'sala'; this.carrera = null; if (this.anfitrion) this.c.enviar('cfg', this.cfg); this.al('cambio'); }
  salir() { if (this.cerrada) return; if (this.fase !== 'sala') this.c.enviar('sale'); this.cerrada = true; this.malla?.cerrar(); this.c.salir(); }
}
