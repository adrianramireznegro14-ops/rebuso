// Une la nube y la sala con el juego. `j` son las funciones del juego que necesita.
import { crearNube } from './nube.js';
import { crearNubePrueba } from './nube-prueba.js';
import { Sala } from './sala.js';
import { Malla } from './malla.js';
import { Voz } from './voz.js';
import { persDe, cargar } from '../core/game.js';
import { aplicarCambios } from '../core/cambios.js';
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', codigoNuevo = () => [...crypto.getRandomValues(new Uint8Array(5))].map((n) => LETRAS[n % 32]).join('');
const avance = (p) => p.est.carreras + Object.keys(p.tiempos).length + Object.keys(p.autos).length - 1;

export class EnLinea {
  constructor(j) {
    this.j = j; this.nube = typeof __PRUEBA__ !== 'undefined' && __PRUEBA__ ? crearNubePrueba() : crearNube(); this.hay = !!this.nube; this.yo = null; this.sala = null; this.error = ''; this.ocupado = false; this.voz = null; this.salas = []; this.records = null; this.eleccion = null; this.modo = 'entrar'; this.guardado = ''; this.admin = false; this.ad = { lista: null, jugador: null, resumen: null, aviso: '' };
    if (!this.hay) return; setInterval(() => this._latido(), 1000); addEventListener('pagehide', () => { this.voz?.cerrar(); this.sala?.salir(); }); setInterval(() => this.voz?.medir() && this.j.alVoz(), 150);
    this.nube.sesion().then((u) => u && this._dentro(u)).catch(() => {}); 
  }
  async _hacer(fn) { if (this.ocupado) return; this.ocupado = true; this.error = ''; this.j.pintar(); try { await fn(); } catch (e) { this.error = e.message; } this.ocupado = false; this.j.pintar(); }
  entrar(f) { return this._hacer(async () => { if (!f.correo || !f.clave) throw new Error('Escribe tu correo y tu clave.'); await this._dentro(await this.nube.entrar(f.correo.trim(), f.clave)); f.clave = ''; }); }
  crear(f) { return this._hacer(async () => { const n = (f.nombre || '').trim(); if (!/^[\p{L}\p{N}_ .-]{3,16}$/u.test(n)) throw new Error('El nombre de piloto lleva entre 3 y 16 letras o números.'); if (!f.correo || (f.clave || '').length < 6) throw new Error('Escribe tu correo y una clave de al menos 6 caracteres.'); await this._dentro(await this.nube.crear(f.correo.trim(), f.clave, n)); f.clave = ''; }); }
  async _dentro(u) {
    if (!u) throw new Error('No se encontró tu perfil.'); this.yo = u; const p = this.j.partida(), n = await this.nube.leerPartida(u.id);
    if (n && p.dueno !== u.id && avance(p) > 0) this.eleccion = n; else if (n && (p.dueno !== u.id || (n.sello || 0) > (p.sello || 0))) this._usar(n); else this._subirTodo(); this.verSalas(); this.j.pintar();
    this.nube.soyAdmin().then((a) => { this.admin = !!a && this.yo?.id === u.id; if (this.admin) this.j.pintar(); }, () => {}); this.verCambios();
  }
  elegir(nube) { const n = this.eleccion; this.eleccion = null; if (nube) this._usar(n); else this._subirTodo(); this.j.pintar(); this.verCambios(); }
  _usar(n) { this.j.reemplazar({ ...n, dueno: this.yo.id }); }
  _subirTodo() { const p = this.j.partida(); if (p.dueno !== this.yo.id) p.cambio = 0; p.dueno = this.yo.id; this.j.guardar(); for (const [k, t] of Object.entries(p.tiempos)) this.nube.tiempo(k, t).catch(() => {}); }
  /** El juego avisa cada vez que guarda; se sube como mucho cada 3 segundos. */
  guardo(p) { if (!this.yo || this.eleccion || p.dueno !== this.yo.id) return; clearTimeout(this.tG); this.tG = setTimeout(() => this._subir(p).then(() => (this.guardado = ''), () => (this.guardado = 'La última partida no se pudo subir; se intentará al guardar otra vez.')), 3000); }
  /** Sube la partida y solo entonces avisa hasta qué cambio del administrador ya tiene. */
  async _subir(p) { const id = this.yo.id, n = p.cambio || 0; await this.nube.guardarPartida(id, p); if (n > (this.confirmado || 0)) { await this.nube.confirmarCambios(n); this.confirmado = n; } }
  /** Trae lo que haya mandado el administrador y lo aplica una sola vez, nunca en plena carrera. */
  async verCambios() {
    if (!this.yo || this.eleccion || this.trayendo || !this.j.libre()) return; this.trayendo = true; const id = this.yo.id;
    try { const p = this.j.partida(), l = p.dueno === id ? await this.nube.misCambios(p.cambio || 0) : []; const q = this.j.partida(); if (l.length && this.yo?.id === id && q.dueno === id && !this.eleccion && this.j.libre()) { const a = aplicarCambios(q, l); this.j.guardar(); if (a.length) this.j.avisar(a); } } catch { /* se intenta en el siguiente turno */ } this.trayendo = false;
  }
  // ───── administración ─────
  async _ad(fn) { this.error = ''; try { await fn(); } catch (e) { this.error = e.message; } this.j.pintar('admin'); }
  adResumen() { return this._ad(async () => { this.ad.resumen = await this.nube.admin.resumen(); }); }
  adBuscar(q = '', pagina = 0) { this.ad.pagina = pagina; const n = (this.nB = (this.nB || 0) + 1); return this._ad(async () => { const l = await this.nube.admin.jugadores(q, pagina); if (n === this.nB) this.ad.lista = l; }); }
  /** La partida de otro jugador es un dato ajeno: pasa por la misma limpieza que una copia importada. */
  adVer(id) { return this._ad(async () => { const d = await this.nube.admin.jugador(id); if (!d) throw new Error('Ese jugador ya no existe.'); d.vacia = !d.datos; d.p = cargar(JSON.stringify(d.datos)); d.reales = structuredClone(d.p); aplicarCambios(d.p, d.cambios.slice()); d.pendientes = d.cambios.filter((c) => !c.aplicado).length; this.ad.jugador = d; }); }
  adCambiar(tipo, datos) { const id = this.ad.jugador?.id; if (!id || this.ad.ocupado) return; this.ad.ocupado = true; return this._ad(async () => { try { await this.nube.admin.cambiar(id, tipo, datos); this.ad.aviso = 'Hecho'; if (id === this.yo.id) await this.verCambios(); } finally { this.ad.ocupado = false; } }).then(() => !this.error && this.adVer(id)); }
  record(pista, t) { if (this.yo && !this.eleccion) this.nube.tiempo(pista, t).catch(() => {}); }
  cerrarSesion() { return this._hacer(async () => { clearTimeout(this.tG); const p = this.j.partida(); if (p.dueno === this.yo.id && !this.eleccion) await this._subir(p); await this.nube.cerrar(); this.yo = this.eleccion = null; this.admin = false; this.ad = { lista: null, jugador: null, resumen: null, aviso: '' }; }); }
  verSalas() { if (this.yo) this.nube.salas().then((s) => { const c = JSON.stringify(s) !== JSON.stringify(this.salas); this.salas = s; if (c) this.j.pintar('linea'); }, () => {}); }
  verRecords(pista) { this.records = null; this.nube.records(pista).then((r) => { this.records = r; this.j.pintar('records'); }, () => { this.records = []; this.error = 'No se pudieron cargar los récords.'; this.j.pintar('records'); }); }
  abrir(codigo) {
    const crear = !codigo; codigo = (codigo || codigoNuevo()).toUpperCase().trim(); return this._hacer(async () => {
      if (!/^[A-Z2-9]{5}$/.test(codigo)) throw new Error('El código tiene 5 letras o números.'); const p = this.j.partida(), canal = await this.nube.canal(codigo, this.yo.id), malla = typeof RTCPeerConnection === 'undefined' ? null : new Malla(this.yo.id, (para, d) => canal.enviar('rtc', { ...d, para }));
      const s = (this.sala = new Sala({ canal, malla, codigo, crear, yo: { id: this.yo.id, nombre: this.yo.nombre, num: p.num, color: p.autos[p.actual].color, carId: p.actual, ups: p.autos[p.actual].ups, estilo: p.autos[p.actual].estilo, pers: persDe(p) }, cfg: { pista: 'bahia', vueltas: 2 } })); this.tAnuncio = 0; const voz = (this.voz = new Voz(malla, { escuchar: p.ajustes.voces !== false, al: () => { s.avisarMic(voz.activa); this.j.pintar('sala'); this.j.alVoz(); } }));
      const mal = (t) => { voz.cerrar(); if (this.sala !== s) return; this.sala = this.voz = null; this.j.alVoz(); this.error = t; this.j.ir('linea'); }; canal.alError = (t) => { s.salir(); mal(t); }; canal.alReconectar = () => s.dentro && canal.presenciar(s.yo);
      s.al = (t, d) => { if (this.sala !== s) return; if (t === 'error') mal(d); else if (t === 'cambio') this.j.pintar('sala'); else if (t === 'cargar') this.j.cargar(d); else if (t === 'ya') this.j.arrancar(d); }; canal.abrir(); this.j.ir('sala');
    });
  }
  salirSala() { const s = this.sala; this.voz?.cerrar(); this.sala = this.voz = null; this.j.alVoz(); s?.salir(); this.error = ''; this.j.ir('linea'); this.verSalas(); }
  _latido() { if (this.yo && (this.nC = (this.nC || 0) + 1) % 20 === 0) this.verCambios(); const s = this.sala; if (s) { s.latido(); if (s.anfitrion && Date.now() - (this.tAnuncio || 0) > 15000) { this.tAnuncio = Date.now(); this.nube.anunciar(s.codigo, s.cfg.pista, s.miembros.length).catch(() => {}); } } else if (this.yo && this.j.pantalla() === 'linea' && (this.nS = (this.nS || 0) + 1) % 6 === 0) this.verSalas(); }
}
