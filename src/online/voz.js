// Chat de voz de la sala. El micrófono empieza apagado y solo se abre cuando la persona lo activa.
// La voz viaja directo entre los jugadores (WebRTC): no pasa por el servidor ni se graba.
const ERR = { NotAllowedError: 'El navegador no dio permiso para el micrófono. Actívalo en el candado junto a la dirección.', SecurityError: 'El navegador no dio permiso para el micrófono. Actívalo en el candado junto a la dirección.', NotFoundError: 'No se encontró un micrófono en este equipo.', NotReadableError: 'Otra aplicación está usando el micrófono.' };
export class Voz {
  /** al(): algo cambió y hay que repintar. medios: navigator.mediaDevices (se cambia en las pruebas). */
  constructor(malla, { al = () => {}, escuchar = true, medios = globalThis.navigator?.mediaDevices, Salida = globalThis.Audio } = {}) {
    this.malla = malla; this.al = al; this.escuchar = escuchar; this.medios = medios; this.Salida = Salida; this.mic = null; this.pidiendo = false; this.error = ''; this.salidas = new Map(); this.callados = new Set(); this.hablan = new Set(); this.cerrada = false;
    if (malla) { malla.alVoz = (id, pista, rx) => this._llega(id, pista, rx); malla.alCerrar = (id) => this._quitar(id); malla.alEstado = () => this.al(); }
  }
  get puede() { return !!(this.malla && this.medios?.getUserMedia); }
  get activa() { return !!this.mic; }
  async activar() {
    if (this.mic || this.pidiendo || this.cerrada) return; this.error = ''; if (!this.puede) { this.error = 'Este navegador no permite usar el micrófono aquí.'; return this.al(); }
    this.pidiendo = true; this.al(); let s = null;
    try { s = await this.medios.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false }); } catch (e) { this.error = ERR[e?.name] || 'No se pudo abrir el micrófono.'; }
    this.pidiendo = false; if (this.cerrada) { s?.getTracks().forEach((t) => t.stop()); return; } // salió de la sala mientras decidía
    if (s) { this.mic = s; const t = s.getAudioTracks()[0]; t.onended = () => { if (this.mic === s) { this.error = 'El micrófono se desconectó.'; this.desactivar(); } }; this.malla.hablar(t); } this.al();
  }
  /** Suelta el micrófono de verdad: el navegador deja de mostrarlo en uso. */
  desactivar() { const s = this.mic; this.mic = null; if (s) { this.malla.hablar(null); s.getTracks().forEach((t) => t.stop()); } this.al(); }
  alternar() { return this.mic ? this.desactivar() : this.activar(); }
  oir(on) { this.escuchar = on; for (const id of this.salidas.keys()) this._ajustar(id); this.al(); }
  callar(id) { if (!this.callados.delete(id)) this.callados.add(id); this._ajustar(id); this.al(); }
  _llega(id, pista, rx) { this._quitar(id); if (this.cerrada || !this.Salida) return; const a = new this.Salida(); a.autoplay = true; a.srcObject = new MediaStream([pista]); this.salidas.set(id, { a, rx }); this._ajustar(id); }
  _ajustar(id) { const o = this.salidas.get(id); if (!o) return; o.a.muted = !this.escuchar || this.callados.has(id); if (!o.a.muted) o.a.play?.()?.catch?.(() => {}); }
  /** Algunos navegadores solo dejan sonar tras un toque: se reintenta en cada clic. */
  despertar() { for (const [id, o] of this.salidas) if (o.a.paused) this._ajustar(id); }
  _quitar(id) { const o = this.salidas.get(id); if (o) { o.a.pause?.(); o.a.srcObject = null; this.salidas.delete(id); } this.hablan.delete(id); }
  /** Quién está hablando ahora. Devuelve true si cambió. */
  medir() {
    let cambio = false; for (const [id, o] of this.salidas) { const f = o.rx?.getSynchronizationSources?.()[0], suena = !o.a.muted && !!f && performance.timeOrigin + performance.now() - f.timestamp < 600 && (f.audioLevel ?? 0) > .012; if (suena) o.hasta = performance.now() + 350; const ya = performance.now() < (o.hasta || 0) && !o.a.muted; if (ya !== this.hablan.has(id)) { cambio = true; ya ? this.hablan.add(id) : this.hablan.delete(id); } } return cambio;
  }
  /** 'directa' si la voz puede llegar a esa persona, 'conectando' o 'no' si su red no lo permite. */
  via(id) { return this.malla ? this.malla.via(id) : 'no'; }
  cerrar() { this.cerrada = true; this.al = () => {}; this.desactivar(); for (const id of [...this.salidas.keys()]) this._quitar(id); }
}
